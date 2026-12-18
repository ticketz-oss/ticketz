import { Request, Response } from "express";
import { getIO } from "../libs/socket";
import AppError from "../errors/AppError";
import ListService from "../services/AnnouncementService/ListService";
import CreateService from "../services/AnnouncementService/CreateService";
import ShowService from "../services/AnnouncementService/ShowService";
import UpdateService from "../services/AnnouncementService/UpdateService";
import DeleteService from "../services/AnnouncementService/DeleteService";
import FindService from "../services/AnnouncementService/FindService";
import FeedService from "../services/AnnouncementService/FeedService";
import MarkAsReadService from "../services/AnnouncementService/MarkAsReadService";
import { positiveId } from "../services/AnnouncementService/visibility";
import {
  filePath,
  Files
} from "../services/AnnouncementService/announcementFiles";

function changed() {
  getIO().emit("company-announcement", { action: "refresh" });
}

export const index = async (req: Request, res: Response) =>
  res.json(await ListService(req.query, req.user));
export const feed = async (req: Request, res: Response) =>
  res.json(await FeedService(req.query, req.user));
export const findList = async (req: Request, res: Response) => {
  const companyId =
    req.user.isSuper && req.query.companyId !== undefined
      ? positiveId(req.query.companyId)
      : req.user.companyId;
  return res.json(await FindService(companyId, req.user));
};

export const markAsRead = async (req: Request, res: Response) => {
  const id = positiveId(req.params.id);
  const result = await MarkAsReadService(id, req.user);
  getIO()
    .to(`user-${req.user.id}`)
    .emit("announcement-read", { announcementId: id, ...result });
  return res.json(result);
};

function detail(req: Request) {
  const admin = req.user.isSuper && req.query.view !== "feed";
  return ShowService(
    positiveId(req.params.id),
    admin ? null : (req.user.profile ?? "")
  );
}

export const show = async (req: Request, res: Response) =>
  res.json(await detail(req));

function payload(req: Request) {
  if (!req.is("multipart/form-data")) return { data: req.body, files: {} };
  const fields = req.files as Record<string, Express.Multer.File[]>;
  try {
    const data = JSON.parse(req.body.data);
    if (!data || typeof data !== "object" || Array.isArray(data))
      throw new Error();
    const files: Files = {
      header: fields.header?.[0],
      attachment: fields.attachment?.[0],
      removeHeader: data.removeHeader === true,
      removeAttachment: data.removeAttachment === true
    };
    return { data, files };
  } catch {
    throw new AppError("ERR_ANNOUNCEMENT_INVALID");
  }
}

export const store = async (req: Request, res: Response) => {
  const { data, files } = payload(req);
  const record = await CreateService(data, req.user.companyId, files);
  changed();
  return res.json(record);
};

export const update = async (req: Request, res: Response) => {
  const { data, files } = payload(req);
  const record = await UpdateService(positiveId(req.params.id), data, files);
  changed();
  return res.json(record);
};

export const remove = async (req: Request, res: Response) => {
  await DeleteService(positiveId(req.params.id));
  changed();
  return res.json({ message: "Announcement deleted" });
};

export const changeFile =
  (header: boolean) => async (req: Request, res: Response) => {
    const removeFile = req.method === "DELETE";
    if (!removeFile && !req.file) throw new AppError("ERR_ANNOUNCEMENT_FILE");
    const files = header
      ? { header: req.file, removeHeader: removeFile }
      : { attachment: req.file, removeAttachment: removeFile };
    const record = await UpdateService(positiveId(req.params.id), null, files);
    changed();
    return res.json(record);
  };

export const download =
  (header: boolean) => async (req: Request, res: Response) => {
    const record = await detail(req);
    res.set("X-Content-Type-Options", "nosniff");
    if (header) return res.sendFile(filePath(record.headerImagePath, true));
    return res.download(filePath(record.mediaPath), record.mediaName);
  };
