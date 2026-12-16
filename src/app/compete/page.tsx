"use client";

import React, { useMemo, useState } from "react";
import { MessageSquare, ShieldCheck, Trophy, Zap } from "lucide-react";
import { useWordQuest } from "@/context/WordQuestContext";
import { INITIAL_LEADERBOARD } from "@/data/wordquestData";
import { getLeagueFromXP, getVerifiedWordCount } from "@/lib/algorithms";
import { UI_STRINGS } from "@/lib/i18n";
import { LeaderboardEntry, LeagueTier } from "@/types/wordquest";

const LEAGUES: LeagueTier[] = [
  "Bronz",
  "Gümüş",
  "Altın",
  "Platin",
  "Elmas",
  "Usta",
  "Efsane",
];

type RankMetric =
  | "xp"
  | "verifiedWords"
  | "accuracyRate"
  | "streakDays"
  | "examBestScore"
  | "gameWins";

export default function CompetePage() {
  const { user, addXPAndCoins } = useWordQuest();
  const t = UI_STRINGS[user.uiLanguage] ?? UI_STRINGS.en;
  const [metric, setMetric] = useState<RankMetric>("xp");
  const [scope, setScope] = useState<"world" | "country" | "friends">("world");
  const [chatMsg, setChatMsg] = useState("");
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [reportNotice, setReportNotice] = useState<string | null>(null);
  const [chatLog, setChatLog] = useState([
    {
      id: "c1",
      sender: "AyseKaya",
      text: "Yesterday I go to the library to study B2 collocations.",
      likes: 4,
      correction: "Yesterday I *went* to the library to study B2 collocations.",
    },
    {
      id: "c2",
      sender: "Elena_V",
      text: "This internship is a great opportunity for collaborate with experts.",
      likes: 3,
      correction: "This internship is a great opportunity *to* collaborate with experts.",
    },
  ]);

  const verifiedWords = getVerifiedWordCount(user);
  const currentUserEntry: LeaderboardEntry = useMemo(
    () => ({
      id: user.id,
      username: user.displayName,
      avatar: user.equippedAvatar,
      league: getLeagueFromXP(user.totalXP),
      xp: user.totalXP,
      verifiedWords,
      accuracyRate: 90,
      streakDays: user.streakDays,
      examBestScore: 72,
      gameWins: 14,
      country: "TR",
      isFriend: true,
      isCurrentUser: true,
    }),
    [user, verifiedWords]
  );

  const ranked = useMemo(() => {
    const all = [...INITIAL_LEADERBOARD, currentUserEntry].filter((e) => {
      if (scope === "friends") return e.isFriend || e.isCurrentUser;
      if (scope === "country") return e.country === "TR";
      return true;
    });
    return all.sort((a, b) => b[metric] - a[metric]);
  }, [currentUserEntry, metric, scope]);

  const currentLeagueIndex = Math.max(
    0,
    LEAGUES.indexOf(currentUserEntry.league)
  );

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMsg.trim()) return;
    setChatLog((p) => [
      ...p,
      {
        id: `c_${Date.now()}`,
        sender: user.displayName,
        text: chatMsg.trim(),
        likes: 0,
        correction: "",
      },
    ]);
    setChatMsg("");
    addXPAndCoins(5, 2);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Trophy className="w-6 h-6 text-amber-400" />
          {t.competeTitle}
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          {t.competeDesc}
        </p>
      </div>

      {/* Canlı Etkinlikler (Bölüm 10) */}
      <section className="grid sm:grid-cols-3 gap-3">
        {[
          {
            title: t.ev1Title,
            reward: "+120 XP · +40 Coin",
            status: t.ev1Status,
          },
          {
            title: t.ev2Title,
            reward: "+150 XP",
            status: t.ev2Status,
          },
          {
            title: t.ev3Title,
            reward: "🏆 +250 XP",
            status: t.ev3Status,
          },
        ].map((ev) => (
          <div
            key={ev.title}
            className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] p-4 flex flex-col justify-between"
          >
            <div>
              <span className="text-[11px] font-bold text-teal-400">{ev.status}</span>
              <h3 className="font-bold text-sm mt-1">{ev.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{ev.reward}</p>
            </div>
            <button
              type="button"
              onClick={() => addXPAndCoins(30, 15)}
              className="mt-3 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-400 text-xs font-bold hover:bg-amber-500/30"
            >
              <Zap className="w-3.5 h-3.5 inline mr-1" />
              {t.joinEvent}
            </button>
          </div>
        ))}
      </section>

      {/* 7 Lig Sistemi */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-5">
        <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
          {t.leagueTiersLabel} ({t.leagueNames[currentLeagueIndex]})
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
          {LEAGUES.map((lg, i) => (
            <div
              key={lg}
              className={`py-2 px-1 rounded-xl font-bold border ${
                currentUserEntry.league === lg
                  ? "bg-teal-500/20 border-teal-400 text-teal-300"
                  : "bg-[var(--bg-muted)] border-[var(--border-color)] text-[var(--text-secondary)]"
              }`}
            >
              {t.leagueNames[i]}
            </div>
          ))}
        </div>
      </section>

      {/* Çok Boyutlu Sıralama + Manipülasyon Önleme Kuralı (Bölüm 17) */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "xp", label: t.metricXP },
              { id: "verifiedWords", label: t.metricWords },
              { id: "accuracyRate", label: t.metricAccuracy },
              { id: "streakDays", label: t.metricStreak },
              { id: "examBestScore", label: t.metricExam },
              { id: "gameWins", label: t.metricGames },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMetric(m.id as RankMetric)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                  metric === m.id
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-[var(--bg-muted)] border-[var(--border-color)]"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex gap-1.5">
            {[
              { id: "world", label: t.scopeGlobal },
              { id: "country", label: t.scopeCountry },
              { id: "friends", label: t.scopeFriends },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setScope(s.id as typeof scope)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                  scope === s.id
                    ? "bg-teal-500 text-white border-teal-500"
                    : "bg-[var(--bg-muted)] border-[var(--border-color)]"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs text-blue-300">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          {t.antiCheatRule}
        </div>

        <div className="space-y-2">
          {ranked.map((entry, idx) => (
            <div
              key={entry.id}
              className={`p-3 rounded-2xl flex items-center justify-between text-sm border ${
                entry.isCurrentUser
                  ? "bg-teal-500/15 border-teal-400"
                  : "bg-[var(--bg-muted)] border-[var(--border-color)]"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-6 text-center font-extrabold">#{idx + 1}</span>
                <span className="text-xl">{entry.avatar}</span>
                <div>
                  <div className="font-bold">
                    {entry.username} {entry.isCurrentUser && "★"}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {t.leagueNames[LEAGUES.indexOf(entry.league)] ?? entry.league} · {entry.country}
                  </div>
                </div>
              </div>
              <div className="font-extrabold text-teal-400">
                {entry[metric]}
                {metric === "accuracyRate" ? "%" : ""}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dil Değişim Topluluğu (Modül 5) */}
      <section className="rounded-3xl bg-[var(--bg-card)] border border-[var(--border-color)] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-purple-400" />
            {t.communityTitle}
          </h2>
          {user.parentalControlsEnabled && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
              Çocuk Güvenlik Filtresi Aktif
            </span>
          )}
        </div>
        {reportNotice && (
          <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-xs text-amber-300">
            {reportNotice}
          </div>
        )}
        <div className="space-y-2.5 max-h-60 overflow-y-auto">
          {chatLog
            .filter((c) => !blockedUsers.includes(c.sender))
            .map((c) => (
            <div key={c.id} className="p-3 rounded-2xl bg-[var(--bg-muted)] text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <strong className="text-teal-400">{c.sender}</strong>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setChatLog((prev) =>
                        prev.map((item) =>
                          item.id === c.id ? { ...item, likes: item.likes + 1 } : item
                        )
                      )
                    }
                    className="px-2 py-0.5 rounded-lg bg-[var(--bg-card)] hover:text-amber-400"
                  >
                    👍 {c.likes}
                  </button>
                  {c.sender !== user.displayName && (
                    <button
                      type="button"
                      onClick={() => {
                        setBlockedUsers((b) => [...b, c.sender]);
                        setReportNotice(`${c.sender} blocked & reported.`);
                      }}
                      className="px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25"
                      title="Block & Report"
                    >
                      🚫
                    </button>
                  )}
                </div>
              </div>
              <div>{c.text}</div>
              {c.correction && (
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
                  <strong>✓ Peer Correction:</strong> {c.correction}
                </div>
              )}
            </div>
          ))}
        </div>
        <form onSubmit={sendChat} className="flex gap-2">
          <input
            type="text"
            value={chatMsg}
            onChange={(e) => setChatMsg(e.target.value)}
            placeholder={t.communityPlaceholder}
            className="flex-1 px-4 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-color)] text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold"
          >
            {t.sendBtn}
          </button>
        </form>
      </section>
    </div>
  );
}
