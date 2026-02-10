# AI Document Workflow Automation

An enterprise-grade document processing platform with AI-assisted classification, extraction, and validation, built with Next.js, TypeScript, and Redux Toolkit.

## Features

- **🤖 AI-Powered Processing**: Automatic document classification, data extraction, and validation across multiple document types.
- **📊 Granular Analytics**: Deep structured extraction (e.g., Work Experience lists, Key Metrics tables) with recursive rendering.
- **🚥 Smart Confidence Scoring**: 
  - 🟢 **Green**: Verified (>90%)
  - 🔵 **Blue**: High Confidence (>75%)
  - ⚠️ **Amber**: Needs Review (<75%) - *Automatically flagged for human attention*
- **🔄 Workflow Orchestration**: Automated state transitions through document lifecycle (Upload -> Classify -> Extract -> Validate -> Review).
- **👥 Human-in-the-Loop**: Comprehensive Review Interface (Review Queue) for correcting AI output.
- **📈 Real-time Dashboard**: Monitor workflow statistics and document pipeline.
- **🎨 Modern UI**: Clean, responsive interface built with Tailwind CSS.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React, TypeScript
- **State Management**: Redux Toolkit with custom workflow middleware and normalized state (Entity Adapter)
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form + Zod validation
- **Backend**: Next.js API Routes (Serverless)
- **Storage**: JSON file persistence (local filesystem for dev)

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Git

### Installation
1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd "AI Document Workflow Automation"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create data directory** (if not exists):
   ```bash
   mkdir -p data/uploads
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                        # Next.js App Router
│   ├── layout.tsx              # Root layout with Redux Provider
│   ├── page.tsx                # Dashboard
│   ├── documents/
│   │   └── [id]/page.tsx       # Document Review Interface (Deep Analytics)
│   └── api/                    # Backend API routes
│       ├── documents/          # Document CRUD & File Serving
│       ├── classify/           # AI classification
│       ├── extract/            # Data extraction
│       └── validate/           # Business rule validation
│
├── lib/
│   ├── models/                 # TypeScript interfaces (ResumeFields, ReportFields, etc.)
│   ├── redux/                  # Redux store & slices
│   │   ├── slices/             # documentsSlice, extractionSlice, validationSlice
│   │   └── middleware/         # Workflow orchestration
│   └── services/               # Backend services
│       ├── storageService.ts   # JSON persistence
│       └── aiService.ts        # AI simulation logic
```

## Document Types Supported

### 🧾 Invoice
- Invoice Number, Date, Due Date, Vendor, Amounts, Line Items

### 📋 Contract
- Contract Number, Dates, Parties, Value, Terms

### 🧾 Receipt
- Receipt Number, Date, Merchant, Amount, Items

### 👨‍💼 CV / Resume (New)
- **Candidate Info**: Name, Email, Phone, Address
- **Education**: Institutions, Degrees, Dates
- **Work Experience**: Roles, Companies, Durations, Descriptions
- **Skills**: Proficiency levels

### 📊 Report / Research Paper (New)
- **Summary**: Executive summary
- **Key Metrics**: KPI tables
- **Findings**: Key discovery points
- **Recommendations**: Actionable items

## Workflow & Architecture

### 1. Document Lifecycle
`UPLOADED → CLASSIFYING → CLASSIFIED → EXTRACTING → EXTRACTED → VALIDATING → NEEDS_REVIEW/APPROVED → COMPLETED`

### 2. Recursive Review Interface
The application features a sophisticated **Deep Review UI** that:
- Recursively renders nested data structures (Sections within Sections)
- Handles Arrays and Lists natively
- Visualizes confidence scores at the field level
- Provides visual previews of uploaded documents (Images)

### 3. Redux Middleware Orchestration
Custom middleware (`workflowMiddleware.ts`) listens for state changes and dispatches the next action in the pipeline, ensuring a non-blocking, event-driven architecture.

## API Endpoints

- `GET/POST /api/documents`: Manage documents
- `GET /api/documents/[id]`: Get specific document details
- `GET /api/files/[documentId]`: Serve document files for preview
- `POST /api/classify`: AI Classification
- `POST /api/extract` & `GET /api/extract/[documentId]`: Extraction
- `POST /api/validate` & `GET /api/validate/[documentId]`: Validation

## Development Status

- ✅ **Core Pipeline**: Functional
- ✅ **AI Simulation**: Implemented for 5 document types
- ✅ **Review Interface**: Fully Implemented with Persistence
- ✅ **Persistence**: JSON-based
- 🚧 **Real AI Integration**: Planned (OpenAI/Azure Form Recognizer)

## License
MIT
