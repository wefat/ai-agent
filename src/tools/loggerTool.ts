import fs from 'fs/promises';
import path from 'path';

const WORKSPACE_DIR = path.join(process.cwd(), 'workspace');

export async function appendLog(message: string): Promise<string> {
    try {
        const logPath = path.join(WORKSPACE_DIR, 'changes.log');
        const timestamp = new Date().toISOString();
        const logEntry = `[${timestamp}] ${message}\n`;
        await fs.appendFile(logPath, logEntry, 'utf-8');
        return 'Log appended successfully.';
    } catch (error: any) {
        return `Failed to append log: ${error.message}`;
    }
}