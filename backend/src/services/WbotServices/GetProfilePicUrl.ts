import { cacheLayer } from "../../libs/cache";
import { Session } from "../../libs/wbot";

export interface GetProfilePicOptions {
  bypassCache?: boolean;
  timeoutMs?: number;
}

const GetProfilePicUrl = async (
  number: string,
  type: "preview" | "image",
  wbot: Session,
  options: GetProfilePicOptions = {}
): Promise<string | void> => {
  const { bypassCache = false, timeoutMs = 1000 } = options;
  const redisKey = `picurl_${type}:${number}`;

  if (!bypassCache) {
    const cachedUrl = await cacheLayer.get(redisKey);
    if (cachedUrl) {
      return cachedUrl;
    }
  }

  const pic = await wbot.profilePictureUrl(`${number}`, type, timeoutMs);
  if (pic) {
    await cacheLayer.set(redisKey, pic, "EX", 60 * 60 * 24 * 5);
  }
  return pic;
};

export default GetProfilePicUrl;
