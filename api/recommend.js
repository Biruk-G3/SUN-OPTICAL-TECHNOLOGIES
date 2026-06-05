// api/recommend.js — Vercel serverless function
// Uses Google Gemini API (free tier: 1,500 requests/day)

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not set on the server.' })
  }

  try {
    const { imageBase64, mediaType } = req.body

    if (!imageBase64 || !mediaType) {
      return res.status(400).json({ error: 'Missing imageBase64 or mediaType in request body.' })
    }

    const PROMPT = `You are an expert optical consultant and eyewear stylist working for Sun Optical Technologies, a premium optical care company in Addis Ababa, Ethiopia.

A customer has uploaded a photo of their face. Your job is to analyze the photo and recommend the most suitable eyeglass frame styles for them.

Analyze the following factors from the photo:

1. FACE SHAPE — Identify the face shape (oval, round, square, heart, oblong, diamond, or triangle). Explain briefly why you identified that shape.

2. SKIN TONE — Identify the skin tone (fair, medium, olive, tan, deep) and undertone (warm, cool, or neutral). Use this to recommend frame colors that complement their complexion.

3. AGE ESTIMATION — Estimate the approximate age range (child, teen, young adult, middle-aged, senior). Use this to recommend styles that are age-appropriate while still being fashionable.

4. GENDER-BASED SUGGESTIONS — Based on the appearance in the photo, suggest frame styles that align with their look, while keeping recommendations inclusive and respectful.

Based on all four factors, provide:

- TOP 3 RECOMMENDED FRAME STYLES with a clear name (e.g., "Classic Rectangular", "Round Vintage", "Cat-Eye") and a short explanation of why each suits them
- RECOMMENDED FRAME COLORS (2-3 colors with reasoning)
- FRAME STYLES TO AVOID and why
- A short friendly closing message encouraging them to visit the nearest Sun Optical Technologies branch

Keep the tone warm, professional, and encouraging. Format your response in clear sections. Do not make the customer feel self-conscious — always frame recommendations positively.

If the uploaded image does not clearly show a face or is not a photo of a person, politely ask the user to upload a clearer front-facing photo.

IMPORTANT: Structure your response with these EXACT section headers (use these exact labels followed by a colon and newline):
FACE SHAPE ANALYSIS:
SKIN TONE ANALYSIS:
AGE & STYLE PROFILE:
TOP 3 RECOMMENDED FRAMES:
COLORS TO CHOOSE:
STYLES TO AVOID:
CLOSING MESSAGE:`

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inline_data: {
                    mime_type: mediaType,
                    data: imageBase64,
                  },
                },
                {
                  text: PROMPT,
                },
              ],
            },
          ],
          generationConfig: {
            maxOutputTokens: 1000,
            temperature: 0.7,
          },
        }),
      }
    )

    const data = await geminiRes.json()

    if (!geminiRes.ok) {
      const errMsg = data?.error?.message || 'Gemini API error'
      return res.status(geminiRes.status).json({ error: errMsg })
    }

    // Extract text from Gemini response
    const text = data?.candidates?.[0]?.content?.parts
      ?.map(p => p.text || '')
      .join('\n') || ''

    if (!text) {
      return res.status(500).json({ error: 'No response from AI. Please try again.' })
    }

    return res.status(200).json({ text })

  } catch (err) {
    console.error('[SOT recommend API]', err)
    return res.status(500).json({ error: 'Internal server error. Please try again.' })
  }
}
