# LolDraftAssist

Local League of Legends champion-select assistant for Windows-first draft recommendations.

## What It Does

- Runs a local web dashboard on `http://127.0.0.1:5173`.
- Reads visible champion-select information through a Windows-only screen capture/OCR helper.
- Falls back to fixture data on non-Windows machines so the app and scoring logic can still be developed.
- Recommends champions from your personal pool for your assigned role.
- Generates build paths from saved templates plus opponent-composition rules.

## Safety Boundary

The tool does not use the League Client API, hidden information, player lookup, account data, in-game overlays, or automation. It only reads visible champion-select screen content and shows advice in a local dashboard.

## Development

```sh
npm install
npm run dev
```

Useful scripts:

```sh
npm test
npm run typecheck
npm run build
npm run helper:build
```

The Windows helper build requires the .NET 8 SDK on Windows. Start with [docs/WINDOWS_NEXT_STEPS.md](docs/WINDOWS_NEXT_STEPS.md), then use [docs/WINDOWS_SMOKE_TEST.md](docs/WINDOWS_SMOKE_TEST.md) during a real draft.
