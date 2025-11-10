import OpenAI from 'openai';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('Missing OPENAI_API_KEY environment variable');
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const DEFAULT_MODEL = 'gpt-4-turbo-preview';

export interface GenerateCodeRequest {
  prompt: string;
  model?: string;
  temperature?: number;
}

export interface GenerateCodeResponse {
  code: string;
  language: string;
  explanation?: string;
}
