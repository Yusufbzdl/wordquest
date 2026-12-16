"use client";

import React, { useState } from "react";
import {
  Award,
  Calendar,
  CheckCircle2,
  Crown,
  Download,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { COSMETIC_STORE, SUPPORTED_LANGUAGES } from "@/data/wordquestData";
import {
  calculateGeneralCEFR,
  calculateWordCEFR,
  getVerifiedWordCount,
} from "@/lib/algorithms";
import { UI_STRINGS } from "@/lib/i18n";

export default function ProfilePage() {
  const {
    user,
    activeLanguageProfile,
    buyCosmetic,
    equipCosmetic,
    toggleVacationMode,
    togglePremiumDemo,
    completeAssignmentProgress,
    exportUserData,
    resetAllData,
  } = useWordQuest();
  const t = UI_STRINGS[user.uiLanguage] ?? UI_STRINGS.en;
  const isTr = user.uiLanguage === "tr";

  const [storeMsg, setStoreMsg] = useState<string | null>(null);
  const [targetCEFRGoal, setTargetCEFRGoal] = useState("B2 (3 Ay)");
  const [reminderTime, setReminderTime] = useState("20:00");

  const verifiedWords = getVerifiedWordCount(user, user.activeLanguageCode);
  const wordCEFR = calculateWordCEFR(verifiedWords);
  const generalCEFR = calculateGeneralCEFR(
    verifiedWords,
    activeLanguageProfile.skills
  );

  const handleDownloadGDPR = () => {
    const blob = new Blob([exportUserData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wordquest-kvkk-export.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Kullanıcı Profil Kartı & Çift Göstergeli Seviye (Bölüm 11) */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500/30 to-purple-500/30 border-2 border-teal-400 flex items-center justify-center text-3xl relative">
              {user.equippedAvatar}
              <span className="absolute -top-2 -right-2 text-lg">
                {user.equippedFrame}
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-extrabold">{user.displayName}</h1>
              <div className="text-xs text-[var(--text-secondary)]">
                @{user.username} · {user.totalXP} XP · 🪙 {user.totalCoins} Coin
              </div>
              <div className="flex flex-wrap gap-2 mt-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-full bg-teal-500/15 text-teal-400 font-bold">
                  {isTr ? "Kelime Seviyesi" : "Vocab Level"}: {wordCEFR} ({verifiedWords})
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-400 font-bold">
                  {isTr ? "Genel Dil Seviyesi" : "General Level"}: {generalCEFR.level} (%{generalCEFR.compositeScore})
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={toggleVacationMode}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border ${
                user.vacationMode
                  ? "bg-amber-500/20 border-amber-400 text-amber-300"
                  : "bg-[var(--bg-muted)] border-[var(--border-color)]"
              }`}
            >
              {user.vacationMode ? "Tatil Modu Aktif 🏖️" : "Planlı Tatil Günü"}
            </button>
            <button
              type="button"
              onClick={togglePremiumDemo}
              className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                user.isPremium
                  ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white"
                  : "bg-[var(--bg-muted)] border border-[var(--border-color)]"
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              {user.isPremium ? "Premium Aktif" : "Ücretsiz Plan (Demo Geçiş)"}
            </button>
          </div>
        </div>

        {/* 5 Beceri Çubuğu */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6">
          {[
            { label: isTr ? "Okuma" : "Reading", val: activeLanguageProfile.skills.reading },
            { label: isTr ? "Dinleme" : "Listening", val: activeLanguageProfile.skills.listening },
            { label: isTr ? "Yazma" : "Writing", val: activeLanguageProfile.skills.writing },
            { label: isTr ? "Konuşma" : "Speaking", val: activeLanguageProfile.skills.speaking },
            { label: isTr ? "Dil Bilgisi" : "Grammar", val: activeLanguageProfile.skills.grammar },
          ].map((sk) => (
            <div key={sk.label} className="p-3 rounded-2xl bg-[var(--bg-muted)]">
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span>{sk.label}</span>
                <span>%{sk.val}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[var(--bg-card)] overflow-hidden">
                <div
                  className="h-full bg-teal-400"
                  style={{ width: `${sk.val}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dillerim & Öğrenme Takvimi (Bölüm 16 & Modül 7) */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-3">
          <h2 className="font-bold text-base">{t.profileMyLangs}</h2>
          {user.languages.map((l) => {
            const info = SUPPORTED_LANGUAGES.find((s) => s.code === l.languageCode);
            return (
              <div
                key={l.languageCode}
                className="p-3.5 rounded-2xl bg-[var(--bg-muted)] flex items-center justify-between text-sm"
              >
                <div>
                  <span className="mr-2">{info?.flag}</span>
                  <strong>{info?.nameTr ?? l.languageCode}</strong>
                  <span className="text-xs text-[var(--text-secondary)] ml-2">
                    ({l.role === "primary" ? "Ana Dil" : "İkinci Dil"})
                  </span>
                </div>
                <div className="text-xs font-bold text-teal-400">
                  {l.xp} XP · {l.todayLearnedWords}/{l.dailyGoalWords} kelime
                </div>
              </div>
            );
          })}
        </section>

        <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-3">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Calendar className="w-4 h-4 text-orange-400" />
            {t.profileCalendar} ({user.longestStreak} {t.streakDaysLabel})
          </h2>
          <div className="grid grid-cols-7 gap-2 text-center text-xs">
            {user.studyHistory.map((h) => (
              <div
                key={h.date}
                className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30"
              >
                <div className="font-bold">{h.date.slice(5)}</div>
                <div className="text-[10px] text-emerald-400">{h.words} kel</div>
                <div className="text-[10px] text-[var(--text-secondary)]">{h.minutes} dk</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            {user.unlockedAchievements.map((ach) => (
              <span
                key={ach}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 text-xs font-semibold"
              >
                <Award className="w-3.5 h-3.5" /> {ach}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Ödevlerim (Bölüm 15) */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-3">
        <h2 className="font-bold text-base">{t.profileAssignments}</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {user.assignments.map((a) => (
            <div
              key={a.id}
              className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] flex items-center justify-between gap-3"
            >
              <div>
                <div className="font-bold text-sm">{a.title}</div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {a.assignedBy} · Son Teslim: {a.dueDate} · {a.completedCount}/
                  {a.targetCount}
                </div>
              </div>
              {a.status === "completed" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <button
                  type="button"
                  onClick={() => completeAssignmentProgress(a.id, 5)}
                  className="px-3 py-1.5 rounded-xl bg-teal-500 text-white text-xs font-bold shrink-0"
                >
                  İlerlet
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Kozmetik Mağaza (Bölüm 23) */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-purple-400" />
              {t.profileStore} (🪙 {user.totalCoins})
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Temel kelime öğrenme, sınav hazırlığı ve yarışmalar asla ücretli duvarın arkasına konulmaz.
            </p>
          </div>
          {storeMsg && (
            <span className="text-xs font-semibold text-teal-400">{storeMsg}</span>
          )}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {COSMETIC_STORE.map((item) => {
            const owned = user.ownedCosmetics.includes(item.id);
            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)] flex flex-col justify-between"
              >
                <div>
                  <div className="text-3xl">{item.preview}</div>
                  <div className="font-bold text-sm mt-2">{item.name}</div>
                  <div className="text-xs text-[var(--text-secondary)] mt-1">
                    {item.description}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400">
                    🪙 {item.priceCoins}
                  </span>
                  {owned ? (
                    <button
                      type="button"
                      onClick={() => {
                        equipCosmetic(item);
                        setStoreMsg(`${item.name} kuşandı!`);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-bold"
                    >
                      Kuşan
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const ok = buyCosmetic(item);
                        setStoreMsg(
                          ok
                            ? `${item.name} satın alındı!`
                            : "Yetersiz coin! Öğrenerek coin kazanabilirsin."
                        );
                      }}
                      className="px-3 py-1.5 rounded-xl bg-purple-600 text-white text-xs font-bold"
                    >
                      Satın Al
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7 Başarım Kategorisi (Bölüm 16) */}
      <section className="wq-card rounded-3xl p-6 space-y-3">
        <h2 className="font-bold text-base">
          {isTr ? "Başarım Koleksiyonu (7 Kategori)" : "Achievement Collection (7 Categories)"}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
          {[
            { cat: isTr ? "Kelime" : "Vocab", badge: "İlk 100", unlocked: true },
            { cat: isTr ? "Seri" : "Streak", badge: "Ateş – 7 Gün", unlocked: true },
            { cat: isTr ? "Oyun" : "Game", badge: "Şampiyon", unlocked: false },
            { cat: isTr ? "Seviye" : "Level", badge: "Poliglot", unlocked: user.languages.length >= 2 },
            { cat: isTr ? "Sınav" : "Exam", badge: "Hızlı", unlocked: false },
            { cat: isTr ? "Sosyal" : "Social", badge: "Takım", unlocked: true },
            { cat: isTr ? "Gizli" : "Secret", badge: "Gece Kuşu", unlocked: false },
          ].map((b) => (
            <div
              key={b.cat}
              className={`p-3 rounded-2xl border text-center ${
                b.unlocked
                  ? "bg-amber-500/15 border-amber-400/40 text-amber-400"
                  : "bg-[var(--bg-muted)] border-[var(--border-color)] opacity-60"
              }`}
            >
              <div className="font-bold">{b.cat}</div>
              <div className="text-[11px] mt-1">{b.badge}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 10 Ana Ekran Widget Tasarımı (Bölüm 14) */}
      <section className="wq-card rounded-3xl p-6 space-y-3">
        <h2 className="font-bold text-base">
          {isTr
            ? "Ana Ekran Widget Sistemi (iOS & Android — 10 Tasarım)"
            : "Home Screen Widgets (iOS & Android — 10 Designs)"}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
          {[
            { title: "1. Günün Kelimesi", val: "Opportunity" },
            { title: "2. Günlük Hedef", val: `${activeLanguageProfile.todayLearnedWords}/${activeLanguageProfile.dailyGoalWords}` },
            { title: "3. Seri Sayacı", val: `🔥 ${user.streakDays} Gün` },
            { title: "4. Öğrenilecekler", val: "15 Tekrar" },
            { title: "5. Rastgele Kart", val: "Resilient" },
            { title: "6. Hızlı Quiz", val: "⚡ Başlat" },
            { title: "7. Sınava Kalan", val: "YDS · 42 Gün" },
            { title: "8. Haftalık Özet", val: "+144 Kelime" },
            { title: "9. Hatırlatıcı", val: `🔔 ${reminderTime}` },
            { title: "10. Gizle/Aç Kart", val: "Dokun & Gör" },
          ].map((w) => (
            <div
              key={w.title}
              className="p-3 rounded-2xl bg-gradient-to-br from-[#0f1a36] to-[#1e1b4b] text-white border border-indigo-500/30"
            >
              <div className="text-[10px] text-teal-300 font-bold">{w.title}</div>
              <div className="font-extrabold text-sm mt-1">{w.val}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Hedef Belirleme & Akıllı Hatırlatma (Modül 8 & 17) */}
      <section className="wq-card rounded-3xl p-6 grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <h3 className="font-bold text-sm">🎯 Hedef Belirleme (Kilometre Taşları)</h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Zaman bazlı dil seviyesi hedefini seç:
          </p>
          <select
            value={targetCEFRGoal}
            onChange={(e) => setTargetCEFRGoal(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs font-bold"
          >
            <option value="B1 (2 Ay)">2 Ayda B1 Seviyesi</option>
            <option value="B2 (3 Ay)">3 Ayda B2 Seviyesi</option>
            <option value="C1 (6 Ay)">6 Ayda C1 Akademik Seviye</option>
          </select>
        </div>
        <div className="space-y-2">
          <h3 className="font-bold text-sm">🔔 Akıllı Hatırlatma Zamanı</h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Unutma eğrisine göre günlük bildirim saati:
          </p>
          <input
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs font-bold"
          />
        </div>
      </section>

      {/* GDPR / KVKK Veri Yönetimi (Bölüm 28) */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-sm">{t.profileGDPR}</h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Tüm öğrenme geçmişinizi JSON olarak dışa aktarabilir veya yerel verilerinizi sıfırlayabilirsiniz.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleDownloadGDPR}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs font-semibold"
          >
            <Download className="w-4 h-4" /> Verileri Dışa Aktar
          </button>
          <button
            type="button"
            onClick={resetAllData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-semibold"
          >
            <Trash2 className="w-4 h-4" /> Verileri Sıfırla
          </button>
        </div>
      </section>
    </div>
  );
}
