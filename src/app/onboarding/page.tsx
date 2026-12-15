"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Globe, Globe2, ShieldCheck, Sparkles, Target } from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { SUPPORTED_LANGUAGES, WORD_BANK } from "@/data/wordquestData";
import { AgeGroup, LearningGoal } from "@/types/wordquest";
import { getPedagogicalMode, getRecommendedDailyGoal } from "@/lib/algorithms";
import { NATIVE_LANGUAGES, UI_STRINGS } from "@/lib/i18n";

const GOALS: { id: LearningGoal; title: string; desc: string; icon: string }[] = [
  { id: "new_language", title: "Yeni bir dil öğrenmek istiyorum", desc: "Sıfırdan temelleri atarak adım adım ilerle.", icon: "🌱" },
  { id: "improve_known", title: "Bildiğim dili geliştirmek istiyorum", desc: "Kelime hazineni genişlet, akıcılık ve telaffuz kazan.", icon: "🚀" },
  { id: "exam_prep", title: "Sınava hazırlanıyorum", desc: "YDS, YÖKDİL, TOEFL, IELTS, Goethe veya JLPT odaklı çalış.", icon: "🎓" },
  { id: "multi_language", title: "Birden fazla dil öğrenmek istiyorum", desc: "Ana dilinin yanında ikinci ve üçüncü dilleri yönet.", icon: "🌍" },
];

