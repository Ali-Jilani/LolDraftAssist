# Windows PC Next Steps

Use this file when you pick the project back up on your Windows gaming PC.

## 1. Install Prerequisites

- Git
- Node.js 22 LTS or newer
- .NET 8 SDK
- League of Legends client in English

## 2. Get The Code

```powershell
git clone https://github.com/Ali-Jilani/LolDraftAssist.git
cd LolDraftAssist
git checkout codex-windows-first-draft-assist
npm install
```

If the branch has already been merged into `main`, use `git checkout main` instead.

## 3. Build The Windows OCR Helper

```powershell
npm run helper:build
```

The helper is Windows-only. It enumerates visible windows, captures the selected League client window, runs local OCR over calibrated regions, and returns JSON to the Node API.

## 4. Start The Local App

```powershell
npm run dev
```

Open `http://127.0.0.1:5173`.

The backend runs on `http://127.0.0.1:4317`.

## 5. First-Run Setup

1. Open League and enter champion select.
2. In the app, go to `Calibration`.
3. Refresh windows and select the League champion-select window.
4. Confirm the capture size looks correct.
5. Adjust the ally slots, enemy slots, and assigned-role region if the defaults do not line up with your client.
6. Save calibration.
7. Go to `Pool`.
8. Add champions you actually play for each role.
9. Set comfort score, blind-pick score, tags, starter items, core items, and notes.
10. Save the pool.

## 6. Draft Flow

1. Go to `Draft`.
2. Turn `Fixture` off.
3. Refresh during champion select.
4. Confirm visible ally and enemy picks are detected.
5. Use the ranked recommendation list for champion choice.
6. Recheck the suggested build after the enemy team finishes picking.

## 7. Validation Checklist

Run these after setup:

```powershell
npm test
npm run typecheck
npm run build
```

Then follow `docs/WINDOWS_SMOKE_TEST.md` during a real champion-select session.

## 8. Known V1 Limits

- English League client only.
- Screen/OCR detection depends on calibration and client layout.
- No hidden draft data, player lookup, League Client API, overlay, or automation.
- Build recommendations are rule/template based, not live meta-stat based.
- If OCR misreads a champion, first improve calibration, then add a normalization test fixture.

## 9. Good Next Improvements

- Add manual correction controls for OCR slots.
- Add per-role default build templates.
- Add champion portrait matching as a fallback when OCR confidence is low.
- Add import/export for champion pool JSON.
- Add a Windows screenshot fixture capture button for faster OCR debugging.
