import { TranscriptionDriver } from "./types";
import { OpenAIDriver } from "./OpenAIDriver";
import { CloudflareDriver } from "./CloudflareDriver";

export { TranscriptionDriver, TranscriberAIOptions } from "./types";
export { OpenAIDriver } from "./OpenAIDriver";
export { CloudflareDriver } from "./CloudflareDriver";

const openAIDriver = new OpenAIDriver();
const cloudflareDriver = new CloudflareDriver();

const drivers: Record<string, TranscriptionDriver> = {
  openai: openAIDriver,
  groq: openAIDriver,
  cloudflare: cloudflareDriver
};

export const getDriver = (provider?: string): TranscriptionDriver => {
  return drivers[provider] || drivers.openai;
};
