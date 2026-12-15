"use client";

import React, { useState } from "react";
import { GraduationCap, Plus, Users } from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { UI_STRINGS } from "@/lib/i18n";
import { CEFRLevel } from "@/types/wordquest";

export default function TeacherPanelPage() {
  const { user, addAssignment } = useWordQuest();
  const t = UI_STRINGS[user.uiLanguage] ?? UI_STRINGS.en;
  const [title, setTitle] = useState("");
  const [type, setType] = useState("50 kelime öğren");
  const [cefr, setCefr] = useState<CEFRLevel>("B1");
  const [targetCount, setTargetCount] = useState(50);
  const [dueDate, setDueDate] = useState("2026-12-25");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addAssignment({
      id: `asg_${Date.now()}`,
      title: title.trim(),
      languageCode: user.activeLanguageCode,
      cefr,
      type,
      targetCount,
      completedCount: 0,
      dueDate,
      assignedBy: "Öğretmen Paneli",
      status: "active",
    });
    setTitle("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-purple-400" />
          {t.teacherTitle}
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Ödev oluşturun, özel kurs müfredatı tanımlayın ve sınıf tamamlama oranlarını canlı izleyin.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-4"
      >
        <h2 className="font-bold text-base flex items-center gap-2">
          <Plus className="w-4 h-4 text-teal-400" /> Yeni Ödev Ata
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ödev adı (ör. YDS B2 Kampı)"
            className="lg:col-span-2 px-3.5 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs"
          >
            <option value="50 kelime öğren">50 kelime öğren</option>
            <option value="20 soruluk quiz çöz">20 soruluk quiz çöz</option>
            <option value="1 paragraf çevir">1 paragraf çevir</option>
            <option value="10 dakika dinleme yap">10 dakika dinleme yap</option>
            <option value="Deneme sınavı tamamla">Deneme sınavı tamamla</option>
          </select>
          <select
            value={cefr}
            onChange={(e) => setCefr(e.target.value as CEFRLevel)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs"
          >
            {["A1", "A2", "B1", "B2", "C1", "C2"].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            value={targetCount}
            onChange={(e) => setTargetCount(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs"
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs"
          />
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold"
          >
            Sınıfa Gönder
          </button>
        </div>
      </form>

      {/* Canlı Sınıf Takip Tablosu */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-4">
        <h2 className="font-bold text-base flex items-center gap-2">
          <Users className="w-4 h-4 text-teal-400" /> Canlı Sınıf İlerleme Raporu
        </h2>
        <div className="space-y-2 text-xs">
          {[
            { name: user.displayName, completed: "18/25", accuracy: "%92", status: "Aktif" },
            { name: "AyseKaya", completed: "25/25", accuracy: "%95", status: "Tamamladı" },
            { name: "MehmetDemir", completed: "14/25", accuracy: "%87", status: "Devam Ediyor" },
          ].map((st) => (
            <div
              key={st.name}
              className="p-3.5 rounded-2xl bg-[var(--bg-muted)] flex items-center justify-between"
            >
              <span className="font-bold">{st.name}</span>
              <span>İlerleme: {st.completed}</span>
              <span>Doğruluk: {st.accuracy}</span>
              <span className="text-teal-400 font-semibold">{st.status}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
