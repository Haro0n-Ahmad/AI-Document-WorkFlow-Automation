/**
 * Redux Store Configuration
 * Configures the Redux store with all slices and middleware
 */

import { configureStore } from '@reduxjs/toolkit';
import documentsReducer from './slices/documentsSlice';
import workflowReducer from './slices/workflowSlice';
import classificationReducer from './slices/classificationSlice';
import extractionReducer from './slices/extractionSlice';
import validationReducer from './slices/validationSlice';
import settingsReducer from './slices/settingsSlice';
import { workflowMiddleware } from './middleware/workflowMiddleware';

export const store = configureStore({
    reducer: {
        documents: documentsReducer,
        workflow: workflowReducer,
        classification: classificationReducer,
        extraction: extractionReducer,
        validation: validationReducer,
        settings: settingsReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(workflowMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
