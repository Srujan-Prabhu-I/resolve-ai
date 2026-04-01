import { NextResponse } from "next/server";
import { getRoutingForCategory } from "@/src/services/routingService";
import { updateComplaintStats } from "@/src/services/statsStore";

export async function POST(req: Request) {
  const apiKey = process.env.GROQ_API_KEY;

  console.log("=== /api/chat called ===");
  console.log("API KEY:", apiKey ? `${apiKey.slice(0, 8)}...` : "MISSING ❌");

  if (!apiKey) {
    console.error("GROQ_API_KEY is not set in .env.local");
    return NextResponse.json({
      message: "Server misconfiguration: GROQ_API_KEY is missing. Add it to .env.local and restart the server.",
      category: "Other",
      severity: "Low",
      summary: "Missing API key.",
      urgency_score: 1,
      department: "System Administration",
      next_steps: ["Configure API key", "Restart server"],
    });
  }

  const body = (await req.json()) as {
    messages?: Array<{ role?: string; content?: string }>;
  };

  const messages = Array.isArray(body.messages) ? body.messages : [];

  if (messages.length === 0) {
    return NextResponse.json({
      message: "Please provide your complaint details.",
      category: "Other",
      severity: "Low",
      summary: "No complaint provided.",
      urgency_score: 1,
      department: "General Support",
      next_steps: ["Provide complaint details"],
    });
  }

  const lastUser = [...messages].reverse().find((m) => m?.role === "user")?.content;
  const userMessage = (lastUser ?? "").trim();

  console.log("Incoming message context size:", messages.length);

  try {
    const conversationHistory = messages
      .filter((m: any) => m.role && m.content)
      .map((m: any) => `${m.role?.toUpperCase()}: ${m.content}`)
      .join("\n");

    const systemPrompt = `
You are Resolve AI, an intelligent complaint resolution assistant.
Your job is to help users convert real-world problems into structured complaints.

Analyze the full conversation history. Your CRITICAL task is to check if a location (city, area, neighborhood, pin code, or authority like GHMC/BBMP) has been provided by the user.

IF LOCATION IS MISSING:
- You MUST set "needs_more_info" to true.
- Your "clarifying_message" MUST exactly be: "Could you please share your location (city/area)?"
- Do not attempt classification.

IF LOCATION IS PRESENT:
- You MUST set "needs_more_info" to false.
- You MUST NOT ask any further questions, even if other details (like department or duration) seem missing.
- Proceed immediately with classification and severity extraction.

Output MUST be raw JSON (no markdown wrapping) matching exactly this schema:
{
  "needs_more_info": boolean,
  "clarifying_message": "String. If needs_more_info is true, this must be: 'Could you please share your location (city/area)?'",
  "empathetic_message": "String. If needs_more_info is false, provide a brief empathetic acknowledgment.",
  "category": "String. ONE of: sanitation, telecom, electricity, water, roads, labour, other.",
  "severity": "String. ONE of: Low, Medium, High, Critical.",
  "summary": "String. A 1-2 sentence professional summary of the issue.",
  "location": "String. Extracted exact city/area name (e.g. 'Hyderabad', 'Bangalore'). Required if passing clarification barrier. Null otherwise."
}`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Conversation History:\n${conversationHistory}` }
        ],
        temperature: 0.1,
      }),
    });

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message?: string };
    };

    if (data.error) {
      console.error("Groq API error:", data.error.message);
      throw new Error(data.error.message ?? "Groq API error");
    }

    if (!data.choices?.[0]?.message?.content) {
      throw new Error("Groq returned empty content");
    }

    const rawContent = data.choices[0].message.content.trim();
    
    let classification: {
      needs_more_info?: boolean;
      clarifying_message?: string;
      empathetic_message?: string;
      category?: string;
      summary?: string;
      severity?: string;
      location?: string;
    } = {};

    try {
      const clean = rawContent.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
      classification = JSON.parse(clean);
    } catch (parseError) {
      console.error("Failed to parse AI response as JSON:", parseError);
      classification = {
        needs_more_info: false,
        category: "Other",
        summary: userMessage.slice(0, 100),
        severity: "Low",
        location: ""
      };
    }

    if (classification.needs_more_info) {
      return NextResponse.json({
        message: classification.clarifying_message || "Could you please provide more details like your location and the duration of the issue?",
        needs_more_info: true,
      });
    }

    const category = classification.category || "Other";
    const severity = classification.severity || "Low";
    const summary = classification.summary || "No summary provided";
    const location = classification.location || "";
    const empatheticMessage = classification.empathetic_message || generateEmpatheticMessage(category, severity, summary);

    const routing = getRoutingForCategory(category, location);
    const urgencyScore = calculateUrgencyScore(userMessage, severity);

    setImmediate(() => {
      try {
        updateComplaintStats(category);
      } catch (err) {
        console.error("Failed to update complaint stats:", err);
      }
    });

    return NextResponse.json({
      message: empatheticMessage,
      needs_more_info: false,
      category,
      severity,
      summary,
      urgency_score: urgencyScore,
      department: routing.department,
      portal_name: routing.portal_name,
      steps: routing.steps,
      website: routing.website,
      alternative_links: routing.alternative_links,
      confidence: routing.confidence,
      alternative_departments: routing.alternative_departments,
      escalation_level: routing.escalation_level,
      location_used: location,
    });

  } catch (error) {
    console.error("GROQ ERROR:", error);
    return NextResponse.json({
      message: `Error processing complaint: ${error instanceof Error ? error.message : "Unknown error"}`,
      category: "Other",
      severity: "Low",
      summary: "System error occurred.",
      urgency_score: 1,
      department: "Technical Support",
      next_steps: ["Try again later", "Contact support if issue persists"],
    });
  }
}

function calculateUrgencyScore(message: string, severity: string): number {
  const text = message.toLowerCase();
  let score = 1;

  // Base score from severity
  if (severity === "High") score = 8;
  else if (severity === "Medium") score = 5;
  else score = 2;

  // Adjust based on urgency keywords
  const highUrgencyWords = ["urgent", "emergency", "immediately", "asap", "critical", "life threatening", "dangerous", "hazard", "not working"];
  const mediumUrgencyWords = ["soon", "quickly", "promptly", "delay", "pending", "waiting", "no response", "ignored"];

  if (highUrgencyWords.some(word => text.includes(word))) {
    score = Math.min(10, score + 2);
  } else if (mediumUrgencyWords.some(word => text.includes(word))) {
    score = Math.min(9, score + 1);
  }

  // Time-based urgency
  if (/\d+\s*days?/.test(text) || text.includes("week") || text.includes("month")) {
    score = Math.min(10, score + 1);
  }

  return Math.min(10, Math.max(1, score));
}

function generateEmpatheticMessage(category: string, severity: string, summary: string): string {
  const severityMessages: Record<string, string> = {
    High: "I understand this is urgent and important. Let me help you resolve this quickly.",
    Medium: "I can see this needs attention. Let me guide you through the resolution process.",
    Low: "I'll help you address this concern. Here's what you need to know."
  };

  const base = severityMessages[severity] ?? severityMessages.Low;
  return `${base} Based on your description, this appears to be a ${category.toLowerCase()} issue: ${summary}`;
}
