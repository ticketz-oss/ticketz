import GetProfilePicUrl from "../../services/WbotServices/GetProfilePicUrl";
import { cacheLayer } from "../../libs/cache";

jest.mock("../../libs/cache", () => ({
  cacheLayer: {
    get: jest.fn(),
    set: jest.fn()
  }
}));

describe("GetProfilePicUrl", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns the fetched URL on cache miss and stores it in Redis", async () => {
    (cacheLayer.get as jest.Mock).mockResolvedValue(null);
    (cacheLayer.set as jest.Mock).mockResolvedValue("OK");
    const wbot = {
      profilePictureUrl: jest
        .fn()
        .mockResolvedValue("https://pps.whatsapp.net/hires.jpg")
    } as any;

    const url = await GetProfilePicUrl(
      "5544998599803@s.whatsapp.net",
      "image",
      wbot,
      { timeoutMs: 3000 }
    );

    expect(url).toBe("https://pps.whatsapp.net/hires.jpg");
    expect(wbot.profilePictureUrl).toHaveBeenCalledWith(
      "5544998599803@s.whatsapp.net",
      "image",
      3000
    );
    expect(cacheLayer.set).toHaveBeenCalledWith(
      "picurl_image:5544998599803@s.whatsapp.net",
      "https://pps.whatsapp.net/hires.jpg",
      "EX",
      60 * 60 * 24 * 5
    );
  });

  it("bypasses Redis cache when bypassCache is true", async () => {
    (cacheLayer.get as jest.Mock).mockResolvedValue("https://stale.jpg");
    (cacheLayer.set as jest.Mock).mockResolvedValue("OK");
    const wbot = {
      profilePictureUrl: jest.fn().mockResolvedValue("https://fresh.jpg")
    } as any;

    const url = await GetProfilePicUrl(
      "5544998599803@s.whatsapp.net",
      "image",
      wbot,
      { bypassCache: true }
    );

    expect(cacheLayer.get).not.toHaveBeenCalled();
    expect(url).toBe("https://fresh.jpg");
  });
});
