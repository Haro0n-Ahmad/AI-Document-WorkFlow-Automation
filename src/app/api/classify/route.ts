/**
 * Classification API Route
 * POST /api/classify - Classify a document using AI
 */

import { NextRequest, NextResponse } from 'next/server';
import { ClassificationRequest, ClassificationResponse } from '@/lib/models';
import { simulateClassification } from '@/lib/services/aiService';
import { appendJSON } from '@/lib/services/storageService';

export async function POST(request: NextRequest) {
    try {
        const body: ClassificationRequest = await request.json();

        // Validate request
        if (!body.documentId || !body.fileName) {
            return NextResponse.json(
                { success: false, error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Classify document using AI (Ollama if available, fallback to filename heuristics)
        const result = await simulateClassification(body.documentId, body.fileName, body.filePath);

        // Save classification result
        await appendJSON('classifications.json', result);

        const response: ClassificationResponse = {
            success: true,
            result,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error classifying document:', error);
        const response: ClassificationResponse = {
            success: false,
            error: 'Failed to classify document',
        };
        return NextResponse.json(response, { status: 500 });
    }
}
