import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();
  const prompt = body?.prompt;
  if (!prompt)
    return NextResponse.json({ error: "Missing prompt" }, { status: 400 });

  const API_KEY = process.env.GEMINI_API_KEY;
  if (!API_KEY)
    return NextResponse.json(
      { error: "GEMINI_API_KEY not set" },
      { status: 500 }
    );

  try {
    const model = "gemini-2.0-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const r = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": API_KEY,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!r.ok) {
      const text = await r.text();
      console.error("Gemini error:", r.status, text);
      return NextResponse.json(
        { error: "Upstream error", details: text },
        { status: 502 }
      );
    }

    const data = await r.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      data?.candidates?.[0]?.content?.[0]?.parts?.[0]?.text ||
      data?.output?.[0]?.content?.[0]?.text ||
      data?.candidates?.[0]?.text ||
      JSON.stringify(data);

    return NextResponse.json({ reply });
  } catch (err: any) {
    console.error("Server error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
