/**
 * Extraction Model
 * Represents AI data extraction results with field-level confidence
 */

import { DocumentType } from './Document';

export interface FieldConfidence {
    value: string | number | boolean | null;
    confidence: number; // 0.0 to 1.0
    needsReview: boolean; // True if confidence < threshold
}

export interface InvoiceFields {
    invoiceNumber: FieldConfidence;
    invoiceDate: FieldConfidence;
    dueDate: FieldConfidence;
    vendorName: FieldConfidence;
    vendorAddress: FieldConfidence;
    totalAmount: FieldConfidence;
    taxAmount: FieldConfidence;
    currency: FieldConfidence;
    lineItems?: Array<{
        description: FieldConfidence;
        quantity: FieldConfidence;
        unitPrice: FieldConfidence;
        amount: FieldConfidence;
    }>;
}

export interface ContractFields {
    contractNumber: FieldConfidence;
    contractDate: FieldConfidence;
    effectiveDate: FieldConfidence;
    expirationDate: FieldConfidence;
    partyA: FieldConfidence;
    partyB: FieldConfidence;
    contractValue: FieldConfidence;
    terms: FieldConfidence;
}

export interface ReceiptFields {
    receiptNumber: FieldConfidence;
    receiptDate: FieldConfidence;
    merchantName: FieldConfidence;
    merchantAddress: FieldConfidence;
    totalAmount: FieldConfidence;
    paymentMethod: FieldConfidence;
    items?: Array<{
        description: FieldConfidence;
        quantity: FieldConfidence;
        price: FieldConfidence;
    }>;
}

export interface ResumeFields {
    candidateInfo: {
        name: FieldConfidence;
        email: FieldConfidence;
        phone: FieldConfidence;
        address: FieldConfidence;
    };
    education: Array<{
        institution: FieldConfidence;
        degree: FieldConfidence;
        year: FieldConfidence;
    }>;
    workExperience: Array<{
        company: FieldConfidence;
        role: FieldConfidence;
        duration: FieldConfidence;
        description: FieldConfidence;
    }>;
    skills: Array<{
        name: FieldConfidence;
        proficiency: FieldConfidence;
    }>;
}

export interface ReportFields {
    title: FieldConfidence;
    author: FieldConfidence;
    date: FieldConfidence;
    summary: FieldConfidence;
    keyMetrics: Array<{
        metric: FieldConfidence;
        value: FieldConfidence;
    }>;
    findings: Array<{
        item: FieldConfidence;
        description: FieldConfidence;
    }>;
    recommendations: Array<{
        item: FieldConfidence;
        priority: FieldConfidence;
    }>;
}

export type ExtractedFields = InvoiceFields | ContractFields | ReceiptFields | ResumeFields | ReportFields;

export interface ExtractionResult {
    id: string; // Unique ID for the extraction result
    documentId: string;
    documentType: DocumentType;
    fields: ExtractedFields;
    overallConfidence: number; // Average confidence across all fields
    lowConfidenceFields: string[]; // Field names with confidence < threshold
    extractedAt: string; // ISO timestamp
    processingTimeMs: number;
    metadata?: {
        modelVersion?: string;
        ocrEngine?: string;
        [key: string]: unknown;
    };
}

export interface ExtractionRequest {
    documentId: string;
    documentType: DocumentType;
    filePath: string;
}

export interface ExtractionResponse {
    success: boolean;
    result?: ExtractionResult;
    error?: string;
}
