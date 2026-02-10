/**
 * Classification Model
 * Represents AI classification results with confidence scoring
 */

import { DocumentType } from './Document';

export interface ClassificationResult {
    id: string; // Unique ID for the classification result
    documentId: string;
    documentType: DocumentType;
    confidence: number; // 0.0 to 1.0
    alternativeTypes?: Array<{
        type: DocumentType;
        confidence: number;
    }>;
    classifiedAt: string; // ISO timestamp
    processingTimeMs: number;
    metadata?: {
        modelVersion?: string;
        features?: string[];
        [key: string]: unknown;
    };
}

export interface ClassificationRequest {
    documentId: string;
    filePath: string;
    fileName: string;
}

export interface ClassificationResponse {
    success: boolean;
    result?: ClassificationResult;
    error?: string;
}
