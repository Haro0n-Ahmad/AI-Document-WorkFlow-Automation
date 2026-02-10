/**
 * Extraction API Route
 * POST /api/extract - Extract data from a document using AI
 */

import { NextRequest, NextResponse } from 'next/server';
import { ExtractionRequest, ExtractionResponse } from '@/lib/models';
import { simulateExtraction } from '@/lib/services/aiService';
import { appendJSON } from '@/lib/services/storageService';

export async function POST(request: NextRequest) {
    try {
        const body: ExtractionRequest = await request.json();

        // Validate request
        if (!body.documentId || !body.documentType) {
            return NextResponse.json(
                { success: false, error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Extract data using AI (Ollama if available, fallback to simulation)
        const result = await simulateExtraction(body.documentId, body.documentType, body.filePath);

        // Save extraction result
        await appendJSON('extractions.json', result);

        const response: ExtractionResponse = {
            success: true,
            result,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error extracting document data:', error);
        const response: ExtractionResponse = {
            success: false,
            error: 'Failed to extract document data',
        };
        return NextResponse.json(response, { status: 500 });
    }
}
