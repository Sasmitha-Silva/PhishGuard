import { NextResponse } from 'next/server'
import { GoogleGenAI } from '@google/genai'

async function traceRedirects(startUrl: string, maxRedirects = 5) {
  let currentUrl = startUrl
  const chain: string[] = [currentUrl]
  let redirects = 0

  while (redirects < maxRedirects) {
    try {
      const res = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      })

      if (res.status >= 300 && res.status < 400 && res.headers.has('location')) {
        const location = res.headers.get('location')!
        // Handle relative redirects
        currentUrl = new URL(location, currentUrl).toString()
        chain.push(currentUrl)
        redirects++
      } else {
        break
      }
    } catch (err) {
      console.error('Fetch error during trace:', err)
      break
    }
  }
  return chain
}

export async function POST(request: Request) {
  try {
    const { url } = await request.json()

    if (!url) {
      return NextResponse.json({ error: 'No URL provided' }, { status: 400 })
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is not configured' }, { status: 500 })
    }

    // 1. Actually trace the link
    let urlToTrace = url;
    if (!/^https?:\/\//i.test(urlToTrace)) {
      urlToTrace = `http://${urlToTrace}`;
    }
    const realChain = await traceRedirects(urlToTrace);

    // 2. Use Gemini to enrich the actual discovered domains
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

    const prompt = `You are an expert cybersecurity threat intelligence analyst. 
We have actively traced a URL and found the following exact redirect chain:

${realChain.map((u, i) => `Hop ${i + 1}: ${u}`).join('\n')}

Analyze these exact URLs. Identify their roles (origin, tracker, destination).
Provide realistic simulated intelligence data for each node based on the domain names (IP, country, reputation, malicious status, typosquatting).

Return the analysis strictly as a JSON object matching this exact schema:
{
  "id": "generated-id",
  "label": "The original domain",
  "nodes": [
    {
      "id": "string",
      "url": "full url from the chain",
      "domain": "just the domain",
      "type": "origin" | "redirect" | "tracker" | "destination",
      "malicious": boolean,
      "reputationScore": <0-100>,
      "country": "2-letter country code",
      "ip": "IPv4 address",
      "registeredDaysAgo": number,
      "ssl": "valid" | "self-signed" | "expired" | "none",
      "hosting": "Hosting Provider Name",
      "typosquats": "If malicious, what brand is it typosquatting? (optional)"
    }
  ],
  "edges": [
    { "source": "node-id", "target": "node-id" }
  ]
}

CRITICAL RULES:
1. You MUST include exactly one node for EVERY URL in the redirect chain provided above. Do not skip any.
2. The edges MUST sequentially connect Hop 1 -> Hop 2 -> Hop 3, etc.
3. Determine maliciousness based on known threat patterns, trackers, or suspicious domains.`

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
    console.error('Link Analysis Error:', error)
    return NextResponse.json({ error: error.message || 'Failed to analyze link' }, { status: 500 })
  }
}
