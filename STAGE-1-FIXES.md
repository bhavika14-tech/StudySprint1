# StudySprint — Stage 1 fixes

This update preserves the existing React/Vite application structure and localStorage data model.

## Changes

- Dashboard weekly totals, progress ring, remaining goal, and sidebar progress now use a rolling seven-day window (today plus the previous six days).
- Analytics goal summary now reports the same rolling seven-day actual; the separate Monday–Sunday chart remains explicitly calendar-week based.
- Weekly target alert compares the rolling seven-day total with the weekly target and uses the requested shortfall message.
- Smart alerts return no alerts when the setting is switched off.
- Inactivity alerts use the requested message format.
- Dashboard preview lists every generated alert instead of showing only the first title.
- Name validation supports Unicode letters (including Hindi combining marks), numbers, spaces, and common punctuation.
- Study duration formatting now displays minutes and hours/minutes rather than rounding short sessions to decimal hours.

## Validation status

The project source was reviewed and the changes were applied. A local production build could not be completed in this environment because dependency installation (`npm ci`) timed out and the Vite executable is not present in `node_modules`. Run `npm ci`, `npm run typecheck`, `npm run lint`, and `npm run build` on the development computer before publishing.
