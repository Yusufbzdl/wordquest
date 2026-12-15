"use client";

import React from "react";
import { CheckCircle2, Database, Shield } from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { UI_STRINGS } from "@/lib/i18n";
import { EXAMS_CATALOG, SUPPORTED_LANGUAGES } from "@/data/wordquestData";

const MODULE_CHECKLIST = [
  {
    group: "1. Temel Öğrenme",
    items: "Çoklu dil desteği, başlangıç kelime testi, kelime kartları, akıllı tekrar algoritması, kişisel kelime defteri, görselle öğrenme, telaffuz sistemi, dil bilgisi dersleri",
  },
  {
    group: "2. Eğitim Merkezi",
    items: "Quiz sistemi, paragraf ve çeviri, dinleme merkezi, konuşma laboratuvarı, hikâye kütüphanesi, yapay zekâ öğretmen, seyahat modu, çevrimdışı dersler",
  },
  {
    group: "3. Sınav Sistemi",
    items: "YDS/e-YDS, YÖKDİL/YDT, TOEFL/IELTS, ALES ve akademik sınavlar, eski sınav arşivi, soru bankası, özel deneme oluşturucu, sınav analizleri",
  },
  {
    group: "4. Oyun ve Topluluk",
    items: "Kelime avı, adam asmaca, kelime oluşturma, hızlı çeviri, görsel bulma, arkadaş lobileri, canlı turnuvalar, lig ve sıralamalar",
  },
  {
    group: "5. Kişisel Gelişim",
    items: "Profil ve dil seviyeleri, günlük hedefler, ödev sistemi, seri takvimi, başarımlar, gelişim raporları, akıllı bildirimler, ana ekran widgetları",
  },
  {
    group: "6. Platform Yönetimi",
    items: "Yönetici paneli, öğretmen paneli, içerik yönetimi, dil ve kelime yönetimi, moderasyon, üyelik ve mağaza, analitik, güvenlik ve gizlilik",
  },
];

export default function AdminPanelPage() {
  const { user, allWords } = useWordQuest();
  const t = UI_STRINGS[user.uiLanguage] ?? UI_STRINGS.en;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Shield className="w-6 h-6 text-blue-400" />
          {t.adminTitle}
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Dil, kelime veri tabanı, sınav arşivi, moderasyon, güvenlik ve çocuk koruma politikaları.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)]">
          <div className="text-xs text-[var(--text-secondary)]">Desteklenen Dil</div>
          <div className="text-2xl font-extrabold text-teal-400 mt-1">
            {SUPPORTED_LANGUAGES.length}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)]">
          <div className="text-xs text-[var(--text-secondary)]">Kelime Havuzu (Aktif + Paketler)</div>
          <div className="text-2xl font-extrabold text-blue-400 mt-1">
            {allWords.length.toLocaleString()} (~500.000 / 10 Dil)
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)]">
          <div className="text-xs text-[var(--text-secondary)]">Sınav Modülü</div>
          <div className="text-2xl font-extrabold text-purple-400 mt-1">
            {EXAMS_CATALOG.length}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)]">
          <div className="text-xs text-[var(--text-secondary)]">Güvenlik & KVKK</div>
          <div className="text-sm font-bold text-emerald-400 mt-2">
            {user.parentalControlsEnabled ? "Çocuk Koruması Aktif" : "Standart Aktif"}
          </div>
        </div>
      </div>

      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-3">
        <h2 className="font-bold text-base flex items-center gap-2">
          <Database className="w-4 h-4 text-teal-400" />
          Modül Tamamlanma Durumu (6 Grup · 48 Bileşen)
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {MODULE_CHECKLIST.map((m) => (
            <div
              key={m.group}
              className="p-4 rounded-2xl bg-[var(--bg-muted)] border border-[var(--border-color)]"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{m.group}</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-1.5">{m.items}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
