// components/WordHistory.jsx
"use client";

export default function WordHistory({ words }) {
  return (
    <div>
      <div className="text-sm text-gray-500 mb-2">Word history</div>
      <div className="flex flex-wrap gap-2">
        {words.length === 0 ? (
          <div className="text-sm text-gray-400">No words yet</div>
        ) : (
          words.map((w, i) => (
            <div key={i} className="px-3 py-1 rounded-full border bg-white text-sm text-gray-800">
              {w}
            </div>
          ))
        )}
      </div>
    </div>
  );
}