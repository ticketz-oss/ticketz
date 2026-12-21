import OpenAI from "openai";
import { Uploadable } from "openai/uploads";
import { ReadStream } from "fs";
import { GetCompanySetting } from "../CheckSettings";
import { TranscriptionDriver, TranscriberAIOptions } from "./types";

type providerOptions = {
  baseURL: string;
  model: string;
};

const providerConfig: Record<string, providerOptions> = {
  openai: {
    baseURL: "https://api.openai.com/v1",
    model: "gpt-4o-mini-transcribe"
  },
  groq: {
    baseURL: "https://api.groq.com/openai/v1",
    model: "whisper-large-v3-turbo"
  }
};

export class OpenAIDriver implements TranscriptionDriver {
  async transcribe(
    audio: Uploadable,
    _extension: string,
    options: TranscriberAIOptions
  ): Promise<string> {
    const { apiKey, provider } = options;
    const openai = new OpenAI({
      baseURL: providerConfig[provider]?.baseURL || undefined,
      apiKey
    });

    try {
      const transcription = await openai.audio.transcriptions.create({
        file: audio,
        model: providerConfig[provider]?.model || "whisper-1"
      });

      return transcription.text;
    } finally {
      // Close the stream to trigger temp file cleanup
      if (typeof audio !== "string" && !Buffer.isBuffer(audio)) {
        (audio as ReadStream).destroy();
      }
    }
  }

  async getOptions(companyId: number): Promise<TranscriberAIOptions> {
    const apiKey = await GetCompanySetting(companyId, "openAiKey", null);
    const provider = await GetCompanySetting(companyId, "aiProvider", "openai");

    return { apiKey, provider };
  }
}
