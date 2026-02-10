/**
 * Workflow Middleware
 * Orchestrates document workflow state transitions automatically
 * 
 * This middleware listens to state changes and triggers the next workflow step:
 * UPLOADED → classify → CLASSIFIED → extract → EXTRACTED → validate → 
 * NEEDS_REVIEW or APPROVED → COMPLETED
 */

import { Middleware } from '@reduxjs/toolkit';
import { DocumentStatus } from '../../models';
import { uploadDocument, updateDocumentStatus } from '../slices/documentsSlice';
import { classifyDocument } from '../slices/classificationSlice';
import { extractDocumentData } from '../slices/extractionSlice';
import { validateDocument } from '../slices/validationSlice';
import {
    addToProcessingQueue,
    removeFromProcessingQueue,
    addToReviewQueue,
} from '../slices/workflowSlice';

export const workflowMiddleware: Middleware = (store) => (next) => (action) => {
    const result = next(action);
    const state = store.getState();

    // Handle document upload completion → trigger classification
    if (uploadDocument.fulfilled.match(action)) {
        const document = action.payload;

        // Add to processing queue
        store.dispatch(addToProcessingQueue(document.id));

        // Update status to CLASSIFYING
        store.dispatch(
            updateDocumentStatus({
                id: document.id,
                status: DocumentStatus.CLASSIFYING,
            }) as any
        );

        // Trigger classification
        store.dispatch(
            classifyDocument({
                documentId: document.id,
                filePath: document.filePath,
                fileName: document.fileName,
            }) as any
        );
    }

    // Handle classification completion → trigger extraction
    if (classifyDocument.fulfilled.match(action)) {
        const classificationResult = action.payload;
        const documentId = classificationResult.documentId;

        // Update document status to CLASSIFIED
        store.dispatch(
            updateDocumentStatus({
                id: documentId,
                status: DocumentStatus.CLASSIFIED,
                documentType: classificationResult.documentType,
            }) as any
        );

        // Update status to EXTRACTING
        store.dispatch(
            updateDocumentStatus({
                id: documentId,
                status: DocumentStatus.EXTRACTING,
            }) as any
        );

        // Trigger extraction
        const document = state.documents.entities[documentId];
        if (document) {
            store.dispatch(
                extractDocumentData({
                    documentId,
                    documentType: classificationResult.documentType,
                    filePath: document.filePath,
                }) as any
            );
        }
    }

    // Handle extraction completion → trigger validation
    if (extractDocumentData.fulfilled.match(action)) {
        const extractionResult = action.payload;
        const documentId = extractionResult.documentId;

        // Update document status to EXTRACTED
        store.dispatch(
            updateDocumentStatus({
                id: documentId,
                status: DocumentStatus.EXTRACTED,
            }) as any
        );

        // Update status to VALIDATING
        store.dispatch(
            updateDocumentStatus({
                id: documentId,
                status: DocumentStatus.VALIDATING,
            }) as any
        );

        // Trigger validation
        store.dispatch(
            validateDocument({
                documentId,
                extractionResultId: extractionResult.id, // Use the actual extraction result ID
                confidenceThreshold: state.settings.confidenceThreshold,
            }) as any
        );
    }

    // Handle validation completion → route to review or approval
    if (validateDocument.fulfilled.match(action)) {
        const validationResult = action.payload;
        const documentId = validationResult.documentId;

        // Remove from processing queue
        store.dispatch(removeFromProcessingQueue(documentId));

        if (validationResult.requiresHumanReview) {
            // Route to human review
            store.dispatch(
                updateDocumentStatus({
                    id: documentId,
                    status: DocumentStatus.NEEDS_REVIEW,
                }) as any
            );
            store.dispatch(addToReviewQueue(documentId));
        } else if (state.settings.autoApproveEnabled) {
            // Auto-approve if enabled
            store.dispatch(
                updateDocumentStatus({
                    id: documentId,
                    status: DocumentStatus.APPROVED,
                }) as any
            );

            // Mark as completed
            setTimeout(() => {
                store.dispatch(
                    updateDocumentStatus({
                        id: documentId,
                        status: DocumentStatus.COMPLETED,
                    }) as any
                );
            }, 100);
        } else {
            // Manual approval required even for high-confidence documents
            store.dispatch(
                updateDocumentStatus({
                    id: documentId,
                    status: DocumentStatus.NEEDS_REVIEW,
                }) as any
            );
            store.dispatch(addToReviewQueue(documentId));
        }
    }

    return result;
};
