/**
 * Document Card Component
 * Displays a document summary card
 */

import Link from 'next/link';
import { Document, DocumentType } from '@/lib/models';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { StatusBadge } from '@/components/workflow/StatusBadge';

interface DocumentCardProps {
    document: Document;
}

const documentTypeIcons: Record<DocumentType, string> = {
    [DocumentType.INVOICE]: '🧾',
    [DocumentType.CONTRACT]: '📋',
    [DocumentType.RECEIPT]: '🧾',
    [DocumentType.RESUME]: '👨‍💼',
    [DocumentType.REPORT]: '📊',
    [DocumentType.UNKNOWN]: '📄',
};

export function DocumentCard({ document }: DocumentCardProps) {
    const icon = documentTypeIcons[document.documentType];
    const uploadDate = new Date(document.uploadedAt).toLocaleDateString();

    return (
        <Link href={`/documents/${document.id}`}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-2xl">{icon}</span>
                            <div>
                                <CardTitle className="text-lg">{document.fileName}</CardTitle>
                                <CardDescription>Uploaded {uploadDate}</CardDescription>
                            </div>
                        </div>
                        <StatusBadge status={document.status} />
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>Type: {document.documentType}</span>
                        <span>{(document.fileSize / 1024).toFixed(1)} KB</span>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}
