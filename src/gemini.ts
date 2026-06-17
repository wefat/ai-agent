import { GoogleGenAI } from '@google/genai';
import { systemPrompt } from './prompts/systemPrompt.js';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) throw new Error('GEMINI_API_KEY is missing in .env file');

const ai = new GoogleGenAI({ apiKey });

export async function createAgentChat() {
    // ใช้ gemini-2.5-flash เพื่อความรวดเร็ว หรือเปลี่ยนเป็น gemini-2.5-pro หากต้องการความแม่นยำสูงสุดในโค้ดซับซ้อน
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: systemPrompt,
            temperature: 0.1, // ตั้งค่าให้ต่ำเพื่อให้ได้ผลลัพธ์ที่เป็น JSON แน่นอนและมี Logic ที่นิ่ง
        }
    });
}