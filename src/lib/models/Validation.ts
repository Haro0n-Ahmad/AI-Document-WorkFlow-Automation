/**
 * Validation Model
 * Represents business rule validation and quality checks
 */

export enum ValidationSeverity {
    ERROR = 'ERROR',
    WARNING = 'WARNING',
    INFO = 'INFO',
}

export interface ValidationIssue {
    field: string;
    severity: ValidationSeverity;
    message: string;
    rule: string; // Rule identifier
    currentValue?: unknown;
    suggestedValue?: unknown;
}

export interface ValidationResult {
    id: string; // Unique ID for the validation result
    documentId: string;
    isValid: boolean;
    requiresHumanReview: boolean; // True if any field confidence < threshold or validation errors exist
    confidenceThreshold: number; // Threshold used for review routing
    issues: ValidationIssue[];
    validatedAt: string; // ISO timestamp
    metadata?: {
        rulesApplied?: string[];
        [key: string]: unknown;
    };
}

export interface ValidationRequest {
    documentId: string;
    extractionResultId: string;
    confidenceThreshold?: number; // Default: 0.85
}

export interface ValidationResponse {
    success: boolean;
    result?: ValidationResult;
    error?: string;
}

export interface ApprovalRequest {
    documentId: string;
    reviewedBy: string;
    approved: boolean;
    comments?: string;
    fieldCorrections?: Record<string, unknown>; // Field name -> corrected value
}

export interface ApprovalResponse {
    success: boolean;
    documentId: string;
    newStatus: string;
    error?: string;
}
