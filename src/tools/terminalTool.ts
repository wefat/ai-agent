import { exec } from 'child_process';
import path from 'path';
import { promisify } from 'util';

const execAsync = promisify(exec);
const WORKSPACE_DIR = path.join(process.cwd(), 'workspace');

// Blacklist คำสั่งอันตราย
const DANGEROUS_COMMANDS = ['rm -rf', 'del', 'format', 'shutdown', 'rmdir /s'];

export async function runCommand(command: string): Promise<string> {
    const lowerCmd = command.toLowerCase();
    
    // Security Check
    if (DANGEROUS_COMMANDS.some(cmd => lowerCmd.includes(cmd))) {
        return `Security Block: Command '${command}' is restricted.`;
    }

    console.log(`\n💻 [Terminal Tool] Executing: ${command}`);

    try {
        const { stdout, stderr } = await execAsync(command, { cwd: WORKSPACE_DIR });
        if (stderr) {
            return `Terminal Error/Warning:\n${stderr}`;
        }
        return `Terminal Output:\n${stdout}`;
    } catch (error: any) {
        return `Terminal Execution Failed:\n${error.message}`;
    }
}