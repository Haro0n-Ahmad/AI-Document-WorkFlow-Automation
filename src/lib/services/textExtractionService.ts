/**
 * Text Extraction Service
 * Extracts text content from various document formats
 */

import fs from 'fs/promises';
import path from 'path';

/**
 * Extract text from a file based on its type
 * @param filePath - Absolute path to the file
 * @returns Extracted text content
 */
export async function extractTextFromFile(filePath: string): Promise<string> {
    try {
        const fileExtension = path.extname(filePath).toLowerCase();

        switch (fileExtension) {
            case '.pdf':
                return await extractTextFromPDF(filePath);
            case '.txt':
            case '.md':
            case '.json':
                return await extractTextFromTextFile(filePath);
            default:
                throw new Error(`Unsupported file type: ${fileExtension}`);
        }
    } catch (error) {
        console.error('Error extracting text from file:', error);
        throw new Error(`Failed to extract text from file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Extract text from PDF file
 */
async function extractTextFromPDF(filePath: string): Promise<string> {
    try {
        // Dynamic import for pdf-parse (CommonJS module)
        const pdfParse = await import('pdf-parse');
        const dataBuffer = await fs.readFile(filePath);
        // Call the module directly as it exports a function
        const data = await (pdfParse as any)(dataBuffer);
        return data.text;
    } catch (error) {
        console.error('Error parsing PDF:', error);
        throw new Error('Failed to parse PDF file');
    }
}

/**
 * Extract text from plain text file
 */
async function extractTextFromTextFile(filePath: string): Promise<string> {
    try {
        return await fs.readFile(filePath, 'utf-8');
    } catch (error) {
        console.error('Error reading text file:', error);
        throw new Error('Failed to read text file');
    }
}

/**
 * Extract text with fallback for unsupported formats
 * Returns a placeholder message if extraction fails
 */
export async function extractTextWithFallback(filePath: string): Promise<string> {
    try {
        return await extractTextFromFile(filePath);
    } catch (error) {
        console.warn('Text extraction failed, using fallback:', error);
        const fileName = path.basename(filePath);
        return `[Unable to extract text from ${fileName}. File type may not be supported for text extraction.]`;
    }
}
