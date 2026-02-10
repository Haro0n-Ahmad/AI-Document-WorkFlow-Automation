/**
 * Documents API Route
 * GET /api/documents - Fetch all documents
 * POST /api/documents - Upload a new document
 */

import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { Document, DocumentStatus, DocumentType, DocumentUploadRequest } from '@/lib/models';
import { readJSON, appendJSON } from '@/lib/services/storageService';

const UPLOADS_DIR = path.join(process.cwd(), 'data', 'uploads');

// Ensure uploads directory exists
async function ensureUploadsDir() {
    try {
        await fs.access(UPLOADS_DIR);
    } catch {
        await fs.mkdir(UPLOADS_DIR, { recursive: true });
    }
}

export async function GET() {
    try {
        const documents = await readJSON<Document>('documents.json');
        return NextResponse.json(documents);
    } catch (error) {
        console.error('Error fetching documents:', error);
        return NextResponse.json(
            { error: 'Failed to fetch documents' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body: DocumentUploadRequest = await request.json();

        // Validate request
        if (!body.fileName || !body.fileData) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Generate unique ID and file path
        const documentId = randomUUID();
        const fileExtension = body.fileName.split('.').pop() || 'pdf';
        const storedFileName = `${documentId}.${fileExtension}`;
        const filePath = path.join(UPLOADS_DIR, storedFileName);

        // Save file (decode base64)
        await ensureUploadsDir();
        const fileBuffer = Buffer.from(body.fileData, 'base64');
        await fs.writeFile(filePath, fileBuffer);

        // Create document record
        const document: Document = {
            id: documentId,
            fileName: body.fileName,
            fileSize: body.fileSize,
            fileType: body.fileType,
            filePath: `/uploads/${storedFileName}`,
            status: DocumentStatus.UPLOADED,
            documentType: DocumentType.UNKNOWN,
            uploadedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        // Save to JSON database
        await appendJSON('documents.json', document);

        return NextResponse.json(document, { status: 201 });
    } catch (error) {
        console.error('Error uploading document:', error);
        return NextResponse.json(
            { error: 'Failed to upload document' },
            { status: 500 }
        );
    }
}
