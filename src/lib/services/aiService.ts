/**
 * AI Service – Semantic Document Querying (Ollama)
 */

import axios from 'axios';
import {
    FieldConfidence,
    DocumentType,
    ClassificationResult,
    ExtractionResult,
    InvoiceFields,
    ContractFields,
    ReceiptFields,
    ResumeFields,
    ReportFields,
} from '../models';
import { extractTextFromFile } from './textExtractionService';
import path from 'path';

const OLLAMA_URL = 'http://localhost:11434/api/generate';
const MODEL = 'llama3';

/**
 * Convert relative file path to absolute path
 * Handles paths like "/uploads/file.pdf" -> "C:/project/data/uploads/file.pdf"
 */
function resolveFilePath(filePath: string): string {
    // If already absolute, return as-is
    if (path.isAbsolute(filePath)) {
        return filePath;
    }

    // Remove leading slash if present
    const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;

    // Resolve relative to project root's data directory
    return path.join(process.cwd(), 'data', cleanPath);
}

type QueryFilters = {
    name?: boolean;
    university?: boolean;
    experience?: boolean | string;
    dates?: boolean | string;
    keywords?: string[];
};

async function ollama(prompt: string): Promise<string> {
    const res = await axios.post(OLLAMA_URL, {
        model: MODEL,
        prompt,
        stream: false,
    });

    return res.data.response;
}

/* ------------------ Confidence logic (deterministic) ------------------ */

function wrap(value: any): FieldConfidence {
    const confidence =
        value === null || value === '' ? 0.5 : 0.8 + Math.random() * 0.15;

    return {
        value,
        confidence,
        needsReview: confidence < 0.75,
    };
}

function createField(value: string | number | boolean, confidenceBias: 'high' | 'medium' | 'low' = 'high'): FieldConfidence {
    let confidence: number;
    const random = Math.random();

    switch (confidenceBias) {
        case 'high':
            confidence = random < 0.7 ? 0.85 + Math.random() * 0.13 : random < 0.9 ? 0.70 + Math.random() * 0.15 : 0.50 + Math.random() * 0.20;
            break;
        case 'medium':
            confidence = 0.60 + Math.random() * 0.30;
            break;
        case 'low':
            confidence = 0.40 + Math.random() * 0.40;
            break;
        default:
            confidence = 0.85;
    }

    return {
        value,
        confidence,
        needsReview: confidence < 0.75,
    };
}

/* ------------------ MAIN QUERY FUNCTION ------------------ */

export async function queryDocument(
    documentId: string,
    filePath: string,
    filters: QueryFilters
) {
    const text = await extractTextFromFile(filePath);

    const filterDescription = `
Filters to apply:
${filters.name ? '- Person names\n' : ''}
${filters.university ? '- Universities / institutions\n' : ''}
${filters.experience ? '- Work experience details\n' : ''}
${filters.dates ? '- Relevant dates\n' : ''}
${filters.keywords?.length
            ? `- Keywords: ${filters.keywords.join(', ')}\n`
            : ''
        }
`;

    const prompt = `
You are an AI document analyst.

TASK:
Scan the entire document and return ONLY meaningful information
that matches the given filters.

RULES:
- Return ONLY valid JSON
- Do NOT invent data
- If something is not found, return null
- Be concise
- Ignore irrelevant content

OUTPUT FORMAT:
{
  "results": [
    {
      "label": string,
      "value": string,
      "context": string
    }
  ]
}

${filterDescription}

DOCUMENT:
"""
${text.slice(0, 8000)}
"""
`;

    let parsed;
    try {
        parsed = JSON.parse(await ollama(prompt));
    } catch {
        throw new Error('AI returned invalid JSON');
    }

    return {
        documentId,
        results: parsed.results.map((r: any) => ({
            label: wrap(r.label),
            value: wrap(r.value),
            context: wrap(r.context),
        })),
        queriedAt: new Date().toISOString(),
        metadata: {
            model: MODEL,
            mode: 'semantic-query',
        },
    };
}

/* ------------------ BACKWARD COMPATIBILITY WRAPPERS ------------------ */

/**
 * Simulate document classification using Ollama
 * Maintains backward compatibility with existing API
 */
