import { NextResponse } from "next/server";
import { generateComplaint } from "@/src/services/aiService";
import { getRoutingForCategory } from "@/src/services/routingService";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      category?: string;
      summary?: string;
      details?: string;
    };

    const category = (body.category ?? "").trim();
    const summary = (body.summary ?? "").trim();
    const details = (body.details ?? "").trim();

    if (!category || !summary || !details) {
      return NextResponse.json(
        {
          ok: false,
          error: "Missing required fields: category, summary, details",
        },
        { status: 400 },
      );
    }

    const draft = await generateComplaint({ category, summary, details });
    const routing = getRoutingForCategory(category);

    return NextResponse.json({
      ok: true,
      subject: draft.subject,
      complaint_text: draft.complaint_text,
      authority: routing.department,
      reason: routing.reason,
      next_steps: routing.next_steps,
    });
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        error:
          e instanceof Error
            ? e.message
            : "AI service temporarily unavailable. Please try again.",
      },
      { status: 503 },
    );
  }
}

