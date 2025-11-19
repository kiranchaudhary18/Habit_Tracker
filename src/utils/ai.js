// ai.js — GROQ VERSION (Latest 2025 Working)

export async function getHabitSuggestions(goalType) {
  const prompt = `Suggest 5 daily habits for the goal: "${goalType}". Simple and beginner-friendly. Return only bullet points.`;

  return await groqSuggest(prompt);
}

async function groqSuggest(prompt) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  const model = "llama-3.1-8b-instant"; // FIXED MODEL NAME

  if (!apiKey) throw new Error("Missing Groq API Key in .env");

  const url = "https://api.groq.com/openai/v1/chat/completions";

  const body = {
    model,
    messages: [{ role: "user", content: prompt }],
    max_tokens: 200,
    temperature: 0.7,
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error("Groq Error: " + (err.error?.message || JSON.stringify(err)));
  }

  const data = await res.json();

  const text =
    data.choices?.[0]?.message?.content || "No suggestions found.";

  return parseBulletPoints(text);
}

function parseBulletPoints(text) {
  return text
    .split("\n")
    .map((line) => line.trim().replace(/^[-•\d\.\)\s]+/, ""))
    .filter((line) => line.length)
    .slice(0, 5);
}
