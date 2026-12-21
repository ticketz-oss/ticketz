import { Uploadable } from "openai/uploads";
import fs, { ReadStream } from "fs";
import { logger } from "../../utils/logger";
import { GetCompanySetting } from "../CheckSettings";
import { TranscriptionDriver, TranscriberAIOptions } from "./types";

export class CloudflareDriver implements TranscriptionDriver {
  async transcribe(
    audio: Uploadable,
    _extension: string,
    options: TranscriberAIOptions
  ): Promise<string> {
    const { apiKey, accountId } = options;

    // Convert audio to buffer
    let audioBuffer: Buffer;
    if (Buffer.isBuffer(audio)) {
      audioBuffer = audio;
    } else if (typeof audio === "string") {
      audioBuffer = fs.readFileSync(audio);
    } else {
      // ReadStream - convert to buffer
      audioBuffer = await new Promise<Buffer>((resolve, reject) => {
        const chunks: Uint8Array[] = [];
        (audio as ReadStream)
          .on("data", (chunk: Uint8Array) => chunks.push(chunk))
          .on("end", () => resolve(Buffer.concat(chunks)))
          .on("error", reject);
      });
    }

    const audioBase64 = audioBuffer.toString("base64");

    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/openai/whisper-large-v3-turbo`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            audio: audioBase64
          })
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        logger.error(
          {
            status: response.status,
            statusText: response.statusText,
            body: errorText,
            provider: "cloudflare"
          },
          "Cloudflare API error"
        );
        return null;
      }

      const result = await response.json();
      return result.result?.text;
    } finally {
      // Close the stream to trigger temp file cleanup
      if (typeof audio !== "string" && !Buffer.isBuffer(audio)) {
        (audio as ReadStream).destroy();
      }
    }
  }

  async getOptions(companyId: number): Promise<TranscriberAIOptions> {
    const apiKey = await GetCompanySetting(companyId, "openAiKey", null);
    const accountId = await GetCompanySetting(
      companyId,
      "cloudflareAccountId",
      null
    );

    return { apiKey, provider: "cloudflare", accountId };
  }
}
