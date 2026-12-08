# STATUS

Updated after every task. No secrets or real customer data in this file.

Last updated: 2026-12-08 (PR #6 merged and checked live; this PR #5 still NOT merged).

## Live site (main, GitHub Pages, www.hotwatertodaycorp.com)
- PR #6 merged Dec 8 on Ryan's "merge 6" (merge commit c89f745). Pages build: success.
- It added the Impeccable design skill (`.claude/`), `DESIGN.md`, `PRODUCT.md` and
  this file, and switched the build from `.nojekyll` to Jekyll with `_config.yml`
  excludes so repo notes and tools are not public.
- Checked live after the build: README.md, DESIGN.md, PRODUCT.md, STATUS.md,
  .claude/settings.json, build.py and tools/images.py all return not found.
  Home, services and thanks pages load; site.css and site.js load. Before this,
  README.md, build.py and tools/ were public.
- The 3 HTML pages have no front matter, so Jekyll copies them unchanged.
- Undo if needed: put back an empty `.nojekyll`.
- Quote form on the live site is unchanged (still the old form service). No live
  test submit was sent.

## This PR (#5): Command Center form, prepared (NOT merged)
- `functions/api/request.js` (new): Cloudflare Pages Function that turns the quote
  form into one Command Center lead with Hot Water Today's own form key (setting
  `WEBSITE_FORM_KEY`, value never in the repo). Consent tick, honeypot, size limit,
  hashed visitor key for rate limiting. Logs nothing from the form.
- `build.py`, `index.html`, `services.html`: consent checkbox on the last step
  (never pre-ticked); form carries `data-endpoint` and `data-formsubmit`.
- `assets/site.js`: sends to `/api/request` first; on failure (incl. 404 on GitHub
  Pages) falls back to FormSubmit if on. Consent must be ticked first.
- `tests/request.test.mjs` (12 tests, fake data). README has a form section.
- Main (PR #6) merged into this branch Dec 8; only STATUS.md clashed.

## What's left (Ryan)
- Kyle's consent wording sign-off, then db/051 (see `docs/hot-water-today-plan.md`
  in zentradesk-middleware), Kyle's tenant and key, Cloudflare project, upload,
  domain, then turn FormSubmit off.
- Pick which Impeccable design findings to fix (list in PR #6). Check the guessed
  lines in `PRODUCT.md` with Kyle.

## Risks
- Merging this PR alone on GitHub Pages only adds the consent tick; leads still go
  through FormSubmit. Fewer sends are possible because of the tick.
- The Command Center needs the matching consent wording (db/051) first, or leads
  are refused and the page falls back to FormSubmit.
- With the Jekyll build, `functions/` and `tests/` from this PR would be public on
  GitHub Pages unless added to `_config.yml` excludes. They hold no secrets.
- Open tracking PR #3 edits the same files; whichever merges second needs a fix.
- Not included: a bot check (Turnstile) beyond the honeypot and rate limit.
