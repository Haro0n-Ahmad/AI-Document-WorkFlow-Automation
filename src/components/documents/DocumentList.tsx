/**
 * Document List Component
 * Displays a list of documents
 */

'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { fetchDocuments, selectAllDocuments, selectDocumentsLoading } from '@/lib/redux/slices/documentsSlice';
import { DocumentCard } from './DocumentCard';

export function DocumentList() {
    const dispatch = useAppDispatch();
    const documents = useAppSelector(selectAllDocuments);
    const loading = useAppSelector(selectDocumentsLoading);

    useEffect(() => {
        dispatch(fetchDocuments());
    }, [dispatch]);

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="text-gray-600">Loading documents...</div>
            </div>
        );
    }

    if (documents.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center">
                <div className="text-6xl mb-4">📂</div>
                <h3 className="text-lg font-semibold mb-2">No documents yet</h3>
                <p className="text-gray-600">Upload your first document to get started</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((document) => (
                <DocumentCard key={document.id} document={document} />
            ))}
        </div>
    );
}
