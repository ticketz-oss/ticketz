import FetchContactProfilePicService, {
  isWhatsAppCdnUrlExpired
} from "../../services/ContactServices/FetchContactProfilePicService";
import ShowContactService from "../../services/ContactServices/ShowContactService";
import GetProfilePicUrl from "../../services/WbotServices/GetProfilePicUrl";
import Whatsapp from "../../models/Whatsapp";
import { getWbot } from "../../libs/wbot";

jest.mock("../../services/ContactServices/ShowContactService", () => ({
  __esModule: true,
  default: jest.fn()
}));

jest.mock("../../services/WbotServices/GetProfilePicUrl", () => ({
  __esModule: true,
  default: jest.fn()
}));

jest.mock("../../helpers/GetDefaultWhatsApp", () => ({
  __esModule: true,
  default: jest.fn()
}));

jest.mock("../../models/Whatsapp", () => ({
  __esModule: true,
  default: {
    findOne: jest.fn()
  }
}));

jest.mock("../../libs/wbot", () => ({
  getWbot: jest.fn()
}));

jest.mock("../../libs/socket", () => ({
  getIO: jest.fn(() => ({
    to: () => ({ emit: jest.fn() })
  }))
}));

describe("FetchContactProfilePicService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("detects expired WhatsApp CDN oe hex timestamps", () => {
    const pastHex = (Math.floor(Date.now() / 1000) - 600).toString(16);
    const futureHex = (Math.floor(Date.now() / 1000) + 3600).toString(16);
    expect(
      isWhatsAppCdnUrlExpired(`https://pps.whatsapp.net/a.jpg?oe=${pastHex}`)
    ).toBe(true);
    expect(
      isWhatsAppCdnUrlExpired(`https://pps.whatsapp.net/a.jpg?oe=${futureHex}`)
    ).toBe(false);
  });

  it("fetches missing high-res image and persists it on contact", async () => {
    const update = jest.fn().mockResolvedValue(undefined);
    (ShowContactService as jest.Mock).mockResolvedValue({
      id: 42,
      companyId: 1,
      channel: "whatsapp",
      isGroup: false,
      number: "5544998599803",
      profilePicUrl: "https://pps.whatsapp.net/preview.jpg?oe=FFFFFFFF",
      profileHiresPictureUrl: "",
      update
    });
    (Whatsapp.findOne as jest.Mock).mockResolvedValue({ id: 3 });
    (getWbot as jest.Mock).mockReturnValue({ id: 3 });
    (GetProfilePicUrl as jest.Mock).mockResolvedValue(
      "https://pps.whatsapp.net/full.jpg?oe=FFFFFFFF"
    );

    const res = await FetchContactProfilePicService({
      contactId: 42,
      companyId: 1,
      whatsappId: 3
    });

    expect(GetProfilePicUrl).toHaveBeenCalledWith(
      "554498599803@s.whatsapp.net",
      "image",
      { id: 3 },
      { bypassCache: false, timeoutMs: 3000 }
    );
    expect(update).toHaveBeenCalledWith({
      profileHiresPictureUrl: "https://pps.whatsapp.net/full.jpg?oe=FFFFFFFF",
      profilePicUrl: "https://pps.whatsapp.net/preview.jpg?oe=FFFFFFFF"
    });
    expect(res).toEqual({
      id: 42,
      profilePicUrl: "https://pps.whatsapp.net/preview.jpg?oe=FFFFFFFF",
      profileHiresPictureUrl: "https://pps.whatsapp.net/full.jpg?oe=FFFFFFFF"
    });
  });

  it("forces refresh when existing CDN URL is expired", async () => {
    const pastHex = (Math.floor(Date.now() / 1000) - 600).toString(16);
    const update = jest.fn().mockResolvedValue(undefined);
    (ShowContactService as jest.Mock).mockResolvedValue({
      id: 50,
      companyId: 1,
      channel: "whatsapp",
      isGroup: false,
      number: "5544998599803",
      profilePicUrl: `https://pps.whatsapp.net/old_p.jpg?oe=${pastHex}`,
      profileHiresPictureUrl: `https://pps.whatsapp.net/old_h.jpg?oe=${pastHex}`,
      update
    });
    (Whatsapp.findOne as jest.Mock).mockResolvedValue({ id: 1 });
    (getWbot as jest.Mock).mockReturnValue({ id: 1 });
    (GetProfilePicUrl as jest.Mock)
      .mockResolvedValueOnce("https://pps.whatsapp.net/new_h.jpg?oe=FFFFFFFF")
      .mockResolvedValueOnce("https://pps.whatsapp.net/new_p.jpg?oe=FFFFFFFF");

    const res = await FetchContactProfilePicService({
      contactId: 50,
      companyId: 1
    });

    expect(GetProfilePicUrl).toHaveBeenCalledWith(
      "554498599803@s.whatsapp.net",
      "image",
      { id: 1 },
      { bypassCache: true, timeoutMs: 3000 }
    );
    expect(res.profileHiresPictureUrl).toBe(
      "https://pps.whatsapp.net/new_h.jpg?oe=FFFFFFFF"
    );
    expect(res.profilePicUrl).toBe(
      "https://pps.whatsapp.net/new_p.jpg?oe=FFFFFFFF"
    );
  });
});
