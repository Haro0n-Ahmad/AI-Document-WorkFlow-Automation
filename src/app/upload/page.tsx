/**
 * Upload Page
 * Document upload interface
 */

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { DocumentUploader } from '@/components/documents/DocumentUploader';
import { DocumentList } from '@/components/documents/DocumentList';

export default function UploadPage() {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Upload Documents</h1>
                            <p className="text-gray-600 mt-1">
                                Upload documents for AI-powered processing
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
                <div className="mb-8">
                    <DocumentUploader />
                </div>

                <div>
                    <h2 className="text-xl font-semibold mb-4">Recent Documents</h2>
                    <DocumentList />
                </div>
            </main>
        </div>
    );
}
