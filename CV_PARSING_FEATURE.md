# CV Parsing Feature Documentation

## Overview

The CV Parsing feature automatically extracts structured information from uploaded CV/resume files (PDF, DOC, DOCX) using AI and populates the user's profile with the extracted data. This eliminates the need for users to manually enter their work experience, education, certifications, and skills.

## Features

### 🤖 AI-Powered Extraction
- Uses Google's Gemini AI to analyze CV content
- Extracts work experience, education, certifications, skills, and contact information
- Intelligent date parsing and formatting
- Handles various CV formats and layouts

### 📁 File Support
- **PDF files** - Extracted using pdfjs-dist library (browser-compatible PDF.js)
- **DOC files** - Extracted using mammoth library  
- **DOCX files** - Extracted using mammoth library
- **File size limit** - 5MB maximum
- **Storage** - Files uploaded to Supabase Storage

### 🔄 Smart Data Merging
- Merges extracted data with existing profile information
- Preserves existing data while adding new information
- Combines skills from CV with existing skills
- Updates social links if found in CV

### 📊 Real-time Progress
- Visual progress indicators during upload and parsing
- Step-by-step feedback (Upload → AI Analysis → Profile Update)
- Detailed success/error messages
- Summary of extracted information

## How It Works

1. **File Upload**: User drags/drops or selects a CV file
2. **File Validation**: Checks file type and size
3. **Storage Upload**: Uploads file to Supabase Storage
4. **Text Extraction**: Extracts text content from the file
5. **AI Analysis**: Sends text to Gemini AI for structured parsing
6. **Data Validation**: Cleans and validates extracted data
7. **Profile Update**: Merges data with existing profile
8. **User Feedback**: Shows summary of extracted information

## Setup Instructions

### 1. Install Dependencies

```bash
npm install pdfjs-dist @google/generative-ai mammoth
```

### 2. Database Setup

Run the CV columns SQL script:
```sql
-- In Supabase SQL Editor
\i sql/add_cv_columns.sql
```

### 3. Storage Setup

Run the storage bucket SQL script:
```sql
-- In Supabase SQL Editor  
\i sql/create_cv_storage_bucket.sql
```

### 4. Environment Variables

The Gemini AI API key is already configured in the code:
```typescript
const genAI = new GoogleGenerativeAI('AIzaSyBZ-kA6mTJDSsf40VwvMQ8KCfvT1OiV5a8');
```

## File Structure

```
src/
├── services/
│   └── cvParser.ts              # Main CV parsing service
├── components/
│   └── CVSection.tsx            # Updated with parsing integration
├── supabase/
│   ├── profiles.ts              # Updated Profile interface
│   └── storage.ts               # Added CV file upload
└── contexts/
    └── AuthContext.tsx          # Updated with CV fields

sql/
├── add_cv_columns.sql           # Database schema updates
└── create_cv_storage_bucket.sql # Storage bucket setup
```

## API Reference

### `parseCVFile(file: File): Promise<ParsedCVData>`

Main function to parse a CV file and extract structured data.

**Parameters:**
- `file: File` - The uploaded CV file (PDF, DOC, DOCX)

**Returns:**
- `Promise<ParsedCVData>` - Structured CV data

**Example:**
```typescript
const parsedData = await parseCVFile(file);
console.log(parsedData.experience); // Array of work experiences
```

### `mergeCVDataWithProfile(parsedData: ParsedCVData, existingProfile: Profile): any`

Merges parsed CV data with existing profile data.

**Parameters:**
- `parsedData: ParsedCVData` - Data extracted from CV
- `existingProfile: Profile` - Current user profile

**Returns:**
- `any` - Profile updates object

## Data Structure

### ParsedCVData Interface

```typescript
interface ParsedCVData {
  summary?: string;
  experience?: Array<{
    id: string;
    title: string;
    company: string;
    location?: string;
    startDate: string;      // YYYY-MM format
    endDate?: string;       // YYYY-MM format
    current?: boolean;
    description: string;
  }>;
  education?: Array<{
    id: string;
    degree: string;
    institution: string;
    location?: string;
    startDate: string;
    endDate?: string;
    current?: boolean;
    description?: string;
  }>;
  certifications?: Array<{
    id: string;
    name: string;
    issuer: string;
    date: string;
    expiryDate?: string;
    credentialId?: string;
    url?: string;
  }>;
  skills?: string[];
  contact?: {
    email?: string;
    phone?: string;
    location?: string;
    website?: string;
    linkedin?: string;
    github?: string;
  };
}
```

## Error Handling

The system includes comprehensive error handling:

- **File validation errors** - Invalid file type or size
- **Upload errors** - Storage upload failures
- **Parsing errors** - AI analysis failures
- **Fallback behavior** - File upload without parsing if AI fails
- **User feedback** - Clear error messages and recovery options

## User Experience

### Upload Flow
1. User sees drag-and-drop area with "AI-Powered" badge
2. Progress bar shows upload → analysis → update steps
3. Success message shows extracted information summary
4. Profile automatically updates with new data

### Fallback Behavior
- If AI parsing fails, file is still uploaded
- User can manually create CV using "Create Online" tab
- No data loss - existing information is preserved

## Performance Considerations

- **File size limit** - 5MB to ensure reasonable processing time
- **AI timeout** - Gemini API calls have built-in timeout handling
- **Progress feedback** - Real-time updates keep users informed
- **Error recovery** - Graceful fallbacks for various failure scenarios

## Security

- **File validation** - Only allows PDF, DOC, DOCX files
- **Storage security** - RLS policies restrict access to user's own files
- **API key** - Gemini AI key is server-side only
- **Data validation** - All extracted data is cleaned and validated

## Testing

To test the feature:

1. Upload a sample CV file (PDF, DOC, or DOCX)
2. Watch the progress indicators
3. Check that profile is updated with extracted information
4. Verify file can be downloaded
5. Test error scenarios (invalid file types, large files)

## 🔧 Troubleshooting

### Common Issues

1. **"Can't resolve 'fs'" Error**
   - **Problem**: The `pdf-parse` library is designed for Node.js and uses the `fs` module
   - **Solution**: Use `pdfjs-dist` instead, which is browser-compatible
   - **Fix**: Ensure `fs: false` is in your webpack fallback configuration

2. **Gemini AI API Errors**
   - Check your API key is valid and has sufficient quota
   - Verify the API key has access to the Gemini Pro model
   - Check network connectivity and CORS settings

3. **File Upload Failures**
   - Verify Supabase Storage bucket exists and has correct permissions
   - Check file size limits (5MB maximum)
   - Ensure user is authenticated

4. **PDF Text Extraction Issues**
   - Some PDFs may be image-based and require OCR
   - Complex layouts may not extract text in the correct order
   - Password-protected PDFs are not supported

5. **AI Parsing Inconsistencies**
   - The AI may interpret CV formats differently
   - Manual review of extracted data is recommended
   - Consider providing feedback to improve prompts

## Future Enhancements

Potential improvements:
- Support for more file formats (RTF, TXT)
- Multiple language support
- Custom parsing templates
- Batch CV processing
- CV quality scoring
- Export to different formats 