"use client";

import { useEffect, useState, useRef } from "react";
export default function Timer({ durationMs, onTimeout }) {
  const [remaining, setRemaining] = useState(durationMs);
  const startRef = useRef(Date.now());

  useEffect(() => {
    startRef.current = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startRef.current;
      setRemaining(Math.max(durationMs - elapsed, 0));
    };
    const t = setInterval(tick, 200);
    tick();
    return () => clearInterval(t);
  }, [durationMs]);

  useEffect(() => {
    if (remaining <= 0) {
      onTimeout();
    }
  }, [remaining, onTimeout]);

  const pct = Math.round((remaining / durationMs) * 100);
  const seconds = Math.ceil(remaining / 1000);

  return (
    <div className="flex items-center gap-3">
      <div className="w-36 h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-pink-600 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="text-sm text-gray-600">{seconds}s</div>
    </div>
  );
}
