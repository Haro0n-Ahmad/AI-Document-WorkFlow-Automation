/**
 * Validation Slice
 * Manages validation results and issues
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import { ValidationResult, ValidationRequest, ValidationResponse } from '../../models';

interface ValidationState {
    results: Record<string, ValidationResult>; // documentId -> result
    loading: Record<string, boolean>; // documentId -> loading state
    error: string | null;
}

const initialState: ValidationState = {
    results: {},
    loading: {},
    error: null,
};

// Async Thunk
export const validateDocument = createAsyncThunk(
    'validation/validate',
    async (request: ValidationRequest, { rejectWithValue }) => {
        try {
            const response = await fetch('/api/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(request),
            });

            if (!response.ok) {
                throw new Error('Validation failed');
            }

            const data: ValidationResponse = await response.json();

            if (!data.success || !data.result) {
                throw new Error(data.error || 'Validation failed');
            }

            return data.result;
        } catch (error) {
            return rejectWithValue((error as Error).message);
        }
    }
);

export const fetchValidationResult = createAsyncThunk(
    'validation/fetchResult',
    async (documentId: string, { rejectWithValue }) => {
        try {
            const response = await fetch(`/api/validate/${documentId}`);

            if (!response.ok) {
                if (response.status === 404) return null;
                throw new Error('Failed to fetch validation result');
            }

            const data: ValidationResponse = await response.json();

            if (!data.success || !data.result) {
                return null;
            }

            return data.result;
        } catch (error) {
            return rejectWithValue((error as Error).message);
        }
    }
);

const validationSlice = createSlice({
    name: 'validation',
    initialState,
    reducers: {
        clearValidationError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(validateDocument.pending, (state, action) => {
                state.loading[action.meta.arg.documentId] = true;
                state.error = null;
            })
            .addCase(validateDocument.fulfilled, (state, action) => {
                state.loading[action.payload.documentId] = false;
                state.results[action.payload.documentId] = action.payload;
            })
            .addCase(validateDocument.rejected, (state, action) => {
                state.loading[action.meta.arg.documentId] = false;
                state.error = action.payload as string;
            })
            .addCase(fetchValidationResult.pending, (state, action) => {
                state.loading[action.meta.arg] = true;
                state.error = null;
            })
            .addCase(fetchValidationResult.fulfilled, (state, action) => {
                state.loading[action.meta.arg] = false;
                if (action.payload) {
                    state.results[action.payload.documentId] = action.payload;
                }
            })
            .addCase(fetchValidationResult.rejected, (state, action) => {
                state.loading[action.meta.arg] = false;
                state.error = action.payload as string;
            });
    },
});

// Selectors
export const selectValidationResult = (documentId: string) => (state: RootState) =>
    (state.validation as ValidationState).results[documentId];
export const selectValidationLoading = (documentId: string) => (state: RootState) =>
    (state.validation as ValidationState).loading[documentId] || false;
export const selectValidationError = (state: RootState) => (state.validation as ValidationState).error;

// Actions
export const { clearValidationError } = validationSlice.actions;

export default validationSlice.reducer;
