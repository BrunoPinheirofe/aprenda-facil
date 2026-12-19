"use client";

import { useState } from "react";
import { Plus, RotateCcw } from "lucide-react";

export interface CardItem {
  id: number;
  source: "base" | "user";
  trackId: string;
  front: string;
  back: string;
  tags: string[];
  interval: number;
  repetitions: number;
  dueAt: string;
}

const qualityButtons = [
  { q: 1, label: "Errei", style: "border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25" },
  { q: 3, label: "Difícil", style: "border-amber-500/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25" },
  { q: 4, label: "Bom", style: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25" },
  { q: 5, label: "Fácil", style: "border-sky-500/40 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25" },
];

export function FlashcardReviewer({ initialCards }: { initialCards: CardItem[] }) {
  const [cards, setCards] = useState<CardItem[]>(initialCards);
  const [showBack, setShowBack] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [newTrack, setNewTrack] = useState("tdd");
  const [newFront, setNewFront] = useState("");
  const [newBack, setNewBack] = useState("");
  const [showForm, setShowForm] = useState(false);

  const now = Date.now();
  const dueCards = cards.filter((c) => new Date(c.dueAt).getTime() <= now);
  const currentCard = dueCards[0] ?? null;

  async function handleReview(quality: number) {
    if (!currentCard) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/flashcards/${currentCard.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quality }),
      });
      if (!res.ok) return;
      const { card } = await res.json();
      setCards((prev) =>
        prev.map((c) => (c.id === card.id ? { ...card, dueAt: card.dueAt } : c))
      );
      setShowBack(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    const res = await fetch("/api/flashcards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        trackId: newTrack,
        front: newFront.trim(),
        back: newBack.trim(),
        tags: [newTrack, "pessoal"],
      }),
    });
    if (!res.ok) return;
    const { card } = await res.json();
    setCards((prev) => [card, ...prev]);
    setNewFront("");
    setNewBack("");
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="text-sm text-slate-400">
          {dueCards.length} card(s) pendente(s) · {cards.length} no total
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          Novo card pessoal
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-4"
        >
          <div className="flex items-center gap-3">
            <label className="text-xs text-slate-400">Trilha:</label>
            <select
              value={newTrack}
              onChange={(e) => setNewTrack(e.target.value)}
              className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
            >
              <option value="tdd">TDD</option>
              <option value="solid">SOLID</option>
            </select>
          </div>
          <input
            type="text"
            placeholder="Pergunta (frente do card)"
            value={newFront}
            onChange={(e) => setNewFront(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            required
          />
          <textarea
            placeholder="Resposta objetiva (verso do card)"
            value={newBack}
            onChange={(e) => setNewBack(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            required
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white"
            >
              Salvar card
            </button>
          </div>
        </form>
      )}

      {currentCard ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 min-h-[280px] flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-4">
              <span className="uppercase tracking-wider font-medium text-sky-400">
                {currentCard.trackId} · {currentCard.source === "base" ? "Base" : "Pessoal"}
              </span>
              <span>Intervalo atual: {currentCard.interval} dia(s)</span>
            </div>

            <div className="text-xl font-medium text-white leading-relaxed">
              {currentCard.front}
            </div>

            {showBack && (
              <div className="mt-6 pt-6 border-t border-slate-800 text-sm leading-relaxed text-slate-200">
                {currentCard.back}
              </div>
            )}
          </div>

          <div>
            {!showBack ? (
              <button
                type="button"
                onClick={() => setShowBack(true)}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-medium text-white transition-colors"
              >
                Mostrar resposta
              </button>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {qualityButtons.map((btn) => (
                  <button
                    key={btn.q}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleReview(btn.q)}
                    className={`py-2.5 rounded-lg border text-sm font-medium transition-colors disabled:opacity-50 ${btn.style}`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-10 text-center space-y-2">
          <RotateCcw className="h-8 w-8 text-emerald-400 mx-auto" />
          <div className="text-lg font-semibold text-white">
            Revisões em dia!
          </div>
          <p className="text-sm text-slate-400">
            Todos os flashcards pendentes já foram revisados. Crie um novo card pessoal ou pratique mais um kata.
          </p>
        </div>
      )}
    </div>
  );
}