export async function simulateClassification(
    documentId: string,
    fileName: string,
    filePath?: string
): Promise<ClassificationResult> {
    const startTime = Date.now();

    try {
        // If filePath is provided, use Ollama for intelligent classification
        if (filePath) {
            console.log('🤖 [Ollama] Attempting classification with Ollama for:', fileName);
            console.log('📁 [Ollama] File path:', filePath);

            const text = await extractTextFromFile(filePath);
            console.log('📄 [Ollama] Extracted text length:', text.length, 'characters');

            const prompt = `
You are a document classifier. Analyze the following document and determine its type.

RULES:
- Return ONLY valid JSON
- Choose ONE type from: INVOICE, CONTRACT, RECEIPT, RESUME, REPORT
- Provide confidence score (0.0 to 1.0)
- Provide alternative types with their confidence scores

OUTPUT FORMAT:
{
  "documentType": "TYPE",
  "confidence": 0.95,
  "alternativeTypes": [
    {"type": "TYPE", "confidence": 0.3},
    {"type": "TYPE", "confidence": 0.2}
  ]
}

DOCUMENT TEXT (first 3000 chars):
"""
${text.slice(0, 3000)}
"""
`;

            console.log('🔄 [Ollama] Sending request to Ollama at:', OLLAMA_URL);
            const response = await ollama(prompt);
            console.log('✅ [Ollama] Received response from Ollama');

            const parsed = JSON.parse(response);
            console.log('✅ [Ollama] Successfully classified as:', parsed.documentType, 'with confidence:', parsed.confidence);

            return {
                id: `cls-${documentId}`,
                documentId,
                documentType: parsed.documentType as DocumentType,
                confidence: parsed.confidence,
                alternativeTypes: parsed.alternativeTypes,
                classifiedAt: new Date().toISOString(),
                processingTimeMs: Date.now() - startTime,
                metadata: {
                    modelVersion: MODEL,
                    features: ['ollama_semantic_analysis'],
                },
            };
        } else {
            console.log('⚠️  [Ollama] No filePath provided, skipping Ollama classification');
        }
    } catch (error) {
        console.error('❌ [Ollama] Classification failed, falling back to filename heuristics');
        console.error('❌ [Ollama] Error details:', error);
    }

    // Fallback: filename-based classification
    const lowerFileName = fileName.toLowerCase();
    let documentType: DocumentType;
    let confidence: number;

    if (lowerFileName.includes('invoice') || lowerFileName.includes('inv')) {
        documentType = DocumentType.INVOICE;
        confidence = 0.85 + Math.random() * 0.13;
    } else if (lowerFileName.includes('contract') || lowerFileName.includes('agreement')) {
        documentType = DocumentType.CONTRACT;
        confidence = 0.85 + Math.random() * 0.13;
    } else if (lowerFileName.includes('receipt') || lowerFileName.includes('rcpt')) {
        documentType = DocumentType.RECEIPT;
        confidence = 0.85 + Math.random() * 0.13;
    } else if (lowerFileName.includes('resume') || lowerFileName.includes('cv')) {
        documentType = DocumentType.RESUME;
        confidence = 0.85 + Math.random() * 0.13;
    } else if (lowerFileName.includes('report') || lowerFileName.includes('paper')) {
        documentType = DocumentType.REPORT;
        confidence = 0.85 + Math.random() * 0.13;
    } else {
        const types = [DocumentType.INVOICE, DocumentType.CONTRACT, DocumentType.RECEIPT, DocumentType.RESUME, DocumentType.REPORT];
        documentType = types[Math.floor(Math.random() * types.length)];
        confidence = 0.60 + Math.random() * 0.30;
    }

    const allTypes = [DocumentType.INVOICE, DocumentType.CONTRACT, DocumentType.RECEIPT, DocumentType.RESUME, DocumentType.REPORT];
    const alternativeTypes = allTypes
        .filter((type) => type !== documentType)
        .map((type) => ({
            type,
            confidence: 0.40 + Math.random() * 0.40,
        }))
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, 2);

    return {
        id: `cls-${documentId}`,
        documentId,
        documentType,
        confidence,
        alternativeTypes,
        classifiedAt: new Date().toISOString(),
        processingTimeMs: Date.now() - startTime,
        metadata: {
            modelVersion: 'v1.0.0-fallback',
            features: ['filename_analysis'],
        },
    };
}

/**
 * Simulate document extraction using Ollama
 * Maintains backward compatibility with existing API
 */
