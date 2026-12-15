"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { VocabCardsLab } from "@/components/learn/VocabCardsLab";
import { useWordQuest } from "@/context/WordQuestContext";
import { UI_STRINGS } from "@/lib/i18n";
import { QuizAndExamsLab } from "@/components/learn/QuizAndExamsLab";
import {
  AITeacherLab,
  NotebookAndGrammarLab,
  ParagraphLab,
  SpeakingLab,
  TravelModeLab,
} from "@/components/learn/SkillsAndAILab";
import {
  GrammarLab,
  ListeningLab,
} from "@/components/learn/GrammarAndListeningLab";
import { VisualAndCameraLab } from "@/components/learn/VisualAndCameraLab";

type LearnTab =
  | "cards"
  | "quiz"
  | "exams"
  | "grammar"
  | "listening"
  | "visual"
  | "paragraph"
  | "speaking"
  | "travel"
  | "notebook"
  | "ai";

const TABS: { id: LearnTab; label: string }[] = [
  { id: "cards", label: "Kelime Akademisi" },
  { id: "quiz", label: "Quiz Sistemi" },
  { id: "exams", label: "Sınav Merkezi" },
  { id: "grammar", label: "Dil Bilgisi & Fiiller" },
  { id: "listening", label: "Dinleme & Hikâye" },
  { id: "visual", label: "Görsel & Kamera" },
  { id: "paragraph", label: "Paragraf & Çeviri" },
  { id: "speaking", label: "Konuşma Lab" },
  { id: "travel", label: "Seyahat Modu" },
  { id: "notebook", label: "Sözlük & Import" },
  { id: "ai", label: "AI Öğretmen" },
];

function LearnPageInner() {
  const { user } = useWordQuest();
  const t = UI_STRINGS[user.uiLanguage] ?? UI_STRINGS.en;
  const searchParams = useSearchParams();

  const tabs: { id: LearnTab; label: string }[] = [
    { id: "cards", label: t.tabCards },
    { id: "quiz", label: t.tabQuiz },
    { id: "exams", label: t.tabExams },
    { id: "grammar", label: t.tabGrammar },
    { id: "listening", label: t.tabListening },
    { id: "visual", label: "Visual & Camera" },
    { id: "paragraph", label: t.tabParagraph },
    { id: "speaking", label: t.tabSpeaking },
    { id: "travel", label: t.tabTravel },
    { id: "notebook", label: t.tabNotebook },
    { id: "ai", label: t.tabAI },
  ];

  const rawTab = searchParams.get("tab") as LearnTab | null;
  const resolvedInitial =
    rawTab && tabs.some((tb) => tb.id === rawTab) ? rawTab : "cards";
  const [activeTab, setActiveTab] = useState<LearnTab>(resolvedInitial);

  useEffect(() => {
    const q = searchParams.get("tab") as LearnTab | null;
    if (q && TABS.some((tb) => tb.id === q)) {
      setActiveTab(q);
    }
  }, [searchParams]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">{t.learnCenterTitle}</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          {t.learnCenterDesc}
        </p>
      </div>

      <div className="flex flex-wrap gap-2 pb-2 border-b border-[var(--border-color)]">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setActiveTab(tb.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === tb.id
                ? "bg-gradient-to-r from-teal-500 to-blue-600 text-white shadow"
                : "bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {activeTab === "cards" && <VocabCardsLab />}
      {activeTab === "quiz" && <QuizAndExamsLab mode="quiz" />}
      {activeTab === "exams" && <QuizAndExamsLab mode="exams" />}
      {activeTab === "grammar" && <GrammarLab />}
      {activeTab === "listening" && <ListeningLab />}
      {activeTab === "visual" && <VisualAndCameraLab />}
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
