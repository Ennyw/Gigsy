import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import supabase from '../supabase/supabaseConfig';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export interface ParsedCVData {
  summary?: string;
  experience?: Array<{
    id: string;
    title: string;
    company: string;
    location?: string;
    startDate: string;
    endDate?: string;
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

/**
 * Extract text from PDF file using PDF.js
 */
async function extractTextFromPDF(file: File): Promise<string> {
  console.log('Extracting text from PDF...');
  const arrayBuffer = await file.arrayBuffer();
  console.log('PDF ArrayBuffer size:', arrayBuffer.byteLength);
  
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  console.log('PDF loaded, number of pages:', pdf.numPages);
  
  let fullText = '';
  
  for (let i = 1; i <= pdf.numPages; i++) {
    console.log(`Processing page ${i}/${pdf.numPages}`);
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item: any) => item.str)
      .join(' ');
    console.log(`Page ${i} text length:`, pageText.length);
    fullText += pageText + '\n';
  }
  
  console.log('Total extracted text length:', fullText.length);
  return fullText.trim();
}

/**
 * Extract text from DOC/DOCX file
 */
async function extractTextFromDoc(file: File): Promise<string> {
  console.log('Extracting text from DOC/DOCX file...');
  const arrayBuffer = await file.arrayBuffer();
  console.log('DOC/DOCX ArrayBuffer size:', arrayBuffer.byteLength);
  
  // Check if file size is suspiciously small
  if (arrayBuffer.byteLength < 1000) {
    throw new Error(`File appears to be corrupted or incomplete (${arrayBuffer.byteLength} bytes). Please try re-uploading your CV.`);
  }
  
  try {
    const result = await mammoth.extractRawText({ arrayBuffer });
    console.log('Mammoth extraction result:', {
      textLength: result.value.length,
      messages: result.messages
    });
    
    if (!result.value || result.value.trim().length < 10) {
      throw new Error('No readable text found in the document. The file may be corrupted or password-protected.');
    }
    
    return result.value;
  } catch (error) {
    console.error('Error extracting text from DOC/DOCX:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('zip file') || error.message.includes('central directory')) {
        throw new Error('The DOCX file appears to be corrupted or incomplete. Please try re-uploading your CV file.');
      } else if (error.message.includes('password')) {
        throw new Error('Password-protected documents are not supported. Please upload an unprotected version of your CV.');
      }
    }
    
    throw new Error(`Failed to extract text from Word document: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Extract text from uploaded file based on type
 */
async function extractTextFromFile(file: File): Promise<string> {
  console.log('Extracting text from file:', file.name, 'Type:', file.type, 'Size:', file.size);
  
  // Determine file type by extension if MIME type is unreliable
  const fileName = file.name.toLowerCase();
  const isPDF = fileName.endsWith('.pdf') || file.type === 'application/pdf';
  const isDOC = fileName.endsWith('.doc') || file.type === 'application/msword';
  const isDOCX = fileName.endsWith('.docx') || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  
  console.log('File type detection:', { isPDF, isDOC, isDOCX, fileName });
  
  if (isPDF) {
    return await extractTextFromPDF(file);
  } else if (isDOC || isDOCX) {
    return await extractTextFromDoc(file);
  } else {
    throw new Error(`Unsupported file type: ${file.name}. Please upload a PDF, DOC, or DOCX file.`);
  }
}

/**
 * Parse CV text with Gemini via the parse-cv Edge Function.
 * The Gemini key lives in the function's secrets, never in the bundle.
 */
async function parseTextWithAI(text: string): Promise<ParsedCVData> {
  const { data, error } = await supabase.functions.invoke('parse-cv', { body: { text } });

  if (error) {
    // FunctionsHttpError carries the function's JSON error body in context.
    let message = error.message;
    try {
      const body = await (error as any).context?.json?.();
      if (body?.error) message = body.error;
    } catch {
      // keep the generic message
    }
    throw new Error(`AI parsing failed: ${message}`);
  }
  if (!data?.data) {
    throw new Error('AI parsing failed: empty response');
  }
  return data.data as ParsedCVData;
}

/**
 * Validate and clean parsed CV data
 */
function validateAndCleanParsedData(data: any): ParsedCVData {
  const cleanData: ParsedCVData = {};
  
  // Clean summary
  if (data.summary && typeof data.summary === 'string') {
    cleanData.summary = data.summary.trim();
  }
  
  // Clean experience
  if (Array.isArray(data.experience)) {
    cleanData.experience = data.experience
      .filter((exp: any) => exp.title && exp.company)
      .map((exp: any) => ({
        id: exp.id || `exp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: exp.title.trim(),
        company: exp.company.trim(),
        location: exp.location?.trim() || '',
        startDate: exp.startDate || '',
        endDate: exp.current ? '' : (exp.endDate || ''),
        current: Boolean(exp.current),
        description: exp.description?.trim() || ''
      }));
  }
  
  // Clean education
  if (Array.isArray(data.education)) {
    cleanData.education = data.education
      .filter((edu: any) => edu.degree && edu.institution)
      .map((edu: any) => ({
        id: edu.id || `edu_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        degree: edu.degree.trim(),
        institution: edu.institution.trim(),
        location: edu.location?.trim() || '',
        startDate: edu.startDate || '',
        endDate: edu.current ? '' : (edu.endDate || ''),
        current: Boolean(edu.current),
        description: edu.description?.trim() || ''
      }));
  }
  
  // Clean certifications
  if (Array.isArray(data.certifications)) {
    cleanData.certifications = data.certifications
      .filter((cert: any) => cert.name && cert.issuer)
      .map((cert: any) => ({
        id: cert.id || `cert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: cert.name.trim(),
        issuer: cert.issuer.trim(),
        date: cert.date || '',
        expiryDate: cert.expiryDate?.trim() || '',
        credentialId: cert.credentialId?.trim() || '',
        url: cert.url?.trim() || ''
      }));
  }
  
  // Clean skills
  if (Array.isArray(data.skills)) {
    cleanData.skills = data.skills
      .filter((skill: any) => typeof skill === 'string' && skill.trim())
      .map((skill: string) => skill.trim());
  }
  
  // Clean contact info
  if (data.contact && typeof data.contact === 'object') {
    cleanData.contact = {};
    if (data.contact.email) cleanData.contact.email = data.contact.email.trim();
    if (data.contact.phone) cleanData.contact.phone = data.contact.phone.trim();
    if (data.contact.location) cleanData.contact.location = data.contact.location.trim();
    if (data.contact.website) cleanData.contact.website = data.contact.website.trim();
    if (data.contact.linkedin) cleanData.contact.linkedin = data.contact.linkedin.trim();
    if (data.contact.github) cleanData.contact.github = data.contact.github.trim();
  }
  
  return cleanData;
}

