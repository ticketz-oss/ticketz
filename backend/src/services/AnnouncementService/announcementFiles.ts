import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import { fromBufferPromise } from "yauzl";
import uploadConfig from "../../config/upload";
import privateFiles from "../../config/privateFiles";
import AppError from "../../errors/AppError";
import { logger } from "../../utils/logger";
import Announcement from "../../models/Announcement";

const privateDir = path.join(privateFiles.directory, "announcements");
const invalid = () => new AppError("ERR_ANNOUNCEMENT_FILE");
export type Files = {
  header?: Express.Multer.File;
  attachment?: Express.Multer.File;
  removeHeader?: boolean;
  removeAttachment?: boolean;
};

export function filePath(name: string, header = false) {
  if (name && /^[0-9a-f-]{36}\.(jpg|jpeg|png|pdf|xlsx)$/.test(name))
    return path.join(privateDir, name);
  // Legacy uploads were named by the server with Date.now().
  if (!header && name && /^\d{10,17}\.[a-zA-Z0-9]{1,10}$/.test(name))
    return path.join(uploadConfig.directory, name);
  throw new AppError("ERR_NO_ANNOUNCEMENT_FOUND", 404);
}

async function verifyWorkbook(buffer: Buffer) {
  const zip = await fromBufferPromise(buffer);
  try {
    const required = new Set([
      "[Content_Types].xml",
      "xl/workbook.xml",
      "_rels/.rels"
    ]);
    if (zip.entryCount > 4096) throw invalid();
    // ZIP entries are streamed sequentially to keep untrusted archives bounded.
    // eslint-disable-next-line no-restricted-syntax
    for await (const entry of zip.eachEntry()) {
      if (entry.isEncrypted() || /vbaProject\.bin$/i.test(entry.fileName))
        throw invalid();
      required.delete(entry.fileName);
    }
    if (required.size) throw invalid();
  } finally {
    zip.close();
  }
}

async function prepare(file: Express.Multer.File, header: boolean) {
  const { buffer, originalname, mimetype } = file;
  const ext = path.extname(originalname).toLowerCase();
  if (
    !buffer.length ||
    originalname.length > 255 ||
    /[\\/\p{Cc}]/u.test(originalname) ||
    buffer.length > (header ? 2 : 10) * 1024 * 1024
  )
    throw invalid();
  try {
    if (
      !header &&
      ext === ".pdf" &&
      mimetype === "application/pdf" &&
      buffer.subarray(0, 5).toString() === "%PDF-" &&
      buffer.subarray(-1024).includes("%%EOF")
    )
      return { buffer, ext };
    if (
      !header &&
      ext === ".xlsx" &&
      mimetype ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" &&
      buffer.readUInt32LE(0) === 0x04034b50
    ) {
      await verifyWorkbook(buffer);
      return { buffer, ext };
    }
    const png =
      ext === ".png" &&
      mimetype === "image/png" &&
      buffer.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
    const jpg =
      [".jpg", ".jpeg"].includes(ext) &&
      mimetype === "image/jpeg" &&
      buffer.readUInt16BE(0) === 0xffd8;
    if (!png && !jpg) throw invalid();
    const image = sharp(buffer, {
      limitInputPixels: 12000000,
      failOn: "warning"
    });
    const meta = await image.metadata();
    if (
      meta.format !== (png ? "png" : "jpeg") ||
      (meta.pages ?? 1) > 1 ||
      (png && buffer.includes("acTL"))
    )
      throw invalid();
    if (!header) {
      await image.stats();
      return { buffer, ext };
    }
    const resized = image
      .rotate()
      .resize(1000, 1000, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#fff" });
    const qualities = [82, 65, 45];
    for (let i = 0; i < qualities.length; i++) {
      const result = await resized.jpeg({ quality: qualities[i] }).toBuffer();
      if (result.length <= 150 * 1024) return { buffer: result, ext: ".jpg" };
    }
    throw invalid();
  } catch {
    throw invalid();
  }
}

export async function cleanup(names: string[]) {
  await Promise.all(
    names.filter(Boolean).map(async name => {
      try {
        await fs.unlink(filePath(name));
      } catch (err) {
        if (err.code !== "ENOENT")
          logger.warn({ err }, "Cannot remove announcement file");
      }
    })
  );
}

// Write immutable files first, then change both references in one DB transaction.
export async function withFiles<T>(
  files: Files,
  save: (changes: Partial<Announcement>, obsolete: string[]) => Promise<T>
) {
  const added: string[] = [];
  const obsolete: string[] = [];
  const changes: Partial<Announcement> = {};
  async function write(file: Express.Multer.File, header: boolean) {
    const { buffer, ext } = await prepare(file, header);
    const name = crypto.randomUUID() + ext;
    await fs.mkdir(privateDir, { recursive: true, mode: 0o700 });
    const handle = await fs.open(filePath(name), "wx", 0o600);
    added.push(name);
    try {
      await handle.writeFile(new Uint8Array(buffer));
    } finally {
      await handle.close();
    }
    return name;
  }
  try {
    if (files.header || files.removeHeader)
      changes.headerImagePath = files.header
        ? await write(files.header, true)
        : null;
    if (files.attachment || files.removeAttachment) {
      changes.mediaPath = files.attachment
        ? await write(files.attachment, false)
        : null;
      changes.mediaName = files.attachment?.originalname ?? null;
    }
    const result = await save(changes, obsolete);
    await cleanup(obsolete);
    return result;
  } catch (err) {
    await cleanup(added);
    throw err;
  }
}
