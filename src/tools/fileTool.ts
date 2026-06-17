import fs from 'fs/promises';
import path from 'path';

const WORKSPACE_DIR = path.join(process.cwd(), 'workspace');

export async function ensureWorkspace() {
    await fs.mkdir(WORKSPACE_DIR, { recursive: true });
}

function resolveSecurePath(targetPath: string): string {
    const resolvedPath = path.resolve(WORKSPACE_DIR, targetPath);
    if (!resolvedPath.startsWith(WORKSPACE_DIR)) {
        throw new Error('Security Error: Path traversal detected. Action blocked.');
    }
    return resolvedPath;
}

export async function createFolder(folderPath: string): Promise<string> {
    try {
        const securePath = resolveSecurePath(folderPath);
        await fs.mkdir(securePath, { recursive: true });
        return `Folder created: ${folderPath}`;
    } catch (error: any) {
        return `Error creating folder: ${error.message}`;
    }
}

export async function writeFile(filePath: string, content: string): Promise<string> {
    try {
        const securePath = resolveSecurePath(filePath);
        await fs.writeFile(securePath, content, 'utf-8');
        return `File written: ${filePath}`;
    } catch (error: any) {
        return `Error writing file: ${error.message}`;
    }
}

export async function readFile(filePath: string): Promise<string> {
    try {
        const securePath = resolveSecurePath(filePath);
        const content = await fs.readFile(securePath, 'utf-8');
        return content;
    } catch (error: any) {
        return `Error reading file: ${error.message}`;
    }
}