/**
 * Main function to parse CV file and extract structured data
 */
export async function parseCVFile(file: File): Promise<ParsedCVData> {
  console.log('Starting CV parsing for file:', file.name, 'Type:', file.type, 'Size:', file.size);
  
  try {
    // Step 1: Extract text from file
    console.log('Extracting text from file...');
    const text = await extractTextFromFile(file);
    console.log('Extracted text length:', text.length);
    
    if (!text || text.trim().length < 50) {
      throw new Error('Could not extract sufficient text from the file. The file might be image-based or corrupted.');
    }
    
    // Step 2: Parse with AI
    console.log('Parsing text with AI...');
    const parsedData = await parseTextWithAI(text);
    
    // Step 3: Validate and clean data
    console.log('Validating and cleaning data...');
    const cleanedData = validateAndCleanParsedData(parsedData);
    
    return cleanedData;
  } catch (error) {
    console.error('Error in parseCVFile:', error);
    throw error;
  }
}

/**
 * Merge parsed CV data with existing profile data
 */
export function mergeCVDataWithProfile(parsedData: ParsedCVData, existingProfile: any): any {
  const updates: any = {};
  
  // Update CV content
  updates.cv_content = {
    summary: parsedData.summary || existingProfile.cv_content?.summary || '',
    experience: parsedData.experience || existingProfile.cv_content?.experience || [],
    education: parsedData.education || existingProfile.cv_content?.education || [],
    certifications: parsedData.certifications || existingProfile.cv_content?.certifications || []
  };
  
  // Update skills if found - fix Set iteration issue
  if (parsedData.skills && parsedData.skills.length > 0) {
    const existingSkills = existingProfile.skills || [];
    const allSkills = existingSkills.concat(parsedData.skills);
    updates.skills = Array.from(new Set(allSkills));
  }
  
  // Update social links if contact info found
  if (parsedData.contact) {
    const socialLinks = { ...existingProfile.social_links };
    
    if (parsedData.contact.linkedin) {
      socialLinks.linkedin = parsedData.contact.linkedin;
    }
    if (parsedData.contact.github) {
      socialLinks.github = parsedData.contact.github;
    }
    if (parsedData.contact.website && !existingProfile.website) {
      updates.website = parsedData.contact.website;
    }
    
    updates.social_links = socialLinks;
  }
  
  return updates;
} 