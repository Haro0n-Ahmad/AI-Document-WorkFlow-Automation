/**
 * Confidence Indicator Component
 * Displays confidence score with visual indicator
 */

interface ConfidenceIndicatorProps {
    confidence: number; // 0.0 to 1.0
    threshold?: number; // Default: 0.85
    showPercentage?: boolean;
}

export function ConfidenceIndicator({
    confidence,
    threshold = 0.85,
    showPercentage = true,
}: ConfidenceIndicatorProps) {
    const percentage = Math.round(confidence * 100);
    const isLow = confidence < threshold;

    // Determine color based on confidence level
    let colorClass = 'bg-green-500';
    if (confidence < 0.5) {
        colorClass = 'bg-red-500';
    } else if (confidence < threshold) {
        colorClass = 'bg-yellow-500';
    }

    return (
        <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                    className={`h-full ${colorClass} transition-all duration-300`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
            {showPercentage && (
                <span
                    className={`text-sm font-medium ${isLow ? 'text-yellow-600' : 'text-gray-700'
                        }`}
                >
                    {percentage}%
                </span>
            )}
        </div>
    );
}
