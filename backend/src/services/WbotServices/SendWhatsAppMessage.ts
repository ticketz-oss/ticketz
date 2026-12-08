import { WAMessage, generateWAMessageFromContent } from "libzapitu-rf";
import * as Sentry from "@sentry/node";
import AppError from "../../errors/AppError";
import GetTicketWbot from "../../helpers/GetTicketWbot";
import Message from "../../models/Message";
import Ticket from "../../models/Ticket";

import formatBody from "../../helpers/Mustache";
import { verifyMediaMessage, verifyMessage } from "./wbotMessageListener";
import User from "../../models/User";
import Whatsapp from "../../models/Whatsapp";
import { recordOutgoingGroupText } from "../OsPhotoImportService";
import { sendWithLidFallback } from "./sendWithLidFallback";

interface Request {
  body: string;
  ticket: Ticket;
  userId?: number;
  quotedMsg?: Message;
}

const SendWhatsAppMessage = async ({
  body,
  ticket,
  userId,
  quotedMsg
}: Request): Promise<WAMessage> => {
  let options = {};

  const connection = await Whatsapp.findByPk(ticket.whatsappId);

  if (!connection) {
    throw new AppError("ERR_WAPP_NOT_FOUND");
  }

  if (connection.status !== "CONNECTED") {
    throw new AppError("ERR_WAPP_NOT_INITIALIZED");
  }

  const wbot = await GetTicketWbot(ticket);

  if (quotedMsg) {
    const chatMessage = await Message.findOne({
      where: {
        id: quotedMsg.id
      }
    });

    if (chatMessage) {
      const msgFound = JSON.parse(chatMessage.dataJson);

      options = {
        quoted: {
          key: msgFound?.key || chatMessage.id,
          message: msgFound?.message
        }
      };
    }
  }

  try {
    const user = userId && (await User.findByPk(userId));

    // 1. Native Pix interactive message
    if (
      typeof body === "string" &&
      (body.trim().startsWith('{"pix"') ||
        body.trim().startsWith('{"pix_static_code"'))
    ) {
      try {
        const parsed = JSON.parse(body);
        const pix = parsed.pix || parsed.pix_static_code;
        if (pix && pix.key) {
          let cleanKey = String(pix.key).trim();
          const keyTypeUpper = (pix.key_type || "CNPJ").toUpperCase();
          let waKeyType = "CNPJ";

          if (keyTypeUpper.includes("CNPJ") || keyTypeUpper.includes("CPF")) {
            cleanKey = cleanKey.replace(/\D/g, "");
            waKeyType = keyTypeUpper.includes("CPF") ? "CPF" : "CNPJ";
          } else if (
            keyTypeUpper.includes("TELEFONE") ||
            keyTypeUpper.includes("CELULAR") ||
            keyTypeUpper.includes("PHONE")
          ) {
            cleanKey = cleanKey.replace(/[^\d+]/g, "");
            if (!cleanKey.startsWith("+")) {
              cleanKey = "+55" + cleanKey.replace(/^55/, "");
            }
            waKeyType = "PHONE";
          } else if (keyTypeUpper.includes("MAIL")) {
            waKeyType = "EMAIL";
          } else {
            waKeyType = "EVP";
          }

          const merchant =
            pix.merchant_name || "RP Assistência Especializada em Informática";
          const refId =
            "4W" + Math.random().toString(36).substring(2, 11).toUpperCase();

          const buttonParams = {
            currency: "BRL",
            total_amount: { value: 0, offset: 100 },
            reference_id: refId,
            type: "physical-goods",
            order: {
              status: "pending",
              subtotal: { value: 0, offset: 100 },
              order_type: "ORDER",
              items: [
                {
                  name: "",
                  amount: { value: 0, offset: 100 },
                  quantity: 0,
                  sale_amount: { value: 0, offset: 100 }
                }
              ]
            },
            payment_settings: [
              {
                type: "pix_static_code",
                pix_static_code: {
                  merchant_name: merchant,
                  key: cleanKey,
                  key_type: waKeyType,
                  flow_type: "NATIVE"
                }
              }
            ],
            share_payment_status: false,
            is_soft_deleted: false,
            referral: "quick_reply"
          };

          const userJid = wbot.user?.id || wbot.authState?.creds?.me?.id;
          const interactiveContent = {
            interactiveMessage: {
              nativeFlowMessage: {
                buttons: [
                  {
                    name: "payment_info",
                    buttonParamsJson: JSON.stringify(buttonParams)
                  }
                ]
              }
            }
          };

          const { sentMessage: fullMsg, targetJid: resolvedPixJid } =
            await sendWithLidFallback(ticket, wbot, async sendJid => {
              const builtMsg = generateWAMessageFromContent(
                sendJid,
                interactiveContent,
                { userJid }
              );

              await wbot.relayMessage(sendJid, builtMsg.message, {
                messageId: builtMsg.key.id
              });

              builtMsg.key.remoteJid = sendJid;
              builtMsg.key.fromMe = true;
              builtMsg.status = 2;
              return builtMsg;
            });

          void resolvedPixJid;
          wbot.cacheMessage(fullMsg);
          await verifyMessage(fullMsg, ticket, ticket.contact);
          return fullMsg;
        }
      } catch (pixErr) {
        console.error(
          "Error sending native Pix, falling back to formatted text:",
          pixErr
        );
        try {
          const parsed = JSON.parse(body);
          const pix = parsed.pix || parsed.pix_static_code;
          const fallbackText = `*Chave Pix:* ${pix.key}\n*Titular:* ${
            pix.merchant_name || "RP Assistência Especializada em Informática"
          }\n*Tipo:* ${pix.key_type || "CNPJ"}`;
          const { sentMessage } = await sendWithLidFallback(
            ticket,
            wbot,
            sendJid =>
              wbot.sendMessage(
                sendJid,
                { text: fallbackText },
                { ...options }
              )
          );
          wbot.cacheMessage(sentMessage);
          await verifyMessage(sentMessage, ticket, ticket.contact);
          return sentMessage;
        } catch (fallbackErr) {
          console.error("Error in Pix fallback:", fallbackErr);
        }
      }
    }

    // 2. Native Location Google Maps message
    if (
      typeof body === "string" &&
      (body.trim().startsWith('{"location"') ||
        body.trim().startsWith('{"localizacao"'))
    ) {
      try {
        const parsed = JSON.parse(body);
        const loc = parsed.location || parsed.localizacao;
        if (loc && (loc.degreesLatitude || loc.latitude)) {
          const { sentMessage } = await sendWithLidFallback(
            ticket,
            wbot,
            sendJid =>
              wbot.sendMessage(
                sendJid,
                {
                  location: {
                    degreesLatitude: Number(
                      loc.degreesLatitude || loc.latitude
                    ),
                    degreesLongitude: Number(
                      loc.degreesLongitude || loc.longitude
                    ),
                    name:
                      loc.name || "RP Assistência Especializada em Informática",
                    address:
                      loc.address ||
                      "R. Iguatemi, 281 - Conj. Hab. Parigot de Souza, Campo Mourão - PR, 87310-646, Brasil"
                  }
                },
                { ...options }
              )
          );

          wbot.cacheMessage(sentMessage);
          await verifyMessage(sentMessage, ticket, ticket.contact);
          return sentMessage;
        }
      } catch (locErr) {
        console.error("Error sending native location:", locErr);
      }
    }

    const formattedBody = formatBody(body, ticket, user);
    const { sentMessage, targetJid: sentTargetJid } =
      await sendWithLidFallback(ticket, wbot, sendJid =>
        wbot.sendMessage(
          sendJid,
          {
            text: formattedBody
          },
          {
            ...options
          }
        )
      );

    wbot.cacheMessage(sentMessage);
    recordOutgoingGroupText(
      ticket.whatsappId,
      sentTargetJid,
      formattedBody,
      sentMessage?.key?.id
    );

    if (sentMessage?.message?.extendedTextMessage?.thumbnailDirectPath) {
      await verifyMediaMessage(sentMessage, ticket, ticket.contact, { wbot });
    } else {
      await verifyMessage(sentMessage, ticket, ticket.contact);
    }
    return sentMessage;
  } catch (err) {
    Sentry.captureException(err);
    console.log(err);
    throw new AppError("ERR_SENDING_WAPP_MSG");
  }
};

export default SendWhatsAppMessage;
