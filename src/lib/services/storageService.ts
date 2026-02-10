/**
 * Storage Service
 * Handles JSON file persistence for mock database
 */

import { promises as fs } from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

// Ensure data directory exists
async function ensureDataDir() {
    try {
        await fs.access(DATA_DIR);
    } catch {
        await fs.mkdir(DATA_DIR, { recursive: true });
    }
}

export async function readJSON<T>(filename: string): Promise<T[]> {
    await ensureDataDir();
    const filePath = path.join(DATA_DIR, filename);

    try {
        const data = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        // File doesn't exist, return empty array
        return [];
    }
}

export async function writeJSON<T>(filename: string, data: T[]): Promise<void> {
    await ensureDataDir();
    const filePath = path.join(DATA_DIR, filename);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function appendJSON<T extends { id: string }>(
    filename: string,
    item: T
): Promise<T> {
    const items = await readJSON<T>(filename);
    items.push(item);
    await writeJSON(filename, items);
    return item;
}

export async function updateJSON<T extends { id: string }>(
    filename: string,
    id: string,
    updates: Partial<T>
): Promise<T | null> {
    const items = await readJSON<T>(filename);
    const index = items.findIndex((item) => item.id === id);

    if (index === -1) {
        return null;
    }

    items[index] = { ...items[index], ...updates };
    await writeJSON(filename, items);
    return items[index];
}

export async function deleteJSON<T extends { id: string }>(
    filename: string,
    id: string
): Promise<boolean> {
    const items = await readJSON<T>(filename);
    const filtered = items.filter((item) => item.id !== id);

    if (filtered.length === items.length) {
        return false; // Item not found
    }

    await writeJSON(filename, filtered);
    return true;
}

export async function findByIdJSON<T extends { id: string }>(
    filename: string,
    id: string
): Promise<T | null> {
    const items = await readJSON<T>(filename);
    return items.find((item) => item.id === id) || null;
}
