/**
 * Document Uploader Component
 * Handles file upload with drag-and-drop
 */

'use client';

import { useCallback, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { uploadDocument } from '@/lib/redux/slices/documentsSlice';
import { selectMaxFileSize, selectAllowedFileTypes } from '@/lib/redux/slices/settingsSlice';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function DocumentUploader() {
    const dispatch = useAppDispatch();
    const maxFileSize = useAppSelector(selectMaxFileSize);
    const allowedFileTypes = useAppSelector(selectAllowedFileTypes);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileUpload = useCallback(
        async (file: File) => {
            setError(null);

            // Validate file size
            if (file.size > maxFileSize) {
                setError(`File size exceeds ${Math.round(maxFileSize / 1024 / 1024)}MB limit`);
                return;
            }

            // Validate file type
            if (!allowedFileTypes.includes(file.type)) {
                setError('File type not supported. Please upload PDF, JPEG, or PNG files.');
                return;
            }

            // Convert file to base64
            const reader = new FileReader();
            reader.onload = async (e) => {
                const base64 = e.target?.result as string;
                const base64Data = base64.split(',')[1]; // Remove data:image/png;base64, prefix

                try {
                    await dispatch(
                        uploadDocument({
                            fileName: file.name,
                            fileSize: file.size,
                            fileType: file.type,
                            fileData: base64Data,
                        })
                    ).unwrap();
                } catch (err) {
                    setError('Failed to upload document. Please try again.');
                }
            };
            reader.readAsDataURL(file);
        },
        [dispatch, maxFileSize, allowedFileTypes]
    );

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(false);

            const files = Array.from(e.dataTransfer.files);
            if (files.length > 0) {
                handleFileUpload(files[0]);
            }
        },
        [handleFileUpload]
    );

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback(() => {
        setIsDragging(false);
    }, []);

    const handleFileSelect = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                handleFileUpload(files[0]);
            }
        },
        [handleFileUpload]
    );

    return (
        <Card
            className={`p-8 border-2 border-dashed transition-colors ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
        >
            <div className="flex flex-col items-center justify-center gap-4 text-center">
                <div className="text-4xl">📄</div>
                <div>
                    <h3 className="text-lg font-semibold mb-1">Upload Document</h3>
                    <p className="text-sm text-gray-600 mb-4">
                        Drag and drop a file here, or click to browse
                    </p>
                </div>
                <Input
                    type="file"
                    accept={allowedFileTypes.join(',')}
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                />
                <Button asChild>
                    <label htmlFor="file-upload" className="cursor-pointer">
                        Choose File
                    </label>
                </Button>
                <p className="text-xs text-gray-500">
                    Supported: PDF, JPEG, PNG (Max {Math.round(maxFileSize / 1024 / 1024)}MB)
                </p>
                {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
        </Card>
    );
}
