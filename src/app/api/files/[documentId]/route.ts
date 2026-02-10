
import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Document } from '@/lib/models';
import { findByIdJSON } from '@/lib/services/storageService';

interface RouteParams {
    params: Promise<{
        documentId: string;
    }>;
}

const UPLOADS_DIR = path.join(process.cwd(), 'data', 'uploads');

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { documentId } = await params;
        const document = await findByIdJSON<Document>('documents.json', documentId);

        if (!document) {
            return new NextResponse('Document not found', { status: 404 });
        }

        // document.filePath is like "/uploads/uuid.ext"
        const filename = path.basename(document.filePath);
        const filePath = path.join(UPLOADS_DIR, filename);

        try {
            const fileBuffer = await fs.readFile(filePath);
            return new NextResponse(fileBuffer, {
                headers: {
                    'Content-Type': document.fileType,
                    'Content-Disposition': `inline; filename="${document.fileName}"`,
                },
            });
        } catch (error) {
            console.error('Error reading file:', error);
            return new NextResponse('File not found', { status: 404 });
        }
    } catch (error) {
        console.error('Error serving file:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
