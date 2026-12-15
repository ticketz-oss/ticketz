/// <reference types="jest" />

import express, { Request, Response, NextFunction } from "express";
import request from "supertest";
import contactRoutes from "../../routes/contactRoutes";

jest.mock("../../middleware/isAuth", () => ({
  __esModule: true,
  default: (_req: Request, _res: Response, next: NextFunction) => next()
}));
jest.mock("../../middleware/isAdmin", () => ({
  __esModule: true,
  default: (_req: Request, _res: Response, next: NextFunction) => next()
}));
jest.mock("../../middleware/apiTokenAuth", () => ({
  __esModule: true,
  default: (_req: Request, _res: Response, next: NextFunction) => next()
}));
jest.mock("../../config/upload", () => ({
  __esModule: true,
  default: {}
}));
jest.mock("../../controllers/ImportPhoneContactsController", () => ({
  store: (_req: Request, res: Response) => res.sendStatus(204)
}));
jest.mock("../../controllers/ContactController", () => ({
  index: (_req: Request, res: Response) => res.sendStatus(204),
  show: (req: Request, res: Response) => res.json({ id: req.params.contactId }),
  profilePicture: (req: Request, res: Response) =>
    res.json({ id: req.params.contactId, profileHiresPictureUrl: "https://cdn/hires.jpg" }),
  importCsv: (_req: Request, res: Response) => res.sendStatus(204),
  exportCsv: (_req: Request, res: Response) => res.sendStatus(204),
  findOrInsertContact: (_req: Request, res: Response) => res.sendStatus(204),
  store: (_req: Request, res: Response) => res.sendStatus(204),
  update: (_req: Request, res: Response) => res.sendStatus(204),
  remove: (_req: Request, res: Response) => res.sendStatus(204),
  storeTag: (_req: Request, res: Response) => res.sendStatus(204),
  removeTag: (_req: Request, res: Response) => res.sendStatus(204)
}));

const app = express();
app.use(contactRoutes);

test("removes the list route without affecting contact search or lookup", async () => {
  await request(app).get("/contacts/list").expect(404);
  await request(app).get("/contacts").expect(204);
  await request(app).get("/contacts/42").expect(200, { id: "42" });
  await request(app)
    .get("/contacts/42/profile-picture")
    .expect(200, { id: "42", profileHiresPictureUrl: "https://cdn/hires.jpg" });
});
