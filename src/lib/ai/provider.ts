import { createOpenAI } from '@ai-sdk/openai';

const nim = createOpenAI({
  baseURL: process.env.NVIDIA_NIM_BASE_URL ?? 'https://integrate.api.nvidia.com/v1',
  apiKey: process.env.NVIDIA_NIM_API_KEY ?? ''
});

export function getChatModel() {
  return nim.chat(process.env.NVIDIA_NIM_MODEL ?? 'meta/llama-3.1-70b-instruct');
}