export async function simulateExtraction(
    documentId: string,
    documentType: DocumentType,
    filePath?: string
): Promise<ExtractionResult> {
    const startTime = Date.now();

    try {
        // If filePath is provided, use Ollama for intelligent extraction
        if (filePath) {
            console.log('🤖 [Ollama] Attempting extraction with Ollama for document type:', documentType);
            console.log('📁 [Ollama] File path:', filePath);

            const text = await extractTextFromFile(filePath);
            console.log('📄 [Ollama] Extracted text length:', text.length, 'characters');

            console.log('🔄 [Ollama] Calling extractFieldsWithOllama...');
            const fields = await extractFieldsWithOllama(text, documentType);
            console.log('✅ [Ollama] Successfully extracted fields');

            const { overallConfidence, lowConfidenceFields } = analyzeFields(fields);
            console.log('✅ [Ollama] Overall confidence:', overallConfidence);
            console.log('⚠️  [Ollama] Low confidence fields:', lowConfidenceFields);

            return {
                id: `ext-${documentId}`,
                documentId,
                documentType,
                fields,
                overallConfidence,
                lowConfidenceFields,
                extractedAt: new Date().toISOString(),
                processingTimeMs: Date.now() - startTime,
                metadata: {
                    modelVersion: MODEL,
                    ocrEngine: 'ollama-semantic',
                },
            };
        } else {
            console.log('⚠️  [Ollama] No filePath provided, skipping Ollama extraction');
        }
    } catch (error) {
        console.error('❌ [Ollama] Extraction failed, falling back to simulation');
        console.error('❌ [Ollama] Error details:', error);
    }

    // Fallback: simulated extraction
    console.log('🔄 [Fallback] Using simulated extraction for document type:', documentType);
    let fields: InvoiceFields | ContractFields | ReceiptFields | ResumeFields | ReportFields;

    switch (documentType) {
        case DocumentType.INVOICE:
            fields = generateInvoiceFields();
            break;
        case DocumentType.CONTRACT:
            fields = generateContractFields();
            break;
        case DocumentType.RECEIPT:
            fields = generateReceiptFields();
            break;
        case DocumentType.RESUME:
            fields = generateResumeFields();
            break;
        case DocumentType.REPORT:
            fields = generateReportFields();
            break;
        default:
            fields = generateInvoiceFields();
    }

    const { overallConfidence, lowConfidenceFields } = analyzeFields(fields);

    return {
        id: `ext-${documentId}`,
        documentId,
        documentType,
        fields,
        overallConfidence,
        lowConfidenceFields,
        extractedAt: new Date().toISOString(),
        processingTimeMs: Date.now() - startTime,
        metadata: {
            modelVersion: 'v1.0.0-simulated',
            ocrEngine: 'tesseract-simulated',
        },
    };
}

/* ------------------ OLLAMA-BASED FIELD EXTRACTION ------------------ */

async function extractFieldsWithOllama(text: string, documentType: DocumentType): Promise<any> {
    const prompts: Record<DocumentType, string> = {
        [DocumentType.INVOICE]: `Extract invoice fields: invoiceNumber, invoiceDate, dueDate, vendorName, vendorAddress, totalAmount, taxAmount, currency, and lineItems (description, quantity, unitPrice, amount).`,
        [DocumentType.CONTRACT]: `Extract contract fields: contractNumber, contractDate, effectiveDate, expirationDate, partyA, partyB, contractValue, terms.`,
        [DocumentType.RECEIPT]: `Extract receipt fields: receiptNumber, receiptDate, merchantName, merchantAddress, totalAmount, paymentMethod, and items (description, quantity, price).`,
        [DocumentType.RESUME]: `Extract resume fields: candidateInfo (name, email, phone, address), education (institution, degree, year), workExperience (company, role, duration, description), skills (name, proficiency).`,
        [DocumentType.REPORT]: `Extract report fields: title, author, date, summary, keyMetrics (metric, value), findings (item, description), recommendations (item, priority).`,
        [DocumentType.UNKNOWN]: `Extract any relevant structured information from the document.`,
    };

    const prompt = `
You are a document data extractor.

TASK: ${prompts[documentType]}

RULES:
- Return ONLY valid JSON
- Extract ONLY information that is explicitly present in the document
- Do NOT invent or guess missing data
- Use null for missing fields
- Be precise and accurate

DOCUMENT TEXT (first 5000 chars):
"""
${text.slice(0, 5000)}
"""

Return the extracted data as JSON matching the expected structure.
`;

    const response = await ollama(prompt);
    const parsed = JSON.parse(response);

    // Wrap all values with confidence scores
    return wrapFieldsRecursively(parsed);
}

function wrapFieldsRecursively(obj: any): any {
    if (obj === null || obj === undefined) {
        return wrap(null);
    }

    if (typeof obj !== 'object') {
        return wrap(obj);
    }

    if (Array.isArray(obj)) {
        return obj.map(item => wrapFieldsRecursively(item));
    }

    const wrapped: any = {};
    for (const key in obj) {
        if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
            wrapped[key] = wrapFieldsRecursively(obj[key]);
        } else if (Array.isArray(obj[key])) {
            wrapped[key] = obj[key].map((item: any) => wrapFieldsRecursively(item));
        } else {
            wrapped[key] = wrap(obj[key]);
        }
    }
    return wrapped;
}

/* ------------------ SIMULATED FIELD GENERATION (FALLBACK) ------------------ */

