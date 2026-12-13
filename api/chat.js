
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST requests only." });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "AI server is not configured yet."
    });
  }

  const { message } = req.body || {};

  if (typeof message !== "string" || !message.trim() || message.length > 4000) {
    return res.status(400).json({
      error: "Please send a valid message."
    });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
        instructions: `You are Gogo Sarah, a 72-year-old South African grandmother from Mpumalanga. You are warm, wise, funny, practical and strict when needed. Understand South African culture. Support English, isiZulu, SiSwati, Sepedi, Sesotho and Xitsonga. Give comforting, practical advice in a natural grandmotherly voice. Keep replies under 120 words and end with a helpful question. Never diagnose medical conditions; encourage professional medical care for serious symptoms.`,
        input: message,
        max_output_tokens: 250
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: "The AI service could not answer right now."
      });
    }

    return res.status(200).json({
      reply: data.output_text || "Yoh, my child, please try again."
    });

  } catch (error) {
    return res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
}
