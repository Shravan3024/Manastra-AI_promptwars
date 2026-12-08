const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const { callGroq, extractJSON } = require('../utils/groq');
const auth = require('../middleware/auth');
const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() });

// POST /api/resume/analyze
router.post('/analyze', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No resume file uploaded' });
    }

    if (req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({ error: 'Only PDF files are supported' });
    }

    const pdfData = await pdfParse(req.file.buffer);
    const text = pdfData.text;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract text from the PDF' });
    }

    const prompt = `
You are an expert AI recruiter and technical resume analyzer.
I will provide you with the text extracted from a candidate's resume.
Your task is to analyze it and extract the following:
1. "skills": An array of technical and soft skills found in the resume.
2. "ats_score": A score out of 100 based on standard ATS (Applicant Tracking System) criteria.
3. "keywords_analysis": A short paragraph evaluating the strength of the keywords.
4. "missing_skills": An array of common industry skills that seem to be missing.
5. "improvement_feedback": An array of actionable bullet points on how to improve the resume.

Return the result STRICTLY as a JSON object matching this structure:
{
  "skills": ["...", "..."],
  "ats_score": 85,
  "keywords_analysis": "...",
  "missing_skills": ["...", "..."],
  "improvement_feedback": ["...", "..."]
}

Resume Text:
${text}
`;

    const content = await callGroq([
      { role: 'system', content: 'You output ONLY strict JSON, nothing else.' },
      { role: 'user', content: prompt }
    ], { temperature: 0.1, maxTokens: 1000 });

    const parsed = extractJSON(content);

    if (parsed) {
      return res.json(parsed);
    }

    res.status(500).json({ error: 'Failed to parse AI response', raw: content });
  } catch (err) {
    console.error('Resume Analysis Error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// POST /api/resume/extract-profile — extract profile fields from resume PDF
router.post('/extract-profile', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No resume file uploaded' });
    }

    if (req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({ error: 'Only PDF files are supported' });
    }

    const pdfData = await pdfParse(req.file.buffer);
    const text = pdfData.text;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract text from the PDF' });
    }

    const prompt = `
You are an expert resume parser. Extract the following fields from this resume text and return them as a JSON object.

Fields to extract:
1. "fullname": The candidate's full name (first + last name).
2. "phone": The candidate's phone number. Include country code if available.
3. "education": A single string summarizing ALL education entries (degree, institution, year). Separate multiple entries with " | ". Example: "B.Tech Computer Science, IIT Delhi, 2024 | HSC, DPS School, 2020"
4. "experience": A multi-line string of ALL work/internship experience. Each entry on a new line. Format each as: "Role at Company (Duration) - Key responsibilities". If no experience found, return empty string.
5. "skills": A comma-separated string of ALL technical and soft skills found. Example: "JavaScript, React, Node.js, Python, Communication"

Return ONLY a JSON object with these 5 keys. No markdown, no explanation.
{
  "fullname": "...",
  "phone": "...",
  "education": "...",
  "experience": "...",
  "skills": "..."
}

Resume Text:
${text.substring(0, 6000)}
`;

    const content = await callGroq([
      { role: 'system', content: 'You output ONLY strict JSON, nothing else. No markdown code fences.' },
      { role: 'user', content: prompt }
    ], { model: 'llama-3.1-8b-instant', temperature: 0.1, maxTokens: 1500 });

    const parsed = extractJSON(content);

    if (parsed && parsed.fullname !== undefined) {
      return res.json({
        fullname: parsed.fullname || '',
        phone: parsed.phone || '',
        education: parsed.education || '',
        experience: parsed.experience || '',
        skills: parsed.skills || ''
      });
    }

    res.status(500).json({ error: 'Failed to extract profile data from resume' });
  } catch (err) {
    console.error('Resume Extract-Profile Error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

module.exports = router;
