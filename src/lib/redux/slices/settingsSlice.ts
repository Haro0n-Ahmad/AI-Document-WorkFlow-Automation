/**
 * Settings Slice
 * Manages application settings and configuration
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import { DocumentType } from '../../models';

interface SettingsState {
    confidenceThreshold: number; // 0.0 to 1.0
    autoApproveEnabled: boolean;
    supportedDocumentTypes: DocumentType[];
    maxFileSize: number; // in bytes
    allowedFileTypes: string[]; // MIME types
}

const initialState: SettingsState = {
    confidenceThreshold: 0.85,
    autoApproveEnabled: false,
    supportedDocumentTypes: [
        DocumentType.INVOICE,
        DocumentType.CONTRACT,
        DocumentType.RECEIPT,
    ],
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedFileTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'],
};

const settingsSlice = createSlice({
    name: 'settings',
    initialState,
    reducers: {
        setConfidenceThreshold: (state, action: PayloadAction<number>) => {
            state.confidenceThreshold = Math.max(0, Math.min(1, action.payload));
        },
        setAutoApproveEnabled: (state, action: PayloadAction<boolean>) => {
            state.autoApproveEnabled = action.payload;
        },
        updateSettings: (state, action: PayloadAction<Partial<SettingsState>>) => {
            return { ...state, ...action.payload };

        },
    },
});

// Selectors
export const selectConfidenceThreshold = (state: RootState) => (state.settings as SettingsState).confidenceThreshold;
export const selectAutoApproveEnabled = (state: RootState) => (state.settings as SettingsState).autoApproveEnabled;
export const selectSupportedDocumentTypes = (state: RootState) => (state.settings as SettingsState).supportedDocumentTypes;
export const selectMaxFileSize = (state: RootState) => (state.settings as SettingsState).maxFileSize;
export const selectAllowedFileTypes = (state: RootState) => (state.settings as SettingsState).allowedFileTypes;

// Actions Which would be performed by the user.
export const { setConfidenceThreshold, setAutoApproveEnabled, updateSettings } = settingsSlice.actions;

export default settingsSlice.reducer;
