/**
 * Extraction Slice
 * Manages AI data extraction results and loading states
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import { ExtractionResult, ExtractionRequest, ExtractionResponse } from '../../models';

interface ExtractionState {
    results: Record<string, ExtractionResult>; // documentId -> result
    loading: Record<string, boolean>; // documentId -> loading state
    error: string | null;
}

const initialState: ExtractionState = {
    results: {},
    loading: {},
    error: null,
};

// Async Thunk
export const extractDocumentData = createAsyncThunk(
    'extraction/extract',
    async (request: ExtractionRequest, { rejectWithValue }) => {
        try {
            const response = await fetch('/api/extract', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(request),
            });

            if (!response.ok) {
                throw new Error('Extraction failed');
            }

            const data: ExtractionResponse = await response.json();

            if (!data.success || !data.result) {
                throw new Error(data.error || 'Extraction failed');
            }

            return data.result;
        } catch (error) {
            return rejectWithValue((error as Error).message);
        }
    }
);

export const fetchExtractionResult = createAsyncThunk(
    'extraction/fetchResult',
    async (documentId: string, { rejectWithValue }) => {
        try {
            const response = await fetch(`/api/extract/${documentId}`);

            if (!response.ok) {
                if (response.status === 404) return null;
                throw new Error('Failed to fetch extraction result');
            }

            const data: ExtractionResponse = await response.json();

            if (!data.success || !data.result) {
                return null;
            }

            return data.result;
        } catch (error) {
            return rejectWithValue((error as Error).message);
        }
    }
);

const extractionSlice = createSlice({
    name: 'extraction',
    initialState,
    reducers: {
        clearExtractionError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(extractDocumentData.pending, (state, action) => {
                state.loading[action.meta.arg.documentId] = true;
                state.error = null;
            })
            .addCase(extractDocumentData.fulfilled, (state, action) => {
                state.loading[action.payload.documentId] = false;
                state.results[action.payload.documentId] = action.payload;
            })
            .addCase(extractDocumentData.rejected, (state, action) => {
                state.loading[action.meta.arg.documentId] = false;
                state.error = action.payload as string;
            })
            .addCase(fetchExtractionResult.pending, (state, action) => {
                state.loading[action.meta.arg] = true;
                state.error = null;
            })
            .addCase(fetchExtractionResult.fulfilled, (state, action) => {
                state.loading[action.meta.arg] = false;
                if (action.payload) {
                    state.results[action.payload.documentId] = action.payload;
                }
            })
            .addCase(fetchExtractionResult.rejected, (state, action) => {
                state.loading[action.meta.arg] = false;
                state.error = action.payload as string;
            });
    },
});

// Selectors
export const selectExtractionResult = (documentId: string) => (state: RootState) =>
    (state.extraction as ExtractionState).results[documentId];
export const selectExtractionLoading = (documentId: string) => (state: RootState) =>
    (state.extraction as ExtractionState).loading[documentId] || false;
export const selectExtractionError = (state: RootState) => (state.extraction as ExtractionState).error;

// Actions
export const { clearExtractionError } = extractionSlice.actions;

export default extractionSlice.reducer;
