import { Router, Request, Response, NextFunction } from "express";
import isAuth from "../middleware/isAuth";
import AppError from "../errors/AppError";
import {
  getOsPhotoServiceStatus,
  listAllParticipatingGroups
} from "../services/OsPhotoImportService";

const osPhotoRoutes = Router();

const isAuthOrVerifyToken = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const verifyToken = (process.env.VERIFY_TOKEN || "").trim();
  const headerToken = String(req.headers["x-verify-token"] || "").trim();
  if (verifyToken && headerToken && headerToken === verifyToken) {
    return next();
  }
  return isAuth(req, res, next);
};

osPhotoRoutes.get(
  "/os-photos/status",
  isAuthOrVerifyToken,
  async (_req: Request, res: Response): Promise<Response> => {
    const status = await getOsPhotoServiceStatus();
    return res.json(status);
  }
);

osPhotoRoutes.get(
  "/os-photos/groups",
  isAuthOrVerifyToken,
  async (req: Request, res: Response): Promise<Response> => {
    try {
      const normalizeSearch = (s: string) =>
        s
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
      const search = normalizeSearch(String(req.query.q || "").trim());
      let groups = await listAllParticipatingGroups();
      if (search) {
        groups = groups.filter(
          g =>
            normalizeSearch(g.subject).includes(search) ||
            g.jid.toLowerCase().includes(search)
        );
      }
      return res.json({ count: groups.length, groups });
    } catch (err: any) {
      throw new AppError(err?.message || "ERR_LISTING_GROUPS", 500);
    }
  }
);

export default osPhotoRoutes;
