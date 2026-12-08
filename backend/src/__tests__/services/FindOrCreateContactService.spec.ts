/// <reference types="jest" />

import AppError from "../../errors/AppError";
import FindOrCreateContactService from "../../services/ContactServices/FindOrCreateContactService";
import Contact from "../../models/Contact";
import Whatsapp from "../../models/Whatsapp";
import GetDefaultWhatsApp from "../../helpers/GetDefaultWhatsApp";
import { getWbot } from "../../libs/wbot";
import { CheckNumberAndCreateContact } from "../../services/WbotServices/CheckNumber";

jest.mock("../../models/Contact", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
    create: jest.fn()
  }
}));

jest.mock("../../models/Whatsapp", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn()
  }
}));

jest.mock("../../helpers/GetDefaultWhatsApp", () => ({
  __esModule: true,
  default: jest.fn()
}));

jest.mock("../../libs/wbot", () => ({
  getWbot: jest.fn()
}));

jest.mock("../../services/WbotServices/CheckNumber", () => ({
  CheckNumberAndCreateContact: jest.fn()
}));

beforeEach(() => {
  jest.clearAllMocks();
});

test("finds existing DDI 55 contact when queried without +55", async () => {
  const existing = {
    id: 1351,
    name: "Aldecir Da Palma",
    number: "5544998599803",
    isGroup: false
  };
  (Contact.findOne as jest.Mock).mockResolvedValue(existing);

  const contact = await FindOrCreateContactService({
    name: "impressora",
    number: "44998599803",
    companyId: 1
  });

  expect(contact).toBe(existing);
  expect(CheckNumberAndCreateContact).not.toHaveBeenCalled();
});

test("validates new contact via CheckNumberAndCreateContact when WhatsApp is connected", async () => {
  (Contact.findOne as jest.Mock).mockResolvedValue(null);
  (Whatsapp.findOne as jest.Mock).mockResolvedValue({
    id: 1,
    status: "CONNECTED"
  });
  (getWbot as jest.Mock).mockReturnValue({ id: 1 });
  const verified = {
    id: 4001,
    name: "Cliente Novo",
    number: "5544999998888"
  };
  (CheckNumberAndCreateContact as jest.Mock).mockResolvedValue(verified);

  const contact = await FindOrCreateContactService({
    name: "Cliente Novo",
    number: "44999998888",
    companyId: 1,
    whatsappId: 1
  });

  expect(CheckNumberAndCreateContact).toHaveBeenCalledWith(
    "44999998888",
    "Cliente Novo",
    1,
    { id: 1, status: "CONNECTED" }
  );
  expect(contact).toBe(verified);
});

test("propagates ERR_CHECK_NUMBER when WhatsApp rejects nonexistent number", async () => {
  (Contact.findOne as jest.Mock).mockResolvedValue(null);
  (GetDefaultWhatsApp as jest.Mock).mockResolvedValue({
    id: 1,
    status: "CONNECTED"
  });
  (getWbot as jest.Mock).mockReturnValue({ id: 1 });
  (CheckNumberAndCreateContact as jest.Mock).mockRejectedValue(
    new AppError("ERR_CHECK_NUMBER", 404)
  );

  await expect(
    FindOrCreateContactService({
      name: "Invalido",
      number: "4499999888",
      companyId: 1
    })
  ).rejects.toMatchObject({
    message: "ERR_CHECK_NUMBER",
    statusCode: 404
  });
});

test("falls back to canonical DDI 55 contact creation when WhatsApp is disconnected", async () => {
  (Contact.findOne as jest.Mock).mockResolvedValue(null);
  (GetDefaultWhatsApp as jest.Mock).mockRejectedValue(
    new AppError("ERR_NO_DEF_WAPP_FOUND")
  );
  const created = {
    id: 4002,
    name: "Sem Conexao",
    number: "5544999998888",
    reload: jest.fn().mockResolvedValue(undefined)
  };
  (Contact.create as jest.Mock).mockResolvedValue(created);

  const result = await FindOrCreateContactService({
    name: "Sem Conexao",
    number: "(44) 99999-8888",
    companyId: 1
  });

  expect(Contact.create).toHaveBeenCalledWith(
    expect.objectContaining({
      name: "Sem Conexao",
      number: "5544999998888",
      companyId: 1
    }),
    expect.any(Object)
  );
  expect(result).toBe(created);
});
