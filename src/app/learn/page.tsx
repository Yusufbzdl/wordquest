"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { VocabCardsLab } from "@/components/learn/VocabCardsLab";
import { QuizAndExamsLab } from "@/components/learn/QuizAndExamsLab";
import {
  AITeacherLab,
  NotebookAndGrammarLab,
  ParagraphLab,
  SpeakingLab,
  TravelModeLab,
} from "@/components/learn/SkillsAndAILab";

type LearnTab =
  | "cards"
  | "quiz"
  | "exams"
  | "paragraph"
  | "speaking"
  | "travel"
  | "notebook"
  | "ai";

const TABS: { id: LearnTab; label: string }[] = [
  { id: "cards", label: "Kelime Akademisi" },
  { id: "quiz", label: "Quiz Sistemi" },
  { id: "exams", label: "Sınav Merkezi" },
  { id: "paragraph", label: "Paragraf & Çeviri" },
  { id: "speaking", label: "Konuşma Lab" },
  { id: "travel", label: "Seyahat Modu" },
  { id: "notebook", label: "Sözlük & Import" },
  { id: "ai", label: "AI Öğretmen" },
];

function LearnPageInner() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as LearnTab) || "cards";
  const [activeTab, setActiveTab] = useState<LearnTab>(
    TABS.some((t) => t.id === initialTab) ? initialTab : "cards"
  );

  useEffect(() => {
    const q = searchParams.get("tab") as LearnTab | null;
    if (q && TABS.some((t) => t.id === q)) {
      setActiveTab(q);
    }
  }, [searchParams]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Öğrenme ve Sınav Merkezi</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Kelime Akademisi, Quizler, Sınav Merkezi, Paragraf Çevirisi, Telaffuz Laboratuvarı, Seyahat Modu ve AI Öğretmen tek merkezde.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 pb-2 border-b border-[var(--border-color)]">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === t.id
                ? "bg-gradient-to-r from-teal-500 to-blue-600 text-white shadow"
                : "bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "cards" && <VocabCardsLab />}
      {activeTab === "quiz" && <QuizAndExamsLab mode="quiz" />}
      {activeTab === "exams" && <QuizAndExamsLab mode="exams" />}
      {activeTab === "paragraph" && <ParagraphLab />}
      {activeTab === "speaking" && <SpeakingLab />}
      {activeTab === "travel" && <TravelModeLab />}
      {activeTab === "notebook" && <NotebookAndGrammarLab />}
      {activeTab === "ai" && <AITeacherLab />}
    </div>
  );
}

export default function LearnPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm">Yükleniyor...</div>}>
      <LearnPageInner />
    </Suspense>
  );
}
