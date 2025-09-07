require("dotenv").config();

async function callLLMForResumeAnalysis(text) {


  const prompt = `
  You are a professional resume analyzer.
    Analyze the following resume text and return a JSON object with this structure:

    {
      "personal": {
        "name": "string",
        "email": "string",
        "phone": "string",
        "links": ["string"]
      },
      "summary": "string",
      "experience": [
        { "title": "string", "company": "string", "bullets": ["string"] }
      ],
      "education": [
        { "degree": "string", "institution": "string", "year": "string" }
      ],
      "projects": [
        { "name": "string", "description": "string" }
      ],
      "certifications": ["string"],
      "skills": {
        "technical": ["string"],
        "soft": ["string"]
      },
      "rating": number (1-10),
      "improvementAreas": ["string"],
      "upskillSuggestions": ["string"]
    }

    Resume text:
    ----
    ${text}
    ----
    `;

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    }
  );

  const data = await response.json();
  let raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

  raw = raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  let json;
  try {
    json = JSON.parse(raw);
  } catch (err) {
    console.error(
      "❌ Still not valid JSON, fallback:",
      err.message,
      "\nRaw:",
      raw
    );
    json = { error: "Invalid JSON from Gemini", raw };
  }

  return json;
}

module.exports = { callLLMForResumeAnalysis };
