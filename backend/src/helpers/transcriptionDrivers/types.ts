import { Uploadable } from "openai/uploads";

export type TranscriberAIOptions = {
  apiKey: string;
  provider?: string;
  accountId?: string;
};

export interface TranscriptionDriver {
  transcribe(
    audio: Uploadable,
    extension: string,
    options: TranscriberAIOptions
  ): Promise<string>;
  getOptions(companyId: number): Promise<TranscriberAIOptions>;
}
