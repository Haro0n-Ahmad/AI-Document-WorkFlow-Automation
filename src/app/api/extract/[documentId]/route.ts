/**
 * Extraction Result by Document ID API Route
 * GET /api/extract/[documentId] - Fetch extraction result for a document
 */

import { NextRequest, NextResponse } from 'next/server';
import { ExtractionResult } from '@/lib/models';
import { readJSON } from '@/lib/services/storageService';

interface RouteParams {
    params: Promise<{
        documentId: string;
    }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { documentId } = await params;
        const extractions = await readJSON<ExtractionResult>('extractions.json');

        // Find extraction results for this document
        const documentExtractions = extractions.filter(e => e.documentId === documentId);

        // Sort by extractedAt descending to get latest
        documentExtractions.sort((a, b) => new Date(b.extractedAt).getTime() - new Date(a.extractedAt).getTime());

        const result = documentExtractions[0];

        if (!result) {
            return NextResponse.json(
                { success: false, error: 'Extraction result not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, result });
    } catch (error) {
        console.error('Error fetching extraction result:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch extraction result' },
            { status: 500 }
        );
    }
}
