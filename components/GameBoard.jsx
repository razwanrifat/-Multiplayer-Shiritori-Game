"use client";

import { useEffect, useState } from "react";
import Timer from "./Timers";
import WordInput from "./WordInput";
import WordHistory from "./WordHistory";

const DEFAULT_PLAYERS = [
  { id: 1, name: "Player 1", score: 0 },
  { id: 2, name: "Player 2", score: 0 },
];

const STORAGE_KEY = "shiritori_game_v1";
const TURN_TIME_MS = 20000;

export default function GameBoard() {
  const [players, setPlayers] = useState(DEFAULT_PLAYERS);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState(null);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.players && parsed?.history) {
          setPlayers(parsed.players);
          setHistory(parsed.history);
          setCurrentPlayerIndex(parsed.currentPlayerIndex ?? 0);
        }
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ players, history, currentPlayerIndex })
    );
  }, [players, history, currentPlayerIndex]);

  const lastWord = history.length > 0 ? history[history.length - 1] : null;

  function validateStructure(word) {
    const w = word.trim().toLowerCase();
    if (w.length < 4) return { ok: false, reason: "min_length" };
    if (history.includes(w)) return { ok: false, reason: "repeated" };
    if (lastWord) {
      const lastChar = lastWord[lastWord.length - 1];
      if (w[0] !== lastChar) return { ok: false, reason: "starts_with" };
    }
    return { ok: true };
  }

  async function checkWord(word) {
    setMessage(null);
    setIsChecking(true);

    const st = validateStructure(word);
    if (!st.ok) {
      setIsChecking(false);
      switch (st.reason) {
        case "min_length":
          setMessage("Word must be at least 4 letters.");
          break;
        case "repeated":
          setMessage("This word was already used.");
          break;
        case "starts_with":
          setMessage(`Word must start with "${lastWord?.slice(-1)}"`);
          break;
        default:
          setMessage("Invalid word.");
      }
      return false;
    }

    try {
      const res = await fetch("/api/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: word.trim().toLowerCase() }),
      });
      const data = await res.json();
      if (data.ok) {
        return { ok: true, definition: data.definition };
      } else {
        setMessage("Word not found in dictionary.");
        return false;
      }
    } catch (err) {
      console.error(err);
      setMessage("Server validation failed.");
      return false;
    } finally {
      setIsChecking(false);
    }
  }

  async function handleSubmitWord(word) {
    setMessage(null);
    const result = await checkWord(word);
    if (result && result.ok) {
      const normalized = word.trim().toLowerCase();
      setHistory((prev) => [...prev, normalized]);
      setPlayers((prev) =>
        prev.map((p, idx) =>
          idx === currentPlayerIndex ? { ...p, score: p.score + 1 } : p
        )
      );
      setMessage(`Correct — ${((result.definition || "")).slice(0, 120)}`);
      setCurrentPlayerIndex((i) => (i + 1) % players.length);
      return true;
    } else {
      setPlayers((prev) =>
        prev.map((p, idx) =>
          idx === currentPlayerIndex ? { ...p, score: p.score - 1 } : p
        )
      );
      setCurrentPlayerIndex((i) => (i + 1) % players.length);
      return false;
    }
  }

  function handleTimeout() {
    setMessage("Time's up!");
    setPlayers((prev) =>
      prev.map((p, idx) =>
        idx === currentPlayerIndex ? { ...p, score: p.score - 1 } : p
      )
    );
    setCurrentPlayerIndex((i) => (i + 1) % players.length);
  }

  function resetGame() {
    if (!confirm("Reset game and clear history?")) return;
    setHistory([]);
    setPlayers(DEFAULT_PLAYERS);
    setCurrentPlayerIndex(0);
    setMessage(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Players & Inputs */}
      <div className="grid grid-cols-2 gap-6">
        {players.map((p, idx) => (
          <div
            key={p.id}
            className={`p-6 rounded-xl shadow-lg border transition ${
              idx === currentPlayerIndex
                ? "border-indigo-500 bg-indigo-50 shadow-2xl"
                : "border-pink-700 bg-white"
            }`}
          >
            <div className="flex justify-between items-center mb-4">
              <div>
                <div className="text-sm text-black uppercase tracking-wider">
                  Player
                </div>
                <div className="text-2xl text-gray-900 font-bold">{p.name}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-black uppercase tracking-wider">
                  Score
                </div>
                <div className="text-2xl font-extrabold text-pink-600">
                  {p.score}
                </div>
              </div>
            </div>

            {/* Timer */}
            {idx === currentPlayerIndex && (
              <div className="mb-4">
                <Timer
                  key={history.length + currentPlayerIndex}
                  durationMs={TURN_TIME_MS}
                  onTimeout={handleTimeout}
                />
              </div>
            )}

            {/* Input per player */}
            {idx === currentPlayerIndex && (
              <WordInput
                disabled={isChecking}
                lastLetter={lastWord ? lastWord[lastWord.length - 1] : null}
                onSubmit={handleSubmitWord}
              />
            )}
          </div>
        ))}
      </div>

      {/* Message */}
      {message && (
        <div className="mb-4 p-3 rounded-lg bg-yellow-100 text-yellow-800 border border-yellow-200 shadow-sm">
          {message}
        </div>
      )}

      {/* Word history */}
      <div className="bg-gray-50 p-4 rounded-lg shadow-inner">
        <WordHistory words={history} />
      </div>

      {/* Actions */}
      <div className="flex gap-3 mt-6 justify-end">
        <button
          onClick={resetGame}
          className="px-5 py-2 rounded-lg border text-sm font-medium text-white hover:text-black hover:bg-pink-600 transition"
        >
          Reset
        </button>
        <button
          onClick={() => {
            setPlayers((prev) => [...prev].reverse());
            setCurrentPlayerIndex(
              (i) => (players.length - 1 - i + players.length) % players.length
            );
          }}
          className="px-5 py-2 rounded-lg bg-pink-600 text-white font-medium hover:bg-pink-700 transition"
        >
          Swap sides
        </button>
      </div>
    </div>
  );
}
