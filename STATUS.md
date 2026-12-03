# Status

Updated after every task. No secrets or real customer data in this file.

Last updated: 2026-12-03, lead form move to the Command Center prepared (PR open, not merged).

## Latest task: Command Center form, prepared (not merged)

- **Changed:**
  - `functions/api/request.js` (new): Cloudflare Pages Function that turns the quote form into one Command Center lead using Hot Water Today's own form key (setting name `WEBSITE_FORM_KEY`, value never in the repo). Needs the consent tick, a honeypot, a size limit, a hashed visitor key for rate limiting. Logs nothing from the form.
  - `build.py`, `index.html`, `services.html` (regenerated): consent checkbox on the last step (never pre-ticked), form carries `data-endpoint` and `data-formsubmit`. New settings `LEAD_ENDPOINT`, `FORMSUBMIT_FALLBACK`, `CONSENT_TEXT`.
  - `assets/site.js`: sends the lead to `/api/request` first; if that fails (including 404 on GitHub Pages) and the backup is on, sends it through FormSubmit. Consent must be ticked first.
  - `assets/site.css`: consent line style.
  - `tests/request.test.mjs` (new, 12 tests, fake data). Also checked in a headless browser with the network faked: on GitHub Pages the lead goes to FormSubmit only; on Cloudflare it goes to `/api/request` only; no tick, nothing is sent.
  - README: new section on how the form works.
- **Merged or not:** not merged. Nothing deployed or uploaded.
- **What's left (Ryan):** see `docs/hot-water-today-plan.md` in zentradesk-middleware: merge the Command Center PRs, run db/050 and db/051, create Kyle's tenant and key, Cloudflare project with the settings above, upload, domain, then turn FormSubmit off.
- **Risks:**
  - Merging this alone on GitHub Pages changes only the consent tick; leads still go through FormSubmit.
  - A visitor now has to tick a box before sending. Fewer sends are possible.
  - The Command Center must have the matching consent wording (db/051) before the function is turned on, or leads are refused and the page uses FormSubmit.
  - The open tracking PR (#3) edits the same files (`assets/site.js`, `build.py`, both pages). Whichever merges second needs a small conflict fix.
  - `functions/` is also served as a public file on GitHub Pages. It holds no secret.
  - Not included: a bot check (Turnstile) beyond the honeypot and the app's rate limit.
