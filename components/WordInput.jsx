"use client";
import { useEffect, useRef, useState } from "react";

export default function WordInput({ onSubmit, lastLetter, disabled = false }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSubmit(e) {
    e?.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    setBusy(true);
    await onSubmit(trimmed);
    setBusy(false);
    setValue("");
    inputRef.current?.focus();
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 items-center">
      <div className="flex-1">
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={
            lastLetter
              ? `Word starting with "${lastLetter}"`
              : "Start with any word"
          }
          disabled={disabled || busy}
          className="w-full rounded-sm text-black border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-200"
        />
      </div>
      <button
        type="submit"
        disabled={disabled || busy}
        className="px-4 py-2 rounded-lg bg-pink-600 text-white disabled:opacity-60"
      >
        {busy ? "Checking..." : "Submit"}
      </button>
    </form>
  );
}
