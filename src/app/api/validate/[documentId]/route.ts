/**
 * Validation Result by Document ID API Route
 * GET /api/validate/[documentId] - Fetch validation result for a document
 */

import { NextRequest, NextResponse } from 'next/server';
import { ValidationResult } from '@/lib/models';
import { readJSON } from '@/lib/services/storageService';

interface RouteParams {
    params: Promise<{
        documentId: string;
    }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { documentId } = await params;
        const validations = await readJSON<ValidationResult>('validations.json');

        // Find validation results for this document
        const documentValidations = validations.filter(v => v.documentId === documentId);

        // Sort by validatedAt descending to get latest
        documentValidations.sort((a, b) => new Date(b.validatedAt).getTime() - new Date(a.validatedAt).getTime());

        const result = documentValidations[0];

        if (!result) {
            return NextResponse.json(
                { success: false, error: 'Validation result not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, result });
    } catch (error) {
        console.error('Error fetching validation result:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch validation result' },
            { status: 500 }
        );
    }
}
