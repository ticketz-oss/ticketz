import crypto from "crypto";
import fs from "fs";
import path from "path";
import { FileContents, FileStorage } from "@flystorage/file-storage";
import { LocalStorageAdapter } from "@flystorage/local-fs";
import mime from "mime-types";
import { getPublicPath } from "./GetPublicPath";
import { logger } from "../utils/logger";
import { makeRandomId } from "./MakeRandomId";
import Ticket from "../models/Ticket";

type SaveMediaOptions = {
  destination: Ticket | number;
  persistant?: boolean;
  baseFolder?: string;
};

export default async function saveMediaToFile(
  media: {
    data: FileContents;
    mimetype: string;
    filename: string;
  },
  { destination, persistant, baseFolder }: SaveMediaOptions
): Promise<string> {
  if (!media || !media.data || !media.mimetype || !destination) {
    logger.error("saveMediaToFile: Invalid media or destination provided");
    throw new Error("Invalid media or destination provided");
  }

  // Single-Instance Storage (Deduplication) for Stickers & WebP
  const isSticker =
    media.mimetype === "image/webp" ||
    (typeof media.filename === "string" && media.filename.endsWith(".webp"));
  if (isSticker) {
    try {
      const publicDir = getPublicPath();
      const stickersDir = path.join(publicDir, "stickers");
      if (!fs.existsSync(stickersDir)) {
        fs.mkdirSync(stickersDir, { recursive: true });
      }

      let buffer: Buffer | null = null;
      if (Buffer.isBuffer(media.data)) {
        buffer = media.data;
      } else if (
        media.data &&
        typeof (media.data as NodeJS.ReadableStream).pipe === "function"
      ) {
        const chunks: Uint8Array[] = [];
        for await (const chunk of media.data as AsyncIterable<Buffer | string>) {
          const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
          chunks.push(buf as unknown as Uint8Array);
        }
        buffer = Buffer.concat(chunks);
      }

      if (buffer && buffer.length > 0) {
        const sha256 = crypto
          .createHash("sha256")
          .update(buffer as unknown as crypto.BinaryLike)
          .digest("hex");
        const canonicalRel = `stickers/${sha256}.webp`;
        const canonicalAbs = path.join(stickersDir, `${sha256}.webp`);
        if (!fs.existsSync(canonicalAbs)) {
          fs.writeFileSync(
            canonicalAbs,
            buffer as unknown as NodeJS.ArrayBufferView
          );
        }
        return canonicalRel;
      }
    } catch (stickerErr) {
      logger.warn(
        { stickerErr },
        "Sticker dedup failed, falling back to standard save"
      );
    }
  }

  if (!media.filename) {
    const rawMimetype = media.mimetype.split(";")[0];
    const ext = mime.extension(rawMimetype) || "bin";
    media.filename = `${new Date().getTime()}.${ext}`;
  }

  const randomId = makeRandomId(10);

  const companyId =
    typeof destination === "number" ? destination : destination.companyId;
  const contactId =
    typeof destination === "number" ? undefined : destination.contactId;
  const ticketId = typeof destination === "number" ? undefined : destination.id;

  const basePath = baseFolder || persistant ? "media-persistant" : "media";

  let relativePath = `${basePath || "media"}/${companyId}/`;

  if (contactId && ticketId) {
    relativePath += `${contactId}/${ticketId}/`;
  }

  relativePath += `${randomId}`;

  const storage = new FileStorage(new LocalStorageAdapter(getPublicPath()));

  const mediaPath = `${relativePath}/${media.filename}`;

  try {
    await storage.write(mediaPath, media.data);
  } catch (error) {
    logger.error({ message: error.message }, "Error saving media file");
    throw new Error("Failed to save media file");
  }

  return mediaPath;
}
