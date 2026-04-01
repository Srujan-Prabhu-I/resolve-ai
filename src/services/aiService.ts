import { classifyPriority, type PriorityLevel } from "@/src/services/routingService";

export type ComplaintClassification = {
  message: string;
  category: string;
  severity: PriorityLevel;
  summary: string;
  next_questions: string[];
};

export type GenerateComplaintInput = {
  category: string;
  summary: string;
  details: string;
};

export type GeneratedComplaint = {
  subject: string;
  complaint_text: string;
};

type GroqMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

let groqEnvLogged = false;

export async function callGroq(messages: GroqMessage[]): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!groqEnvLogged) {
    console.log("Groq key loaded:", Boolean(apiKey));
    groqEnvLogged = true;
  }
  if (!apiKey) {
    console.error("Missing GROQ_API_KEY in environment");
    throw new Error("Missing GROQ_API_KEY");
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages,
      temperature: 0.3,
    }),
  });

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    error?: unknown;
  };
  console.log("Groq response:", data);

  if (!response.ok) {
    throw new Error(
      `Groq request failed: ${response.status} ${JSON.stringify(data.error ?? data)}`,
    );
  }

  const aiText = data.choices?.[0]?.message?.content || "No response";
  return aiText.trim();
}

function normalizeSeverity(value: string, sourceText: string): PriorityLevel {
  const v = value.trim().toLowerCase();
  const fromAI: PriorityLevel =
    v === "high" ? "High" : v === "medium" ? "Medium" : "Low";
  const fromRules = classifyPriority(sourceText);

  if (fromAI === "High" || fromRules === "High") return "High";
  if (fromAI === "Medium" || fromRules === "Medium") return "Medium";
  return "Low";
}

export async function classifyComplaint(input: string): Promise<ComplaintClassification> {
  const sourceText = input.trim();
  if (!sourceText) {
    return {
      message: "Please share your complaint details.",
      category: "Other",
      severity: "Low",
      summary: "No complaint details provided.",
      next_questions: [],
    };
  }

  try {
    const aiText = await callGroq([
      {
        role: "system",
        content:
          "You are an AI complaint assistant. Analyze user issues and respond clearly.",
      },
      { role: "user", content: sourceText },
    ]);

    return {
      message: aiText || "No response",
      category: "Other",
      severity: normalizeSeverity("Low", sourceText),
      summary: aiText || "No response",
      next_questions: [],
    };
  } catch (error) {
    console.error("Groq classifyComplaint error:", error);
    throw new Error("AI service temporarily unavailable. Please try again.");
  }
}

export async function generateComplaint(
  data: GenerateComplaintInput,
): Promise<GeneratedComplaint> {
  const category = data.category.trim() || "General";
  const summary = data.summary.trim();
  const details = data.details.trim();

  try {
    const raw = await callGroq([
        {
          role: "system",
          content: [
            "Generate a formal complaint in professional tone.",
            "Return STRICT JSON only with this exact shape:",
            '{ "subject": string, "complaint_text": string }',
            "Rules:",
            "- complaint_text should be realistic and structured as a formal letter/email.",
            "- No markdown, no code fences, no extra keys.",
          ].join("\n"),
        },
        {
          role: "user",
          content: JSON.stringify({ category, summary, details }),
        },
      ]);
      
    let subject = `${category} Complaint - Request for Resolution`;
    let complaint_text = raw;
    
    try {
      const clean = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
      const parsed = JSON.parse(clean);
      if (parsed.subject) subject = parsed.subject;
      if (parsed.complaint_text) complaint_text = parsed.complaint_text;
    } catch {
      // Fallback: If it's not valid JSON, use the raw text
    }

    return {
      subject,
      complaint_text,
    };
  } catch (error) {
    console.error("Groq generateComplaint error:", error);
    throw new Error("AI service temporarily unavailable. Please try again.");
  }
}

