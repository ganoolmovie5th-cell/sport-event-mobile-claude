# Sport Event Mobile

Aplikasi mobile jadwal event olahraga nasional dan internasional di Indonesia 2026-2030. Versi mobile dari SportEvent ID web.

**Tech Stack:** React Native · Expo SDK 58 · TypeScript · React Navigation 7 · Zustand

## Features

- 50 event olahraga (disalin dari repo web) (MotoGP, Badminton, Asian Games, Marathon, Liga 1, dll)
- Beranda (event terdekat, statistik, filter by sport)
- Daftar event (pencarian & filter sport/tahun/status)
- Kalender bulanan (navigasi tahun, tap bulan)
- Watchlist (simpan event favorit)
- Detail event (info lengkap, share, beli tiket)
- Dark/Light mode
- Bahasa Indonesia

## Getting Started

```bash
npm install
npx expo start
```

Scan QR code dengan Expo Go.

## Project Structure

```
src/
  data/events.ts          → 50 event olahraga (dibuat oleh `npm run sync`, jangan edit manual)
  types/index.ts          → TypeScript interfaces
  constants/
    colors.ts                 Dark & Light theme
    sports.ts                 Sport metadata (emoji, label, color)
  store/appStore.ts       → Zustand (wishlist, filters, theme)
  utils/helpers.ts        → Date formatting, filtering, sorting
  components/             → EventCard, FilterChips, SearchBar
  screens/
    HomeScreen.tsx            Beranda
    EventsScreen.tsx          Semua event + search/filter
    DetailScreen.tsx          Detail event
    CalendarScreen.tsx        Kalender bulanan
    MoreScreen.tsx            Settings & about
  navigation/
    AppNavigator.tsx          Tab + Stack navigation
```

## Testing

```bash
npx tsc --noEmit
npx expo export --platform android
```

## Sinkron data dari web
Data event disalin dari `sport-event-claude/src/lib/data.ts`:
```bash
npm run sync
npx tsc --noEmit
eas update --branch preview --message "sync data event" --environment preview
```
Id event mengikuti web (angka). Watchlist lama yang memakai id slug dibuang saat aplikasi pertama dibuka setelah update.

## Expo Go & EAS Update
Proyek ini memakai Expo SDK 58. Expo Go di iPhone hanya mendukung SDK terbaru (saat ini 58), jadi proyek dengan SDK lain tidak terbuka di sana.
- Buka lewat QR dari `npx expo start`, atau lewat entri proyek di tab Projects Expo Go setelah update diterbitkan.
- Terbitkan update JavaScript tanpa build ulang:
  ```bash
  eas update --branch preview --message "pesan" --environment preview
  ```
  `--environment` wajib sejak SDK 55. `runtimeVersion` memakai kebijakan `appVersion`, jadi update hanya sampai ke build dengan `version` yang sama di `app.json`.
## License

MIT

## QA

```bash
npm test
./node_modules/.bin/tsc --noEmit
```

Tes helpers (`src/utils/helpers.test.ts`). `npm test` memakai `TZ=Asia/Jakarta`.
