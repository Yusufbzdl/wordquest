<div align="center">

# 🌍 WordQuest — Learn. Play. Master.

**Kelime öğrenme, dil eğitimi, sınav hazırlığı, oyunlaştırma, sosyal rekabet ve yapay zekâ destekli kişisel gelişimi tek platformda birleştiren bütüncül Web & Mobil dil öğrenme ekosistemi.**

[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Flutter](https://img.shields.io/badge/Flutter-3.35-02569B?style=for-the-badge&logo=flutter&logoColor=white)](https://flutter.dev/)
[![Dart](https://img.shields.io/badge/Dart-3.9-0175C2?style=for-the-badge&logo=dart&logoColor=white)](https://dart.dev/)

</div>

---

## ✨ Öne Çıkan Özellikler

- **🌐 Küresel Çok Dilli Arayüz (10 Uygulama Dili):** Öğrenilen dilden tamamen bağımsız `TR`, `EN`, `DE`, `FR`, `ES`, `AR` (RTL destekli), `JA`, `KO`, `ZH`, `RU` arayüz dilleri.
- **📚 498.032 Kelimelik CEFR Sıralı Havuz:** 10 desteklenen dilin her biri için `A1 → A2 → B1 → B2 → C1 → C2` sırasına ve günlük konuşma frekansına göre düzenlenmiş parçalı (`lazy-load`) kelime paketleri.
- **🎯 Adaptif Başlangıç Seviye Testi (`A1 → C2`):** Kullanıcının seçtiği tek dilde günlük popüler kelimelerle düşükten yükseğe ilerleyen, `Atla / Bitir` diyene kadar süren seviye belirleme akışı.
- **🧠 Akıllı Aralıklı Tekrar (Spaced Repetition - SRS):** 5 aşamalı dinamik tekrar aralığı (10 dk → 1 gün → 3 gün → 7 gün → 15–30 gün) ve yanıt hızı/doğruluk ağırlıklandırması.
- **📈 Çift Göstergeli Seviye Sistemi:** Ezberlenen kelime sayısına dayalı **Kelime Seviyesi** ile okuma, dinleme, yazma, konuşma ve dil bilgisi becerilerinin bileşiminden oluşan **Genel Dil Seviyesi**.
- **🏝️ 7 Adalı Etkileşimli Dil Gelişim Haritası:** Doğrulanmış kelime ve beceri ortalaması arttıkça açılan Kelime, Dil Bilgisi, Okuma, Dinleme, Konuşma, Akademik ve Ustalık adaları.
- **🎓 Kapsamlı Sınav Merkezi:** YDS, e-YDS, YÖKDİL, YDT, TOEFL iBT, IELTS, Goethe-Zertifikat, DELF/DALF, JLPT, TOPIK ve ayrı akademik kategori altında ALES + Akıllı Sınav Oluşturucu + Eski Sınavlar Arşivi.
- **🎮 10 Eğitsel Dil Oyunu & Çok Oyunculu Lobi:** 10×10 Kelime Avı, SVG/CustomPaint Adam Asmaca, Kelime Oluştur, Hızlı Çeviri, Resmi Bul, Dinle ve Bul, Cümleyi Tamamla, Hafıza Kartları (Memory Flip) & Eşleştirme, AI Düellolu Kelime Zinciri ve Günlük Dil Savaşı.
- **🏆 7 Lig, Adil Sıralama & Topluluk:** Bronz'dan Efsane'ye 7 lig, yalnızca SRS ile doğrulanmış kelimeleri sayan manipülasyon önleme kuralı, moderasyonlu dil değişim odası ve akran cümle düzeltme akışı.
- **🤖 AI Kişisel Öğretmen, Seyahat Modu & Paneller:** 7/24 AI soru-cevap + mini test, 100 puanlık paragraf çeviri rubriği, 12 kategorili çevrimdışı seyahat modu, 10 ana ekran widget tasarımı, Öğretmen Ödev Paneli ve Yönetici Paneli.

---

## 📊 Desteklenen Diller ve Kelime Havuzu

Her dil paketi `public/data/vocab/{lang}.json` (Web) ve `mobile/assets/vocab/{lang}.json` (Flutter Mobil) altında CEFR seviyesine göre sıralı olarak tutulur:

| Dil | Kod | Kelime Sayısı | Paket Boyutu |
| :--- | :---: | :---: | :---: |
| 🇬🇧 İngilizce | `en` | 49.660 | 1.106 KB |
| 🇩🇪 Almanca | `de` | 49.838 | 1.174 KB |
| 🇫🇷 Fransızca | `fr` | 49.739 | 1.145 KB |
| 🇪🇸 İspanyolca | `es` | 49.892 | 1.147 KB |
| 🇮🇹 İtalyanca | `it` | 49.752 | 1.145 KB |
| 🇯🇵 Japonca | `ja` | 50.000 | 1.204 KB |
| 🇰🇷 Korece | `ko` | 49.414 | 1.234 KB |
| 🇨🇳 Çince | `zh` | 50.000 | 1.086 KB |
| 🇷🇺 Rusça | `ru` | 49.821 | 1.486 KB |
| 🇸🇦 Arapça | `ar` | 49.916 | 1.296 KB |
| **Toplam** | **10 Dil** | **498.032** | — |

---

## 🗂️ Proje Yapısı

```text
WordQuest/
├── src/                        # Next.js (App Router + TypeScript + Tailwind CSS) Web Uygulaması
│   ├── app/                    # Sayfalar (/, /onboarding, /learn, /games, /compete, /profile, /teacher, /admin)
│   ├── components/             # AppShell ve Öğrenme Laboratuvarları
│   ├── context/                # WordQuestContext (SRS, yerel kalıcılık, lazy-load kelime motoru)
│   ├── data/                   # Kürasyonlu kelime bankası, sınavlar, seyahat kartları, adalar
│   └── lib/                    # SRS & CEFR algoritmaları, 10 dilli i18n, Web Speech TTS
├── public/data/vocab/          # Web için parçalı 10 × ~50k CEFR sıralı JSON paketleri
├── mobile/                     # Flutter (iOS & Android & Web) Mobil Uygulaması
│   ├── lib/                    # Ekranlar, modeller, SRS state yönetimi ve i18n
│   └── assets/vocab/           # Mobil için çevrimdışı CEFR sıralı kelime paketleri
└── scripts/                    # Açık kaynak frekans listelerinden kelime paketi üreten betik
```

---

## 🚀 Kurulum ve Çalıştırma

### 1. Web Uygulaması (Next.js)
```bash
npm install
npm run dev
```
Tarayıcıda `http://localhost:3000` (veya `npm run dev -- -p 3005` ile `http://localhost:3005`) adresini açın.

### 2. Mobil Uygulama (Flutter)
```bash
cd mobile
flutter pub get
flutter run
```
Test ve statik analiz için:
```bash
flutter analyze
flutter test
```

### 3. Kelime Paketlerini Yeniden Üretme (İsteğe Bağlı)
```bash
node scripts/build_vocab_packs.mjs
```
