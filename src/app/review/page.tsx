/**
 * Review Queue Page
 * Shows documents that need human review
 */

'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { fetchDocuments, selectAllDocuments } from '@/lib/redux/slices/documentsSlice';
import { selectReviewQueue } from '@/lib/redux/slices/workflowSlice';
import { DocumentStatus } from '@/lib/models';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DocumentCard } from '@/components/documents/DocumentCard';

export default function ReviewPage() {
    const dispatch = useAppDispatch();
    const allDocuments = useAppSelector(selectAllDocuments);
    const reviewQueueIds = useAppSelector(selectReviewQueue);

    useEffect(() => {
        dispatch(fetchDocuments());
    }, [dispatch]);

    // Get documents that need review
    const reviewDocuments = allDocuments.filter(
        (doc) =>
            doc.status === DocumentStatus.NEEDS_REVIEW ||
            reviewQueueIds.includes(doc.id)
    );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Review Queue</h1>
                            <p className="text-gray-600 mt-1">
                                Documents requiring human review and approval
                            </p>
                        </div>
                        <Link href="/">
                            <Button variant="outline">← Back to Dashboard</Button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {reviewDocuments.length === 0 ? (
                    <Card className="p-12">
                        <div className="flex flex-col items-center justify-center text-center">
                            <div className="text-6xl mb-4">✅</div>
                            <CardTitle className="mb-2">All caught up!</CardTitle>
                            <CardDescription>
                                No documents currently need review. Great work!
                            </CardDescription>
                        </div>
                    </Card>
                ) : (
                    <>
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold">
                                {reviewDocuments.length} document{reviewDocuments.length !== 1 ? 's' : ''} awaiting review
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {reviewDocuments.map((document) => (
                                <DocumentCard key={document.id} document={document} />
                            ))}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
