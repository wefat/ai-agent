import * as readline from 'readline';
import { runAgent } from './agent.js';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log("=========================================");
console.log("🚀 Gemini Local Coding Agent");
console.log("=========================================\n");

rl.question('💬 คุณอยากให้ Agent สร้างโปรเจกต์อะไรครับ?\n> ', async (answer) => {
    if (!answer.trim()) {
        console.log("❌ กรุณาใส่ requirement ด้วยครับ");
        rl.close();
        return;
    }

    try {
        await runAgent(answer);
    } catch (err: any) {
        console.error("Critical Error:", err);
    } finally {
        rl.close();
    }
});