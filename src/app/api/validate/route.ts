/**
 * Validation API Route
 * POST /api/validate - Validate extracted data with business rules
 */

import { NextRequest, NextResponse } from 'next/server';
import {
    ValidationRequest,
    ValidationResponse,
    ValidationResult,
    ValidationIssue,
    ValidationSeverity,
    ExtractionResult,
} from '@/lib/models';
import { findByIdJSON, appendJSON } from '@/lib/services/storageService';

/**
 * Validate extraction result against business rules
 */
function validateExtractionResult(
    extraction: ExtractionResult,
    confidenceThreshold: number
): ValidationResult {
    const issues: ValidationIssue[] = [];
    let requiresHumanReview = false;

    // Check overall confidence
    if (extraction.overallConfidence < confidenceThreshold) {
        requiresHumanReview = true;
    }

    // Check for low-confidence fields
    if (extraction.lowConfidenceFields.length > 0) {
        requiresHumanReview = true;
        extraction.lowConfidenceFields.forEach((field) => {
            issues.push({
                field,
                severity: ValidationSeverity.WARNING,
                message: `Low confidence in extracted value`,
                rule: 'confidence_threshold',
            });
        });
    }

    // Business rule validations based on document type
    const fields = extraction.fields as any;

    // Validate amounts are positive
    if ('totalAmount' in fields && fields.totalAmount.value <= 0) {
        issues.push({
            field: 'totalAmount',
            severity: ValidationSeverity.ERROR,
            message: 'Total amount must be greater than zero',
            rule: 'positive_amount',
            currentValue: fields.totalAmount.value,
        });
        requiresHumanReview = true;
    }

    // Validate dates are not in the future (for invoice/receipt dates)
    const dateFields = ['invoiceDate', 'receiptDate', 'contractDate'];
    dateFields.forEach((dateField) => {
        if (dateField in fields) {
            const dateValue = new Date(fields[dateField].value);
            const now = new Date();
            if (dateValue > now) {
                issues.push({
                    field: dateField,
                    severity: ValidationSeverity.WARNING,
                    message: 'Date is in the future',
                    rule: 'date_validation',
                    currentValue: fields[dateField].value,
                });
            }
        }
    });

    // Validate required fields are present
    const requiredFields: Record<string, string[]> = {
        INVOICE: ['invoiceNumber', 'invoiceDate', 'totalAmount', 'vendorName'],
        CONTRACT: ['contractNumber', 'contractDate', 'partyA', 'partyB'],
        RECEIPT: ['receiptNumber', 'receiptDate', 'totalAmount', 'merchantName'],
    };

    const required = requiredFields[extraction.documentType] || [];
    required.forEach((field) => {
        if (!(field in fields) || !fields[field].value) {
            issues.push({
                field,
                severity: ValidationSeverity.ERROR,
                message: `Required field is missing or empty`,
                rule: 'required_field',
            });
            requiresHumanReview = true;
        }
    });

    return {
        id: `val-${extraction.documentId}`, // Use documentId as base for validation ID
        documentId: extraction.documentId,
        isValid: issues.filter((i) => i.severity === ValidationSeverity.ERROR).length === 0,
        requiresHumanReview,
        confidenceThreshold,
        issues,
        validatedAt: new Date().toISOString(),
        metadata: {
            rulesApplied: [
                'confidence_threshold',
                'positive_amount',
                'date_validation',
                'required_field',
            ],
        },
    };
}

export async function POST(request: NextRequest) {
    try {
        const body: ValidationRequest = await request.json();

        // Validate request
        if (!body.documentId || !body.extractionResultId) {
            return NextResponse.json(
                { success: false, error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Fetch extraction result
        const extraction = await findByIdJSON<ExtractionResult>(
            'extractions.json',
            body.extractionResultId
        );

        if (!extraction) {
            return NextResponse.json(
                { success: false, error: 'Extraction result not found' },
                { status: 404 }
            );
        }

        // Validate with business rules
        const confidenceThreshold = body.confidenceThreshold || 0.85;
        const result = validateExtractionResult(extraction, confidenceThreshold);

        // Save validation result
        await appendJSON('validations.json', result);

        const response: ValidationResponse = {
            success: true,
            result,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error validating document:', error);
        const response: ValidationResponse = {
            success: false,
            error: 'Failed to validate document',
        };
        return NextResponse.json(response, { status: 500 });
    }
}
