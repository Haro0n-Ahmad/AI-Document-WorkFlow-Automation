'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { fetchDocuments, selectAllDocuments, selectDocumentsLoading } from '@/lib/redux/slices/documentsSlice';
import { DocumentCard } from '@/components/documents/DocumentCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function DocumentsPage() {
    const dispatch = useAppDispatch();
    const documents = useAppSelector(selectAllDocuments);
    const loading = useAppSelector(selectDocumentsLoading);

    useEffect(() => {
        dispatch(fetchDocuments());
    }, [dispatch]);

    return (
        <div className="container mx-auto p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">All Documents</h1>
                    <p className="text-muted-foreground mt-1">
                        View and manage all uploaded documents
                    </p>
                </div>
                <Link href="/upload">
                    <Button>📤 Upload New Document</Button>
                </Link>
            </div>

            {/* Documents Grid */}
            {loading ? (
                <Card>
                    <CardContent className="p-12 text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                        <p className="mt-4 text-muted-foreground">Loading documents...</p>
                    </CardContent>
                </Card>
            ) : documents.length === 0 ? (
                <Card>
                    <CardContent className="p-12 text-center">
                        <div className="text-6xl mb-4">📄</div>
                        <h3 className="text-xl font-semibold mb-2">No Documents Yet</h3>
                        <p className="text-muted-foreground mb-6">
                            Upload your first document to get started
                        </p>
                        <Link href="/upload">
                            <Button>📤 Upload Document</Button>
                        </Link>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {documents.map((document) => (
                        <DocumentCard key={document.id} document={document} />
                    ))}
                </div>
            )}

            {/* Stats Card */}
            {documents.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Document Statistics</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-primary">{documents.length}</div>
                                <div className="text-sm text-muted-foreground">Total Documents</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-green-600">
                                    {documents.filter(d => d.status === 'COMPLETED').length}
                                </div>
                                <div className="text-sm text-muted-foreground">Completed</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-yellow-600">
                                    {documents.filter(d => d.status === 'NEEDS_REVIEW').length}
                                </div>
                                <div className="text-sm text-muted-foreground">Needs Review</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-blue-600">
                                    {documents.filter(d => ['UPLOADED', 'CLASSIFYING', 'EXTRACTING', 'VALIDATING'].includes(d.status)).length}
                                </div>
                                <div className="text-sm text-muted-foreground">Processing</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