const AGE_GROUPS: { id: AgeGroup; label: string; approach: string }[] = [
  { id: "6-9", label: "6–9 yaş", approach: "Görsel odaklı kartlar, sesli anlatım, basit temel kelimeler ve güvenli oyunlar." },
  { id: "10-13", label: "10–13 yaş", approach: "Eğitsel kelime oyunları, kısa cümle kurulumları ve temel diyaloglar." },
  { id: "14-17", label: "14–17 yaş", approach: "Günlük konuşma kalıpları, okul müfredatı ve temel akademik kelimeler." },
  { id: "18-25", label: "18–25 yaş", approach: "Günlük hayat iletişimi, akademik metinler, sınav hazırlığı ve mesleki dil." },
  { id: "26-45", label: "26–45 yaş", approach: "İş dünyası, seyahat senaryoları ve pratik günlük iletişim becerileri." },
  { id: "46+", label: "46+ yaş", approach: "Kişiye özel esnek tempo, okuma/dinleme ağırlıklı pratik ve hafıza destekli tekrarlar." },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, setUILanguage, completeOnboarding } = useWordQuest();
  const t = UI_STRINGS[user.uiLanguage] ?? UI_STRINGS.en;

  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [goal, setGoal] = useState<LearningGoal>("new_language");
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("18-25");
  const [selectedLangs, setSelectedLangs] = useState<string[]>(["en", "de"]);

  // Ekran 4: Adaptif Başlangıç Kelime Tanıma Testi
  const testWords = useMemo(() => {
    const primary = selectedLangs[0] ?? "en";
    const pool = WORD_BANK.filter((w) => w.languageCode === primary);
    return (pool.length > 0 ? pool : WORD_BANK).slice(0, 6);
  }, [selectedLangs]);

  const [testIndex, setTestIndex] = useState(0);
  const [knownIds, setKnownIds] = useState<string[]>([]);
  const [unsureIds, setUnsureIds] = useState<string[]>([]);
  const [unknownIds, setUnknownIds] = useState<string[]>([]);

  const toggleLanguage = (code: string) => {
    setSelectedLangs((prev) => {
      if (prev.includes(code)) {
        return prev.length > 1 ? prev.filter((c) => c !== code) : prev;
      }
      return [...prev, code];
    });
  };

  const handleWordChoice = (choice: "known" | "unsure" | "unknown" | "skip") => {
    const current = testWords[testIndex];
    if (current) {
      if (choice === "known") setKnownIds((p) => [...p, current.id]);
      else if (choice === "unsure") setUnsureIds((p) => [...p, current.id]);
      else if (choice === "unknown") setUnknownIds((p) => [...p, current.id]);
    }
    if (testIndex + 1 < testWords.length) {
      setTestIndex((i) => i + 1);
    } else {
      setStep(5);
    }
  };

  const estimatedCEFR = useMemo(() => {
    const ratio = testWords.length > 0 ? knownIds.length / testWords.length : 0;
    if (ratio >= 0.85) return "B2";
    if (ratio >= 0.6) return "B1";
    if (ratio >= 0.35) return "A2";
    return "A1";
  }, [knownIds.length, testWords.length]);

  const finishAndGoHome = () => {
    completeOnboarding({
      goal,
      ageGroup,
      selectedLanguages: selectedLangs,
      knownWordIds: knownIds,
      unsureWordIds: unsureIds,
      unknownWordIds: unknownIds,
    });
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex items-center justify-center p-4">
      <div className="max-w-2xl w-full rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 md:p-8 shadow-2xl">
        {/* Progress Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-teal-400">
            <Sparkles className="w-4 h-4" />
            <span>WordQuest Kurulum Sihirbazı</span>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">
            {step === 0 ? "0 / 4" : `${Math.min(step, 4)} / 4`}
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-[var(--bg-muted)] mb-8 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-teal-400 via-blue-500 to-purple-500 transition-all"
            style={{ width: `${((step === 0 ? 0.5 : Math.min(step, 4)) / 4) * 100}%` }}
          />
        </div>

        {/* Ekran 0: Küresel Ana Dil Seçimi */}
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Globe className="w-6 h-6 text-teal-400" />
                {t.chooseNativeTitle}
              </h1>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                {t.chooseNativeDesc}
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {NATIVE_LANGUAGES.map((nl) => (
                <button
                  key={nl.code}
                  type="button"
                  onClick={() => {
                    setUILanguage(nl.code);
                    if (selectedLangs.includes(nl.code) && selectedLangs.length === 1) {
                      setSelectedLangs([nl.code === "en" ? "es" : "en"]);
                    }
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    user.uiLanguage === nl.code
                      ? "border-teal-400 bg-teal-500/15"
                      : "border-[var(--border-color)] bg-[var(--bg-muted)] hover:border-teal-400/50"
                  }`}
                >
                  <div className="inline-block px-2 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-400 text-xs font-black mb-1.5">
                    {nl.shortCode}
                  </div>
                  <div className="font-bold text-sm">{nl.label}</div>
                </button>
              ))}
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-sm"
              >
                {user.uiLanguage === "tr" ? "Devam Et" : "Continue"} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Ekran 1: Hedef Seçimi */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Target className="w-6 h-6 text-teal-400" />
                Hoş Geldin! Hedefini Seç
              </h1>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Uygulama seni doğrudan standart derslere sokmak yerine hedeflerine göre şekillenir.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id)}
                  className={`text-left p-4 rounded-2xl border transition-all ${
                    goal === g.id
                      ? "border-teal-400 bg-teal-500/10"
                      : "border-[var(--border-color)] bg-[var(--bg-muted)] hover:border-teal-400/50"
                  }`}
                >
                  <div className="text-2xl mb-2">{g.icon}</div>
                  <div className="font-semibold text-sm">{g.title}</div>
                  <div className="text-xs text-[var(--text-secondary)] mt-1">{g.desc}</div>
                </button>
              ))}
            </div>
            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="px-4 py-2 rounded-xl bg-[var(--bg-muted)] text-sm font-medium"
              >
                {user.uiLanguage === "tr" ? "Ana Dil" : "Native Lang"}
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-sm"
              >
                {user.uiLanguage === "tr" ? "Devam Et" : "Continue"} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Ekran 2: Yaş Belirleme ve Pedagojik Uyum */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold">Yaş Grubu ve Pedagojik Uyum</h1>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                İçerik tonu, görsel dili ve sosyal güvenlik filtreleri yaş grubuna göre uyarlanır.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {AGE_GROUPS.map((ag) => (
                <button
                  key={ag.id}
                  type="button"
                  onClick={() => setAgeGroup(ag.id)}
                  className={`text-left p-4 rounded-2xl border transition-all ${
                    ageGroup === ag.id
                      ? "border-purple-400 bg-purple-500/10"
                      : "border-[var(--border-color)] bg-[var(--bg-muted)]"
                  }`}
                >
                  <div className="font-bold text-sm">{ag.label}</div>
                  <div className="text-xs text-[var(--text-secondary)] mt-1">{ag.approach}</div>
                </button>
              ))}
            </div>
            {(ageGroup === "6-9" || ageGroup === "10-13") && (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-400">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                Çocuk hesaplarında ebeveyn kontrolü, güvenli arkadaş sistemi ve yaşa uygun içerik filtreleri otomatik aktiftir.
              </div>
            )}
            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 rounded-xl bg-[var(--bg-muted)] text-sm font-medium"
              >
                Geri
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-sm"
              >
                Devam Et <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Ekran 3: Öğrenilecek Dil Seçimi */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Globe2 className="w-6 h-6 text-blue-400" />
                Öğrenilecek Dilleri Seç
              </h1>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Aynı anda bir veya birden fazla dil seçebilirsin. Her dilin ilerlemesi bağımsız tutulur.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const idx = selectedLangs.indexOf(lang.code);
                const selected = idx !== -1;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => toggleLanguage(lang.code)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      selected
                        ? "border-teal-400 bg-teal-500/10"
                        : "border-[var(--border-color)] bg-[var(--bg-muted)]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xl">{lang.flag}</span>
                      {selected && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500 text-white font-bold">
                          {idx === 0 ? "Ana Dil" : idx === 1 ? "2. Dil" : "İleride"}
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-sm mt-1.5">{lang.nameTr}</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{lang.nativeName}</div>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 rounded-xl bg-[var(--bg-muted)] text-sm font-medium"
              >
                Geri
              </button>
              <button
                type="button"
                onClick={() => {
                  setTestIndex(0);
                  setStep(4);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-sm"
              >
                Seviye Testine Geç <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Ekran 4: Adaptif Başlangıç Kelime Tanıma Testi */}
        {step === 4 && testWords[testIndex] && (
          <div className="space-y-6 text-center">
            <div className="text-xs uppercase tracking-wider text-teal-400 font-semibold">
              Kelime Seviyeni Belirleyelim · Soru {testIndex + 1} / {testWords.length}
            </div>
            <div className="p-8 rounded-3xl bg-[var(--bg-muted)] border border-[var(--border-color)]">
              <div className="text-xs text-[var(--text-secondary)] mb-2">
                CEFR {testWords[testIndex].cefr} · {testWords[testIndex].ipa}
              </div>
              <div className="text-4xl font-extrabold tracking-tight">
                {testWords[testIndex].word}
              </div>
              <p className="text-sm text-[var(--text-secondary)] mt-3">
                Bu kelimenin anlamını biliyor musun?
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => handleWordChoice("known")}
                className="py-3 px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-semibold text-sm hover:bg-emerald-500/30"
              >
                Biliyorum
              </button>
              <button
                type="button"
                onClick={() => handleWordChoice("unsure")}
                className="py-3 px-4 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 font-semibold text-sm hover:bg-amber-500/30"
              >
                Biraz biliyorum
              </button>
              <button
                type="button"
                onClick={() => handleWordChoice("unknown")}
                className="py-3 px-4 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 font-semibold text-sm hover:bg-rose-500/30"
              >
                Bilmiyorum
              </button>
              <button
                type="button"
                onClick={() => handleWordChoice("skip")}
                className="py-3 px-4 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-[var(--text-secondary)] font-medium text-sm"
              >
                Atla
              </button>
            </div>
          </div>
        )}

        {/* Başlangıç Raporu */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              <div>
                <h2 className="text-2xl font-bold">Başlangıç Raporun Hazır!</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Gerçek dil seviyen okuma, dinleme, dil bilgisi ve yazma ölçümleriyle kesinleştirilir.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-[var(--bg-muted)] text-center">
                <div className="text-xs text-[var(--text-secondary)]">Tahmini CEFR</div>
                <div className="text-2xl font-extrabold text-teal-400 mt-1">{estimatedCEFR}</div>
              </div>
              <div className="p-4 rounded-2xl bg-[var(--bg-muted)] text-center">
                <div className="text-xs text-[var(--text-secondary)]">Bilinen</div>
                <div className="text-2xl font-extrabold text-emerald-400 mt-1">{knownIds.length}</div>
              </div>
              <div className="p-4 rounded-2xl bg-[var(--bg-muted)] text-center">
                <div className="text-xs text-[var(--text-secondary)]">Doğrulama Listesi</div>
                <div className="text-2xl font-extrabold text-amber-400 mt-1">{unsureIds.length}</div>
              </div>
              <div className="p-4 rounded-2xl bg-[var(--bg-muted)] text-center">
                <div className="text-xs text-[var(--text-secondary)]">Öğrenme Listesi</div>
                <div className="text-2xl font-extrabold text-rose-400 mt-1">{unknownIds.length}</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-sm">
              <strong>Önerilen Günlük Çalışma:</strong>{" "}
              {getRecommendedDailyGoal(ageGroup, estimatedCEFR)} kelime / gün ·{" "}
              <strong>Mod:</strong>{" "}
              {getPedagogicalMode(ageGroup) === "child"
                ? "Çocuk Modu"
                : getPedagogicalMode(ageGroup) === "teen"
                ? "Genç Modu"
                : "Yetişkin Modu"}
            </div>

            <button
              type="button"
              onClick={finishAndGoHome}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 via-blue-600 to-purple-600 text-white font-bold"
            >
              Ana Sayfaya Başla
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
