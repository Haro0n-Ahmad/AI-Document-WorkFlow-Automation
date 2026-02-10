/**
 * Status Badge Component
 * Displays document status with color coding
 */

import { Badge } from '@/components/ui/badge';
import { DocumentStatus } from '@/lib/models';

interface StatusBadgeProps {
    status: DocumentStatus;
}

const statusConfig: Record<
    DocumentStatus,
    { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }
> = {
    [DocumentStatus.UPLOADED]: { label: 'Uploaded', variant: 'secondary' },
    [DocumentStatus.CLASSIFYING]: { label: 'Classifying...', variant: 'default' },
    [DocumentStatus.CLASSIFIED]: { label: 'Classified', variant: 'default' },
    [DocumentStatus.EXTRACTING]: { label: 'Extracting...', variant: 'default' },
    [DocumentStatus.EXTRACTED]: { label: 'Extracted', variant: 'default' },
    [DocumentStatus.VALIDATING]: { label: 'Validating...', variant: 'default' },
    [DocumentStatus.NEEDS_REVIEW]: { label: 'Needs Review', variant: 'destructive' },
    [DocumentStatus.APPROVED]: { label: 'Approved', variant: 'default' },
    [DocumentStatus.REJECTED]: { label: 'Rejected', variant: 'destructive' },
    [DocumentStatus.COMPLETED]: { label: 'Completed', variant: 'outline' },
};

export function StatusBadge({ status }: StatusBadgeProps) {
    const config = statusConfig[status];

    return <Badge variant={config.variant}>{config.label}</Badge>;
}
