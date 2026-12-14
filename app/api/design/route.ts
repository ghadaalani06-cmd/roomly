import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "The design service is not configured yet. Add OPENAI_API_KEY to your server environment." },
      { status: 503 }
    );
  }

  try {
    const form = await request.formData();
    const image = form.get("roomImage");
    if (!(image instanceof File)) {
      return NextResponse.json({ error: "Please upload a room photo." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(image.type)) {
      return NextResponse.json({ error: "Use a JPG, PNG, or WebP image." }, { status: 400 });
    }
    if (image.size === 0 || image.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "The image must be between 1 byte and 8 MB." }, { status: 400 });
    }

    const roomType = String(form.get("roomType") || "Living room").slice(0, 80);
    const style = String(form.get("style") || "Warm minimalism").slice(0, 100);
    const budget = String(form.get("budget") || "Not specified").slice(0, 40);
    const dimensions = String(form.get("dimensions") || "Not provided").slice(0, 100);
    const notes = String(form.get("notes") || "None").slice(0, 1200);

    const bytes = Buffer.from(await image.arrayBuffer());
    const dataUrl = `data:${image.type};base64,${bytes.toString("base64")}`;
    const client = new OpenAI({ apiKey });

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `You are ROOMLY, a thoughtful interior design assistant. Analyze the uploaded room photo and create a useful, achievable design direction. Do not claim to know exact measurements from an image, do not invent products or prices, and clearly flag assumptions.

Room type: ${roomType}
Preferred style: ${style}
Budget: ${budget} AED (user-provided; do not assume it is enough for every suggestion)
Room dimensions: ${dimensions}
User notes: ${notes}

Write a concise, warm, practical response with these sections:
1. WHAT I NOTICE — visible layout, light, existing colors and furniture; mention uncertainty.
2. THE DESIGN DIRECTION — a cohesive concept that respects the requested style.
3. COLOR STORY — 4–5 named colors and where to use them.
4. FURNITURE & MATERIAL IDEAS — practical categories, proportions and finishes; no fabricated SKU claims.
5. THREE EASY WINS — actionable changes, prioritised for impact.
6. BEFORE YOU BUY — measurements and clearances the user should verify.

Use AED when discussing the budget. Keep the advice specific to what is visible, and avoid suggesting structural changes.`
            },
            { type: "input_image", image_url: dataUrl, detail: "auto" }
          ]
        }
      ]
    });

    const design = response.output_text?.trim();
    if (!design) {
      return NextResponse.json({ error: "The AI did not return a design brief. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ design });
  } catch (error) {
    console.error("ROOMLY design request failed:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    if (message.toLowerCase().includes("api key")) {
      return NextResponse.json({ error: "The OpenAI API key was rejected. Check your server configuration." }, { status: 502 });
    }
    return NextResponse.json({ error: "We couldn't analyse this photo right now. Please try again shortly." }, { status: 500 });
  }
}
