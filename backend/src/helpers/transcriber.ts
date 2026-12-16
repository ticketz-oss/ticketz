import { Uploadable } from "openai/uploads";
import fs, { ReadStream } from "fs";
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
  if (!audioInput) {
    throw new AppError("No audio file provided");
  }

  if (!apiKey) {
    throw new AppError("No OpenAI API key provided");
  }

  if (provider === "cloudflare" && !accountId) {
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
          { response: response?.statusText },
          "Failed to fetch audio file"
        );
        return null;
      }
      const buffer = Buffer.from(await response.arrayBuffer());
      audio = bufferToReadStreamTmp(buffer, extension);
    } else {
      audio = fs.createReadStream(audioInput);
    }
  } else if (Buffer.isBuffer(audioInput)) {
    audio = bufferToReadStreamTmp(audioInput, extension);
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
        error: err.message,
        status: err.status,
        statusText: err.error?.message || err.cause?.message,
        provider
      },
      "Error creating transcription"
    );
    return null;
  }
};
