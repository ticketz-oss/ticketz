import { Uploadable } from "openai/uploads";
import fs, { ReadStream } from "fs";
import path from "path";
import { logger } from "../utils/logger";
import AppError from "../errors/AppError";
import { bufferToReadStreamTmp } from "./bufferToReadStreamTmp";
import { convertAudioToOggOpus } from "./mediaConversion";
import { getDriver, TranscriberAIOptions } from "./transcriptionDrivers";

export type { TranscriberAIOptions } from "./transcriptionDrivers";

const supportedFormats = [
  "flac",
  "m4a",
  "mp3",
  "mp4",
  "mpeg",
  "mpga",
  "oga",
  "ogg",
  "wav",
  "webm"
];

/**
 * Transcribes audio using OpenAI's Whisper model.
 *
 * @param {ReadStream | Buffer | string} audioInput - The audio file to be transcribed.
 * @param {string} apiKey - The OpenAI API key.
 * @returns {Promise<string>} - The transcribed text.
 * @throws {Error} - Throws an error if the transcription fails.
 */
export const transcriber = async (
  audioInput: ReadStream | Buffer | string,
  { apiKey, provider, accountId }: TranscriberAIOptions,
  filename?: string
): Promise<string> => {
  const debugInfo = {
    audioInputType:
      typeof audioInput === "string"
        ? "string"
        : Buffer.isBuffer(audioInput)
          ? "Buffer"
          : "ReadStream",
    audioInputValue: typeof audioInput === "string" ? audioInput : undefined,
    provider,
    filename,
    hasApiKey: !!apiKey,
    hasAccountId: !!accountId
  };

  if (!audioInput) {
    logger.error(debugInfo, "transcriber: no audio file provided");
    throw new AppError("No audio file provided");
  }

  if (!apiKey) {
    logger.error(debugInfo, "transcriber: no API key provided");
    throw new AppError("No OpenAI API key provided");
  }

  if (provider === "cloudflare" && !accountId) {
    logger.error(debugInfo, "transcriber: no Cloudflare Account ID provided");
    throw new AppError("No Cloudflare Account ID provided");
  }

  const extension = filename?.split(".").pop() || "ogg";

  let audio: Uploadable;

  if (!supportedFormats.includes(extension)) {
    const converted = await convertAudioToOggOpus(audioInput);
    audio = converted.data;
  } else if (typeof audioInput === "string") {
    if (audioInput.startsWith("http")) {
      const response = await fetch(audioInput);
      if (!response.ok) {
        logger.error(
          {
            ...debugInfo,
            url: audioInput,
            status: response.status,
            statusText: response.statusText
          },
          "transcriber: failed to fetch audio file"
        );
        return null;
      }
      const buffer = Buffer.from(await response.arrayBuffer());
      audio = await bufferToReadStreamTmp(buffer, extension);
    } else {
      const resolvedPath = path.resolve(audioInput);
      const exists = fs.existsSync(resolvedPath);
      if (!exists) {
        logger.error(
          { ...debugInfo, inputPath: audioInput, resolvedPath },
          "transcriber: local audio file does not exist"
        );
        return null;
      }
      audio = fs.createReadStream(resolvedPath);
    }
  } else if (Buffer.isBuffer(audioInput)) {
    audio = await bufferToReadStreamTmp(audioInput, extension);
  }

  try {
    const driver = getDriver(provider);
    return await driver.transcribe(audio, extension, {
      apiKey,
      provider,
      accountId
    });
  } catch (err) {
    logger.error(
      {
        ...debugInfo,
        error: err.message,
        status: err.status,
        statusText: err.error?.message || err.cause?.message
      },
      "Error creating transcription"
    );
    return null;
  }
};
