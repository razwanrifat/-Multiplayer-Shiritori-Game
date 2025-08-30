import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { word } = await req.json();
    if (!word || typeof word !== "string") {
      return NextResponse.json({ ok: false, reason: "invalid_payload" }, { status: 400 });
    }
    const normalized = word.trim().toLowerCase();

    const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(
      normalized
    )}`;

    const res = await fetch(url);
    if (!res.ok) {
      return NextResponse.json({ ok: false, reason: "not_found" }, { status: 200 });
    }
    const data = await res.json();

    if (Array.isArray(data) && data.length > 0) {
      const meaning = data[0]?.meanings?.[0]?.definitions?.[0]?.definition ?? null;
      return NextResponse.json({ ok: true, definition: meaning }, { status: 200 });
    }
    return NextResponse.json({ ok: false, reason: "no_data" }, { status: 200 });
  } catch (err) {
    console.error("validate err", err);
    return NextResponse.json({ ok: false, reason: "server_error" }, { status: 500 });
  }
}