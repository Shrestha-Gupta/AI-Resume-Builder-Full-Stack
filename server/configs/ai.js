import OpenAI from "openai";

const baseURL = process.env.OPENAI_BASE_URL?.trim().replace(/\/+$/, '');

const ai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    ...(baseURL ? { baseURL } : {}),
});

export default ai