import {
  WAMessage,
  AnyMediaMessageContent,
  AnyMessageContent,
  getAudioDuration,
  getAudioWaveform
} from "libzapitu-rf";
import fs from "fs";
import { execFile } from "child_process";
import path from "path";
import ffmpegPath from "@ffmpeg-installer/ffmpeg";
import mime from "mime-types";
import iconv from "iconv-lite";
import AppError from "../../errors/AppError";
import GetTicketWbot from "../../helpers/GetTicketWbot";
import Ticket from "../../models/Ticket";
import { verifyMediaMessage, verifyMessage } from "./wbotMessageListener";
import CheckSettings from "../../helpers/CheckSettings";
import saveMediaToFile from "../../helpers/saveMediaFile";
import { getJidOf } from "./getJidOf";
import { sendWithLidFallback } from "./sendWithLidFallback";
import { logger } from "../../utils/logger";
import { URLCharEncoder } from "../../helpers/URLCharEncoder";
import {
  preRegisterOutgoingMediaCaption,
  processOutgoingGroupMedia
} from "../OsPhotoImportService";

interface Request {
  media: Express.Multer.File;
  ticket: Ticket;
  caption?: string;
  ptt?: boolean;
  isViewOnce?: boolean;
}

export type MediaInfo = {
  mediaUrl: string;
  mimetype: string;
  filename: string;
  isViewOnce?: boolean;
};

type PreparedMediaContent = AnyMediaMessageContent & {
  convertedPath?: string;
  sticker?: unknown;
};

const publicFolder = __dirname.endsWith("/dist")
  ? path.resolve(__dirname, "..", "public")
  : path.resolve(__dirname, "..", "..", "..", "public");

const supportedImages = ["image/png", "image/jpg", "image/jpeg", "image/webp"];

const processRecordedAudio = async (audio: string): Promise<string> => {
  const outputAudio = `${publicFolder}/${new Date().getTime()}.ogg`;
  return new Promise((resolve, reject) => {
    execFile(
      ffmpegPath.path,
      [
        "-y",
        "-fflags",
        "+genpts",
        "-i",
        audio,
        "-vn",
        "-af",
        "aresample=async=1,asetpts=PTS-STARTPTS,loudnorm=I=-16:TP=-1.5:LRA=11",
        "-c:a",
        "libopus",
        "-b:a",
        "48k",
        "-ac",
        "1",
        "-ar",
        "48000",
        "-avoid_negative_ts",
        "make_zero",
        outputAudio
      ],
      (error, _stdout, stderr) => {
        if (error) {
          logger.error(
            { error, stderr },
            "processRecordedAudio ffmpeg error"
          );
          reject(error);
          return;
        }
        resolve(outputAudio);
      }
    );
  });
};

export const getMessageFileOptions = async (
  fileName: string,
  pathMedia: string,
  mimetype?: string,
  ptt?: boolean
): Promise<PreparedMediaContent> => {
  mimetype = mimetype || mime.lookup(pathMedia) || "application/octet-stream";

  const url = pathMedia.match(/^https?:\/\//) && {
    url: pathMedia
  };

  try {
    let options: PreparedMediaContent;

    if (
      !url &&
      (fileName.includes("audio-record") ||
        fileName.includes("audio-record-site") ||
        (mimetype && mimetype.startsWith("audio/") && ptt))
    ) {
      const converted = await processRecordedAudio(pathMedia);
      let seconds = 0;
      let waveform: Uint8Array | undefined;
      try {
        const dur = await getAudioDuration(converted);
        if (dur && !Number.isNaN(dur)) {
          seconds = Math.round(dur);
        }
        waveform = await getAudioWaveform(converted);
      } catch (metaErr) {
        logger.warn(
          { metaErr },
          "Could not precompute audio duration or waveform"
        );
      }
      options = {
        fileName: fileName.replace(/\.[^/.]+$/, ".ogg"),
        audio: fs.readFileSync(converted),
        convertedPath: converted,
        mimetype: "audio/ogg; codecs=opus",
        ptt: true,
        seconds: seconds || 1,
        ...(waveform ? { waveform } : {})
      } as PreparedMediaContent;
    } else if (mimetype.startsWith("video/")) {
      options = {
        fileName,
        video: url || { stream: fs.createReadStream(pathMedia) }
      };
    } else if (mimetype === "audio/ogg") {
      options = {
        fileName,
        audio: url || { stream: fs.createReadStream(pathMedia) },
        mimetype: "audio/ogg; codecs=opus",
        ptt: true
      };
    } else if (mimetype.startsWith("audio/")) {
      options = {
        fileName,
        audio: url || { stream: fs.createReadStream(pathMedia) },
        mimetype,
        ptt: !!ptt
      };
    } else if (mimetype === "image/webp" || fileName.endsWith(".webp")) {
      options = {
        fileName,
        sticker: url || { stream: fs.createReadStream(pathMedia) }
      };
    } else if (supportedImages.includes(mimetype)) {
      options = {
        fileName,
        image: url || { stream: fs.createReadStream(pathMedia) }
      };
    } else {
      options = {
        fileName,
        document: url || { stream: fs.createReadStream(pathMedia) },
        mimetype
      };
    }

    return options;
  } catch (error) {
    logger.error(
      { message: error.message },
      "Error getting message file options"
    );
    return null;
  }
};

