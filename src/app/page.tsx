'use client';

import Link from 'next/link';
import { useAppSelector } from '@/lib/redux/hooks';
import { selectAllDocuments, selectDocumentsByStatus } from '@/lib/redux/slices/documentsSlice';
import { selectReviewQueue } from '@/lib/redux/slices/workflowSlice';
import { DocumentStatus } from '@/lib/models';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/providers/auth-context';

export default function DashboardPage() {
  const { user, signOut } = useAuth();
  const allDocuments = useAppSelector(selectAllDocuments);
  const reviewQueue = useAppSelector(selectReviewQueue);
  const processingDocs = useAppSelector(selectDocumentsByStatus(DocumentStatus.CLASSIFYING));
  const completedDocs = useAppSelector(selectDocumentsByStatus(DocumentStatus.COMPLETED));

  const stats = [
    {
      title: 'Total Documents',
      value: allDocuments.length,
      description: 'All uploaded documents',
      icon: '📄',
    },
    {
      title: 'In Processing',
      value: processingDocs.length,
      description: 'Currently being analyzed',
      icon: '⚙️',
    },
    {
      title: 'Needs Review',
      value: reviewQueue.length,
      description: 'Awaiting human approval',
      icon: '👁️',
      link: '/review',
    },
    {
      title: 'Completed',
      value: completedDocs.length,
      description: 'Successfully processed',
      icon: '✅',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                AI Document Workflow Automation
              </h1>
              <p className="text-gray-600 mt-1">
                {user ? `Welcome back, ${user.name}! 👋` : 'Enterprise document processing powered by AI'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/upload">
                <Button size="lg">Upload Document</Button>
              </Link>
              {user && (
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => signOut()}
                  className="text-red-600 hover:text-red-700 hover:border-red-300"
                >
                  Logout
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <Card key={stat.title} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </CardTitle>
                  <span className="text-2xl">{stat.icon}</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                <CardDescription>{stat.description}</CardDescription>
                {stat.link && stat.value > 0 && (
                  <Link href={stat.link}>
                    <Button variant="outline" size="sm" className="mt-3">
                      View Queue
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common workflow tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Link href="/upload">
                <Button>📤 Upload New Document</Button>
              </Link>
              <Link href="/review">
                <Button variant="outline">👁️ Review Queue</Button>
              </Link>
              <Link href="/documents">
                <Button variant="outline">📂 All Documents</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Workflow Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Document Workflow Pipeline</CardTitle>
            <CardDescription>
              Automated AI-powered processing with human oversight
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-4">
              {[
                'Upload',
                '→',
                'Classify',
                '→',
                'Extract',
                '→',
                'Validate',
                '→',
                'Review',
                '→',
                'Complete',
              ].map((step, index) => (
                <div
                  key={index}
                  className={`${step === '→'
                    ? 'text-gray-400 font-bold'
                    : 'px-4 py-2 bg-blue-50 text-blue-700 rounded-lg font-medium'
                    }`}
                >
                  {step}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
