// app/page.jsx

import GameWrapper from "../../components/GameWrapper";
export default function Page() {
  return (
    <div className="bg-black text-slate-200 rounded-2xl shadow p-6">
      <h1 className="text-2xl font-semibold mb-4"> Multiplayer Shiritori Game </h1>
      <p className="text-sm text-gray-100 mb-6">
        Players share the same screen. Words must be at least 4 letters and start with the
        last letter of the previous word. Dictionary validated via dictionaryapi.dev.
      </p>

      <GameWrapper />
    </div>
  );
}
