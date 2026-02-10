'use client';

import React, { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { selectDocumentById, fetchDocuments, updateDocumentStatus } from '@/lib/redux/slices/documentsSlice';
import { selectExtractionResult, fetchExtractionResult } from '@/lib/redux/slices/extractionSlice';
import { selectValidationResult, fetchValidationResult } from '@/lib/redux/slices/validationSlice';
import { DocumentStatus } from '@/lib/models';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { StatusBadge } from '@/components/workflow/StatusBadge';
import Link from 'next/link';
import { ArrowLeft, Check, X, AlertTriangle } from 'lucide-react';

export default function DocumentDetailPage() {
    const params = useParams();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const id = params.id as string;

    const document = useAppSelector((state) => selectDocumentById(state, id));
    const extractionResult = useAppSelector(selectExtractionResult(id));
    const validationResult = useAppSelector(selectValidationResult(id));

    useEffect(() => {
        if (!document) {
            dispatch(fetchDocuments());
        }
        if (id && !extractionResult) {
            dispatch(fetchExtractionResult(id) as any);
        }
        if (id && !validationResult) {
            dispatch(fetchValidationResult(id) as any);
        }
    }, [dispatch, document, id, extractionResult, validationResult]);

    if (!document) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-2">Loading...</h2>
                    <p className="text-gray-500">Fetching document details</p>
                </div>
            </div>
        );
    }

    const handleApprove = async () => {
        await dispatch(updateDocumentStatus({ id, status: DocumentStatus.APPROVED }));
        router.push('/');
    };

    const handleReject = async () => {
        await dispatch(updateDocumentStatus({ id, status: DocumentStatus.REJECTED }));
        router.push('/');
    };

    const renderValue = (key: string, field: any) => {
        const isLowConfidence = field.confidence < 0.75;

        return (
            <div key={key} className="flex items-center justify-between p-3 bg-white rounded-lg border mb-2">
                <div>
                    <span className="text-sm font-medium text-gray-500 block capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                    <span className="font-mono text-gray-900 break-all">
                        {field.value?.toString() || '-'}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    {isLowConfidence && (
                        <span className="flex items-center text-amber-600 text-xs font-medium px-2 py-1 bg-amber-50 rounded">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Verify
                        </span>
                    )}
                    <div className={`px-2 py-1 rounded text-xs font-medium ${field.confidence > 0.9 ? 'bg-green-100 text-green-700' :
                        field.confidence > 0.75 ? 'bg-blue-100 text-blue-700' :
                            'bg-amber-100 text-amber-700'
                        }`}>
                        {(field.confidence * 100).toFixed(0)}%
                    </div>
                </div>
            </div>
        );
    };

    const renderRecursive = (key: string, data: any, level = 0) => {
        if (!data) return null;

        // Leaf node (FieldConfidence)
        if (typeof data === 'object' && 'value' in data && 'confidence' in data) {
            return renderValue(key, data);
        }

        // Array
        if (Array.isArray(data)) {
            return (
                <div key={key} className="mt-6">
                    <h3 className={`font-medium text-gray-900 mb-2 capitalize ${level === 0 ? 'text-lg' : 'text-md'}`}>
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                    </h3>
                    <div className="space-y-3 pl-4 border-l-2 border-gray-100">
                        {data.map((item, idx) => (
                            <div key={idx} className="bg-gray-50 p-4 rounded-lg">
                                {Object.entries(item).map(([subKey, subData]) =>
                                    renderRecursive(subKey, subData, level + 1)
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        // Object (Section)
        if (typeof data === 'object') {
            return (
                <div key={key} className="mt-6">
                    <h3 className={`font-medium text-gray-900 mb-2 capitalize ${level === 0 ? 'text-lg' : 'text-md'}`}>
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                    </h3>
                    <div className={`${level === 0 ? 'space-y-1' : 'pl-4 border-l-2 border-gray-100'}`}>
                        {Object.entries(data).map(([subKey, subData]) =>
                            renderRecursive(subKey, subData, level + 1)
                        )}
                    </div>
                </div>
            );
        }

        return null;
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/">
                                <Button variant="ghost" size="icon">
                                    <ArrowLeft className="w-5 h-5" />
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">{document.fileName}</h1>
                                <div className="flex items-center gap-2 mt-1">
                                    <StatusBadge status={document.status} />
                                    <span className="text-sm text-gray-500">
                                        ID: {document.id}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button variant="destructive" onClick={handleReject}>
                                <X className="w-4 h-4 mr-2" />
                                Reject
                            </Button>
                            <Button className="bg-green-600 hover:bg-green-700" onClick={handleApprove}>
                                <Check className="w-4 h-4 mr-2" />
                                Approve
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left Column: Document Preview (Placeholder) */}
                    <div className="space-y-6">
                        <Card className="h-[calc(100vh-12rem)] flex flex-col">
                            <CardHeader>
                                <CardTitle>Document Preview</CardTitle>
                            </CardHeader>
                            <CardContent className="flex-1 bg-gray-100 m-4 rounded flex items-center justify-center overflow-hidden">
                                {document.fileType.startsWith('image/') ? (
                                    <img
                                        src={`/api/files/${document.id}`}
                                        alt="Document Preview"
                                        className="max-w-full max-h-full object-contain"
                                    />
                                ) : (
                                    <div className="text-center text-gray-400">
                                        <span className="text-4xl block mb-2">📄</span>
                                        Cannot preview file type: {document.fileType}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Review Interface */}
                    <div className="space-y-6">
                        {/* Validation Issues */}
                        {validationResult && validationResult.issues.length > 0 && (
                            <Card className="border-red-200 bg-red-50">
                                <CardHeader>
                                    <CardTitle className="text-red-800 flex items-center">
                                        <AlertTriangle className="w-5 h-5 mr-2" />
                                        Validation Issues
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-2">
                                        {validationResult.issues.map((issue, idx) => (
                                            <li key={idx} className="flex gap-2 text-red-700 text-sm">
                                                <span className="font-medium">•</span>
                                                <span>
                                                    <span className="font-semibold capitalize">{issue.field}:</span> {issue.message}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        )}

                        {/* Extracted Data */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Extracted Data</CardTitle>
                                <CardDescription>
                                    Review extracted information. Confidence scores indicate AI certainty.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {extractionResult ? (
                                    <div className="space-y-1">
                                        {Object.entries(extractionResult.fields).map(([key, field]) =>
                                            renderRecursive(key, field)
                                        )}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-gray-500">
                                        No extraction data available.
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}
