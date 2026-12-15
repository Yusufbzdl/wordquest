const LANG_BCP47: Record<string, string> = {
  en: "en-US",
  de: "de-DE",
  fr: "fr-FR",
  es: "es-ES",
  it: "it-IT",
  ja: "ja-JP",
  ko: "ko-KR",
  zh: "zh-CN",
  ru: "ru-RU",
  ar: "ar-SA",
};

export function speakText(
  text: string,
  languageCode: string,
  rate = 0.95
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = LANG_BCP47[languageCode] ?? "en-US";
    utter.rate = rate;
    window.speechSynthesis.speak(utter);
  } catch {
    // Sessiz fallback
  }
}
