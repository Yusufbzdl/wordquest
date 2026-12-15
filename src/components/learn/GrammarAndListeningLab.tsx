"use client";

import React, { useState } from "react";
import { BookOpen, Headphones, Volume2 } from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { speakText } from "@/lib/speech";

const GRAMMAR_TOPICS = [
  {
    id: "tenses",
    title: "Zamanlar (Present Perfect vs Past Simple)",
    summary:
      "Past Simple belirli bir geçmiş zamanda bitmiş olayları; Present Perfect ise etkisi süren veya zamanı belirsiz deneyimleri anlatır.",
    example: "I lived in Izmir in 2020. / I have lived in Istanbul for 5 years.",
    quiz: {
      prompt: "She ____ her keys yesterday, so she couldn't enter.",
      options: ["lost", "has lost", "loses"],
      correct: 0,
    },
  },
  {
    id: "prepositions",
    title: "Edatlar (Prepositions: in / on / at / despite)",
    summary:
      "'Despite' ve 'in spite of' isim öbekleriyle kullanılır; 'although' ise tam cümle alır.",
    example: "Despite the heavy rain, we arrived on time.",
    quiz: {
      prompt: "____ being tired, he finished the translation.",
      options: ["Although", "Despite", "Because"],
      correct: 1,
    },
  },
];

const VERB_CONJUGATIONS = [
  { verb: "To Go", present: "go / goes", past: "went", participle: "gone", future: "will go" },
  { verb: "To Take", present: "take / takes", past: "took", participle: "taken", future: "will take" },
  { verb: "To Write", present: "write / writes", past: "wrote", participle: "written", future: "will write" },
  { verb: "To Achieve", present: "achieve / achieves", past: "achieved", participle: "achieved", future: "will achieve" },
];

const IDIOMS = [
  { idiom: "Break the ice", meaning: "Ortamın gerginliğini/soğukluğunu kırmak", level: "B1" },
  { idiom: "Hit the nail on the head", meaning: "Tam isabet ettirmek, doğru noktaya parmak basmak", level: "B2" },
  { idiom: "Once in a blue moon", meaning: "Kırk yılda bir, çok nadiren", level: "B1" },
];

export function GrammarLab() {
  const { addXPAndCoins, updateSkill } = useWordQuest();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const topic = GRAMMAR_TOPICS[selectedIdx];

  return (
    <div className="space-y-6">
      <div className="wq-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {GRAMMAR_TOPICS.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSelectedIdx(i);
                setAnswer(null);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                selectedIdx === i
                  ? "bg-teal-500 text-white border-teal-500"
                  : "bg-[var(--bg-muted)] border-[var(--border-color)]"
              }`}
            >
              {t.title}
            </button>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-[var(--bg-muted)] space-y-2">
          <h3 className="font-bold text-base flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-teal-400" /> {topic.title}
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">{topic.summary}</p>
          <p className="text-xs italic text-teal-400">{topic.example}</p>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-semibold">{topic.quiz.prompt}</div>
          <div className="flex flex-wrap gap-2">
            {topic.quiz.options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setAnswer(idx);
                  if (idx === topic.quiz.correct) {
                    addXPAndCoins(20, 8);
                    updateSkill("grammar", 4);
                  }
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                  answer === idx
                    ? idx === topic.quiz.correct
                      ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                      : "bg-rose-500/20 border-rose-500 text-rose-400"
                    : "bg-[var(--bg-muted)] border-[var(--border-color)]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Fiil Çekim Merkezi & Deyimler */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="wq-card rounded-3xl p-6 space-y-3">
          <h3 className="font-bold text-base">Fiil Çekim Merkezi</h3>
          <div className="space-y-2 text-xs">
            {VERB_CONJUGATIONS.map((v) => (
              <div
                key={v.verb}
                className="p-3 rounded-xl bg-[var(--bg-muted)] grid grid-cols-4 gap-2"
              >
                <strong className="text-teal-400">{v.verb}</strong>
                <span>{v.present}</span>
                <span>{v.past}</span>
                <span>{v.participle}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="wq-card rounded-3xl p-6 space-y-3">
          <h3 className="font-bold text-base">Deyimler ve Atasözleri</h3>
          <div className="space-y-2 text-xs">
            {IDIOMS.map((item) => (
              <div key={item.idiom} className="p-3 rounded-xl bg-[var(--bg-muted)]">
                <div className="flex justify-between font-bold">
                  <span>{item.idiom}</span>
                  <span className="text-purple-400">{item.level}</span>
                </div>
                <div className="text-[var(--text-secondary)] mt-1">{item.meaning}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ListeningLab() {
  const { user, addXPAndCoins, updateSkill } = useWordQuest();
  const [showTranscript, setShowTranscript] = useState(false);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);

  const story =
    "Yesterday morning, I arrived at the airport two hours before my departure. Even though the terminal was crowded, the check-in process was smooth and fast.";

  return (
    <div className="wq-card rounded-3xl p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Headphones className="w-5 h-5 text-blue-400" />
            Dinleme Merkezi & Hikâye Kütüphanesi (B1)
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Farklı hızlarda dinle, transkripti kontrol et ve anlama sorusunu yanıtla.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => speakText(story, user.activeLanguageCode, 0.75)}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-muted)] text-xs font-bold inline-flex items-center gap-1"
          >
            <Volume2 className="w-3.5 h-3.5 text-teal-400" /> 0.75x Yavaş
          </button>
          <button
            type="button"
            onClick={() => speakText(story, user.activeLanguageCode, 1)}
            className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1"
          >
            <Volume2 className="w-3.5 h-3.5" /> 1.0x Normal
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowTranscript((s) => !s)}
        className="text-xs font-bold text-teal-400 underline"
      >
        {showTranscript ? "Transkripti Gizle" : "Transkripti Göster"}
      </button>

      {showTranscript && (
        <div className="p-4 rounded-2xl bg-[var(--bg-muted)] text-sm italic">
          {story}
        </div>
      )}

      <div className="space-y-2.5">
        <div className="text-sm font-bold">
          Anlama Sorusu: Havalimanındaki check-in süreci nasıldı?
        </div>
        <div className="grid sm:grid-cols-3 gap-2">
          {[
            "Çok yavaş ve karmaşıktı",
            "Kalabalığa rağmen sorunsuz ve hızlıydı",
            "Uçuş iptal edildiği için yapılmadı",
          ].map((opt, idx) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                setSelectedAns(idx);
                if (idx === 1) {
                  addXPAndCoins(25, 10);
                  updateSkill("listening", 5);
                }
              }}
              className={`p-3 rounded-xl text-xs font-semibold border text-left ${
                selectedAns === idx
                  ? idx === 1
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-400"
                    : "bg-rose-500/20 border-rose-500 text-rose-400"
                  : "bg-[var(--bg-muted)] border-[var(--border-color)]"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
