/**
 * Document Model
 * Represents a document in the workflow system with its lifecycle state
 */

export enum DocumentStatus {
    UPLOADED = 'UPLOADED',
    CLASSIFYING = 'CLASSIFYING',
    CLASSIFIED = 'CLASSIFIED',
    EXTRACTING = 'EXTRACTING',
    EXTRACTED = 'EXTRACTED',
    VALIDATING = 'VALIDATING',
    NEEDS_REVIEW = 'NEEDS_REVIEW',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
    COMPLETED = 'COMPLETED',
}

export enum DocumentType {
    INVOICE = 'INVOICE',
    CONTRACT = 'CONTRACT',
    RECEIPT = 'RECEIPT',
    RESUME = 'RESUME',
    REPORT = 'REPORT',
    UNKNOWN = 'UNKNOWN',
}

export interface Document {
    id: string;
    fileName: string;
    fileSize: number;
    fileType: string; // MIME type
    filePath: string; // Path to stored file
    status: DocumentStatus;
    documentType: DocumentType;
    uploadedAt: string; // ISO timestamp
    updatedAt: string; // ISO timestamp
    uploadedBy?: string; // User ID
    reviewedBy?: string; // User ID
    metadata?: Record<string, unknown>;
}

export interface DocumentUploadRequest {
    fileName: string;
    fileSize: number;
    fileType: string;
    fileData: string; // Base64 encoded file data
}

export interface DocumentUpdateRequest {
    status?: DocumentStatus;
    documentType?: DocumentType;
    reviewedBy?: string;
    metadata?: Record<string, unknown>;
}
