/**
 * Documents Slice
 * Manages document entities with normalized state pattern
 */

import { createSlice, createAsyncThunk, createEntityAdapter, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import { Document, DocumentStatus, DocumentUploadRequest, DocumentUpdateRequest } from '../../models';

// Entity adapter for normalized state
const documentsAdapter = createEntityAdapter<Document>({
    sortComparer: (a, b) => b.uploadedAt.localeCompare(a.uploadedAt),
});

interface DocumentsState {
    loading: boolean;
    error: string | null;
    uploadProgress: Record<string, number>; // documentId -> progress percentage
}

const initialState = documentsAdapter.getInitialState<DocumentsState>({
    loading: false,
    error: null,
    uploadProgress: {},
});

// Async Thunks
export const uploadDocument = createAsyncThunk(
    'documents/upload',
    async (request: DocumentUploadRequest, { rejectWithValue }) => {
        try {
            const response = await fetch('/api/documents', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(request),
            });

            if (!response.ok) {
                throw new Error('Upload failed');
            }

            const document: Document = await response.json();
            return document;
        } catch (error) {
            return rejectWithValue((error as Error).message);
        }
    }
);

export const fetchDocuments = createAsyncThunk(
    'documents/fetchAll',
    async (_, { rejectWithValue }) => {
        try {
            const response = await fetch('/api/documents');

            if (!response.ok) {
                throw new Error('Failed to fetch documents');
            }

            const documents: Document[] = await response.json();
            return documents;
        } catch (error) {
            return rejectWithValue((error as Error).message);
        }
    }
);

export const updateDocumentStatus = createAsyncThunk(
    'documents/updateStatus',
    async ({ id, ...updates }: { id: string } & DocumentUpdateRequest, { rejectWithValue }) => {
        try {
            const response = await fetch(`/api/documents/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });

            if (!response.ok) {
                throw new Error('Failed to update document');
            }

            const document: Document = await response.json();
            return document;
        } catch (error) {
            return rejectWithValue((error as Error).message);
        }
    }
);

// Slice
const documentsSlice = createSlice({
    name: 'documents',
    initialState,
    reducers: {
        documentUpdated: documentsAdapter.updateOne,
        documentRemoved: documentsAdapter.removeOne,
        uploadProgressUpdated: (state, action: PayloadAction<{ id: string; progress: number }>) => {
            state.uploadProgress[action.payload.id] = action.payload.progress;
        },
    },
    extraReducers: (builder) => {
        builder
            // Upload Document
            .addCase(uploadDocument.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(uploadDocument.fulfilled, (state, action) => {
                state.loading = false;
                documentsAdapter.addOne(state, action.payload);
                delete state.uploadProgress[action.payload.id];
            })
            .addCase(uploadDocument.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Fetch Documents
            .addCase(fetchDocuments.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchDocuments.fulfilled, (state, action) => {
                state.loading = false;
                documentsAdapter.setAll(state, action.payload);
            })
            .addCase(fetchDocuments.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Update Document Status
            .addCase(updateDocumentStatus.fulfilled, (state, action) => {
                documentsAdapter.updateOne(state, {
                    id: action.payload.id,
                    changes: action.payload,
                });
            });
    },
});

// Selectors
export const {
    selectAll: selectAllDocuments,
    selectById: selectDocumentById,
    selectIds: selectDocumentIds,
} = documentsAdapter.getSelectors((state: RootState) => (state.documents as any));

export const selectDocumentsByStatus = (status: DocumentStatus) => (state: RootState) =>
    selectAllDocuments(state).filter((doc) => doc.status === status);

type DocumentsSliceState = ReturnType<typeof documentsSlice.reducer>;
export const selectUploadProgress = (state: RootState) => (state.documents as DocumentsSliceState).uploadProgress;
export const selectDocumentsLoading = (state: RootState) => (state.documents as DocumentsSliceState).loading;
export const selectDocumentsError = (state: RootState) => (state.documents as DocumentsSliceState).error;

// Actions
export const { documentUpdated, documentRemoved, uploadProgressUpdated } = documentsSlice.actions;

export default documentsSlice.reducer;