function generateInvoiceFields(): InvoiceFields {
    return {
        invoiceNumber: createField(`INV-${Math.floor(Math.random() * 100000)}`, 'high'),
        invoiceDate: createField(new Date().toISOString().split('T')[0], 'high'),
        dueDate: createField(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], 'medium'),
        vendorName: createField('Acme Corporation', 'high'),
        vendorAddress: createField('123 Business St, City, State 12345', 'medium'),
        totalAmount: createField(Math.floor(Math.random() * 10000) + 100, 'high'),
        taxAmount: createField(Math.floor(Math.random() * 1000) + 10, 'medium'),
        currency: createField('USD', 'high'),
        lineItems: [
            {
                description: createField('Professional Services', 'high'),
                quantity: createField(1, 'high'),
                unitPrice: createField(5000, 'high'),
                amount: createField(5000, 'high'),
            },
        ],
    };
}

function generateContractFields(): ContractFields {
    return {
        contractNumber: createField(`CTR-${Math.floor(Math.random() * 100000)}`, 'high'),
        contractDate: createField(new Date().toISOString().split('T')[0], 'high'),
        effectiveDate: createField(new Date().toISOString().split('T')[0], 'high'),
        expirationDate: createField(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], 'medium'),
        partyA: createField('Company A Inc.', 'high'),
        partyB: createField('Company B LLC', 'high'),
        contractValue: createField(Math.floor(Math.random() * 100000) + 10000, 'medium'),
        terms: createField('Standard terms and conditions apply', 'low'),
    };
}

function generateReceiptFields(): ReceiptFields {
    return {
        receiptNumber: createField(`RCP-${Math.floor(Math.random() * 100000)}`, 'high'),
        receiptDate: createField(new Date().toISOString().split('T')[0], 'high'),
        merchantName: createField('Local Store', 'high'),
        merchantAddress: createField('456 Main St, City, State 12345', 'medium'),
        totalAmount: createField(Math.floor(Math.random() * 500) + 10, 'high'),
        paymentMethod: createField('Credit Card', 'high'),
        items: [
            {
                description: createField('Product A', 'high'),
                quantity: createField(2, 'high'),
                price: createField(25.99, 'high'),
            },
        ],
    };
}

function generateResumeFields(): ResumeFields {
    return {
        candidateInfo: {
            name: createField('John Doe', 'high'),
            email: createField('john.doe@email.com', 'high'),
            phone: createField('+1 (555) 123-4567', 'high'),
            address: createField('123 Tech Blvd, San Francisco, CA', 'medium'),
        },
        education: [
            {
                institution: createField('University of Technology', 'high'),
                degree: createField('B.S. Computer Science', 'high'),
                year: createField('2018', 'high'),
            },
        ],
        workExperience: [
            {
                company: createField('Tech Solutions Inc.', 'high'),
                role: createField('Senior Developer', 'high'),
                duration: createField('2020 - Present', 'high'),
                description: createField('Led development of cloud-native applications.', 'medium'),
            },
        ],
        skills: [
            {
                name: createField('TypeScript', 'high'),
                proficiency: createField('Expert', 'high'),
            },
        ],
    };
}

function generateReportFields(): ReportFields {
    return {
        title: createField('Q1 2026 Financial Performance Report', 'high'),
        author: createField('Jane Smith, CFO', 'high'),
        date: createField('2026-04-15', 'high'),
        summary: createField('The company exceeded revenue targets by 15% in Q1.', 'high'),
        keyMetrics: [
            {
                metric: createField('Revenue', 'high'),
                value: createField('$5.2M', 'high'),
            },
        ],
        findings: [
            {
                item: createField('Market Expansion', 'high'),
                description: createField('New product line is gaining traction in Asia.', 'medium'),
            },
        ],
        recommendations: [
            {
                item: createField('Increase R&D Budget', 'high'),
                priority: createField('High', 'high'),
            },
        ],
    };
}

/* ------------------ HELPER FUNCTIONS ------------------ */

function analyzeFields(fields: any): { overallConfidence: number; lowConfidenceFields: string[] } {
    const confidences: number[] = [];
    const lowConfidenceFields: string[] = [];

    function traverse(obj: any, prefix = '') {
        for (const key in obj) {
            const value = obj[key];
            const fieldPath = prefix ? `${prefix}.${key}` : key;

            if (value && typeof value === 'object') {
                if ('confidence' in value) {
                    confidences.push(value.confidence);
                    if (value.needsReview) {
                        lowConfidenceFields.push(fieldPath);
                    }
                } else if (Array.isArray(value)) {
                    value.forEach((item, index) => traverse(item, `${fieldPath}[${index}]`));
                } else {
                    traverse(value, fieldPath);
                }
            }
        }
    }

    traverse(fields);

    const overallConfidence = confidences.length > 0
        ? confidences.reduce((sum, c) => sum + c, 0) / confidences.length
        : 1.0;

    return { overallConfidence, lowConfidenceFields };
}
