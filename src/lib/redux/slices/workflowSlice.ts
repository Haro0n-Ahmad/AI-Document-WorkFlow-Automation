/**
 * Workflow Slice 
 * Manages workflow queues and active document tracking
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../store';

interface WorkflowState {
    activeDocumentId: string | null;
    processingQueue: string[]; // Document IDs currently being processed  
    reviewQueue: string[]; // Document IDs awaiting human review
}

const initialState: WorkflowState = {
    activeDocumentId: null,
    processingQueue: [],
    reviewQueue: [],
};

const workflowSlice = createSlice({
    name: 'workflow',
    initialState,
    reducers: {
        setActiveDocument: (state, action: PayloadAction<string | null>) => {
            state.activeDocumentId = action.payload;
        },
        addToProcessingQueue: (state, action: PayloadAction<string>) => {
            if (!state.processingQueue.includes(action.payload)) {
                state.processingQueue.push(action.payload);
            }
        },
        removeFromProcessingQueue: (state, action: PayloadAction<string>) => {
            state.processingQueue = state.processingQueue.filter((id) => id !== action.payload);
        },
        addToReviewQueue: (state, action: PayloadAction<string>) => {
            if (!state.reviewQueue.includes(action.payload)) {
                state.reviewQueue.push(action.payload);
            }
        },
        removeFromReviewQueue: (state, action: PayloadAction<string>) => {
            state.reviewQueue = state.reviewQueue.filter((id) => id !== action.payload);
        },
        clearQueues: (state) => {
            state.processingQueue = [];
            state.reviewQueue = [];
        },
    },
});

// Selectors
export const selectActiveDocumentId = (state: RootState) => (state.workflow as WorkflowState).activeDocumentId;
export const selectProcessingQueue = (state: RootState) => (state.workflow as WorkflowState).processingQueue;
export const selectReviewQueue = (state: RootState) => (state.workflow as WorkflowState).reviewQueue;
export const selectIsDocumentInProcessing = (documentId: string) => (state: RootState) =>
    (state.workflow as WorkflowState).processingQueue.includes(documentId);

// Actions 
export const {
    setActiveDocument,
    addToProcessingQueue,
    removeFromProcessingQueue,
    addToReviewQueue,
    removeFromReviewQueue,
    clearQueues,
} = workflowSlice.actions;

export default workflowSlice.reducer;
