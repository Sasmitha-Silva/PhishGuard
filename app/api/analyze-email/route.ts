import { NextResponse } from 'next/server'
import { GoogleGenAI } from '@google/genai'

export async function POST(request: Request) {
  try {
    const { emailText } = await request.json()

    if (!emailText) {
      return NextResponse.json({ error: 'No email text provided' }, { status: 400 })
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is not configured' }, { status: 500 })
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

    const prompt = `You are an expert cybersecurity SOC analyst. Analyze the following email text for phishing, social engineering, and malicious intent. 
Return your analysis strictly as a JSON object matching this schema:
{
  "subject": "Inferred or actual subject",
  "senderName": "Inferred sender name",
  "senderEmail": "Inferred sender email",
  "score": <number 0-100 indicating threat level>,
  "category": "credential-phishing" | "bec" | "invoice-scam" | "banking" | "mfa-bypass" | "tech-support",
  "findings": [
    {
      "severity": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
      "title": "Short title of the finding",
      "explanation": "Detailed explanation of why this is suspicious",
      "excerpt": "Relevant quote from the email text"
    }
  ],
  "radarData": {
    "urgency": <0-100>,
    "deception": <0-100>,
    "authority": <0-100>,
    "fear": <0-100>,
    "credentialRisk": <0-100>,
    "techSophistication": <0-100>
  },
  "keywords": [
    { "word": "suspicious word", "count": <number>, "threat": "high" | "medium" | "low" }
  ],
  "highlightPatterns": [
    { "pattern": "Regex-safe exact string or simple regex to highlight in the text", "type": "domain" | "urgency" | "financial" | "link" | "credential" }
  ]
}

Email Text:
"""
${emailText}
"""
`

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    })

    if (!response.text) throw new Error('No response from AI')
    
    const analysis = JSON.parse(response.text)
    
    return NextResponse.json(analysis)
  } catch (error: any) {
    console.error('Email Analysis Error:', error)
    return NextResponse.json({ error: error.message || 'Failed to analyze email' }, { status: 500 })
  }
}
