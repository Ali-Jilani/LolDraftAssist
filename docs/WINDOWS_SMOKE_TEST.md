# Windows Smoke Test

1. Install .NET 8 SDK on the Windows gaming PC.
2. Run `npm install` in the repo root.
3. Run `npm run helper:build`.
4. Start the app with `npm run dev` and open `http://127.0.0.1:5173`.
5. In Calibration, refresh windows and select the League champion-select window.
6. Confirm capture width and height match the selected window.
7. Adjust the normalized ally, enemy, and assigned-role regions if your League client layout differs.
8. Save calibration.
9. In Pool, add at least one champion for your assigned role and fill starter/core items.
10. In Draft, turn Fixture off and refresh during champion select.
11. Confirm ally/enemy slots populate only from visible champion names.
12. Confirm confidence rises as more picks become visible.
13. Confirm recommendations exclude already picked champions.
14. Confirm the build path adds situational items when the enemy team shows healing, shielding, heavy AD/AP, high CC, or tanks.
15. Leave the app as a side dashboard; do not use it to automate League client actions.
