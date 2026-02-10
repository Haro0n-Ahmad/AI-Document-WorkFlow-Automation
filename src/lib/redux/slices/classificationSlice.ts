/**
 * Classification Slice
 * Manages AI classification results and loading states
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import { ClassificationResult, ClassificationRequest, ClassificationResponse } from '../../models';

interface ClassificationState {
    results: Record<string, ClassificationResult>; // documentId -> result
    loading: Record<string, boolean>; // documentId -> loading state
    error: string | null;
}

const initialState: ClassificationState = {
    results: {},
    loading: {},
    error: null,
};

// Async Thunk
export const classifyDocument = createAsyncThunk(
    'classification/classify',
    async (request: ClassificationRequest, { rejectWithValue }) => {
        try {
            const response = await fetch('/api/classify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(request),
            });

            if (!response.ok) {
                throw new Error('Classification failed');
            }

            const data: ClassificationResponse = await response.json();

            if (!data.success || !data.result) {
                throw new Error(data.error || 'Classification failed');
            }

            return data.result;
        } catch (error) {
            return rejectWithValue((error as Error).message);
        }
    }
);

const classificationSlice = createSlice({
    name: 'classification',
    initialState,
    reducers: {
        clearClassificationError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(classifyDocument.pending, (state, action) => {
                state.loading[action.meta.arg.documentId] = true;
                state.error = null;
            })
            .addCase(classifyDocument.fulfilled, (state, action) => {
                state.loading[action.payload.documentId] = false;
                state.results[action.payload.documentId] = action.payload;
            })
            .addCase(classifyDocument.rejected, (state, action) => {
                state.loading[action.meta.arg.documentId] = false;
                state.error = action.payload as string;
            });
    },
});

// Selectors
export const selectClassificationResult = (documentId: string) => (state: RootState) =>
    (state.classification as ClassificationState).results[documentId];
export const selectClassificationLoading = (documentId: string) => (state: RootState) =>
    (state.classification as ClassificationState).loading[documentId] || false;
export const selectClassificationError = (state: RootState) => (state.classification as ClassificationState).error;

// Actions
export const { clearClassificationError } = classificationSlice.actions;

export default classificationSlice.reducer;