export const sendWhatsappFile = async (
  ticket: Ticket,
  mediaInfo: MediaInfo,
  options: AnyMediaMessageContent
): Promise<WAMessage> => {
  try {
    const wbot = await GetTicketWbot(ticket);

    const { sentMessage } = await sendWithLidFallback(ticket, wbot, sendJid =>
      wbot.sendMessage(sendJid, options)
    );

    await verifyMediaMessage(sentMessage, ticket, ticket.contact, {
      mediaInfo,
      isViewOnce: mediaInfo.isViewOnce
    });

    return sentMessage;
  } catch (error) {
    logger.error({ message: error.message }, "Error sending WhatsApp message");
    throw new AppError("ERR_SENDING_WAPP_MSG");
  }
};

export const SendWhatsAppMessage = async (
  ticket: Ticket,
  options: AnyMessageContent
): Promise<WAMessage> => {
  try {
    const wbot = await GetTicketWbot(ticket);

    const { sentMessage } = await sendWithLidFallback(ticket, wbot, sendJid =>
      wbot.sendMessage(sendJid, options)
    );

    wbot.cacheMessage(sentMessage);

    await verifyMessage(sentMessage, ticket, ticket.contact);

    return sentMessage;
  } catch (error) {
    logger.error({ message: error.message }, "Error sending WhatsApp message");
    throw new AppError("ERR_SENDING_WAPP_MSG");
  }
};

export const SendWhatsAppMedia = async ({
  media,
  ticket,
  caption,
  ptt,
  isViewOnce
}: Request): Promise<WAMessage> => {
  try {
    const pathMedia = media.path;
    const targetJid = getJidOf(ticket);
    preRegisterOutgoingMediaCaption(ticket.whatsappId, targetJid, caption);

    let fileName = "";
    try {
      fileName = iconv.decode(
        Buffer.from(media.originalname, "binary"),
        "utf8"
      );
    } catch (error) {
      logger.error(
        { message: error.message },
        "Error converting filename to UTF-8:"
      );
    }

    const fileLimit = parseInt(await CheckSettings("uploadLimit", "15"), 10);

    // convert multer file to Readable
    const readableFile = fs.createReadStream(pathMedia);
    const savedPath = await saveMediaToFile(
      {
        data: readableFile,
        mimetype: media.mimetype,
        filename: fileName || media.originalname
      },
      { destination: ticket }
    );
    readableFile.destroy();

    const mediaInfo: MediaInfo = {
      mediaUrl: savedPath,
      mimetype: media.mimetype,
      filename: fileName || media.originalname,
      isViewOnce: !!isViewOnce
    };

    if (media.size > fileLimit * 1024 * 1024) {
      const fileUrl = savedPath.startsWith("http")
        ? savedPath
        : `${process.env.BACKEND_URL}/public/${savedPath}`;
      return SendWhatsAppMessage(ticket, {
        text: `📎 *${fileName}*\n\n🔗 ${URLCharEncoder(fileUrl)}`
      });
    }

    const options = await getMessageFileOptions(
      fileName,
      pathMedia,
      media.mimetype,
      ptt
    );

    if (options?.convertedPath) {
      const convertedBase = path.basename(options.convertedPath);
      mediaInfo.mediaUrl = convertedBase;
      mediaInfo.mimetype = "audio/ogg";
      mediaInfo.filename = convertedBase;
    }

    const { convertedPath: _convertedPath, ...cleanOptions } = (options ||
      {}) as Record<string, unknown>;
    const mediaPayload: Record<string, unknown> = {
      fileName,
      ...cleanOptions
    };

    if (caption && !cleanOptions.sticker) {
      mediaPayload.caption = caption;
    }
    if (isViewOnce) {
      mediaPayload.viewOnce = true;
    }

    const sentMessage = await sendWhatsappFile(
      ticket,
      mediaInfo,
      mediaPayload as AnyMediaMessageContent
    );

    if (sentMessage) {
      const wbot = await GetTicketWbot(ticket);
      await processOutgoingGroupMedia({
        wbot,
        ticket,
        groupJid: targetJid,
        sentMessage,
        filePath: pathMedia,
        mimetype: media.mimetype,
        filename: fileName || media.originalname,
        caption
      });
    }

    return sentMessage;
  } catch (error) {
    logger.error({ message: error.message }, "Error sending WhatsApp media");
    throw new AppError("ERR_SENDING_WAPP_MSG");
  }
};

export default SendWhatsAppMedia;
