# Module Federation Cheatsheet

Angular 21 single-page cheatsheet covering Webpack 5 Module Federation concepts, configs, and patterns. Deployed on Vercel.

## Stack

- **Angular 21** — standalone components, new control-flow syntax (`@for`, `@if`)
- **@ngx-translate/core v17 + @ngx-translate/http-loader v17** — runtime i18n (EN / RU / UK / ES)
- **SCSS** — component-scoped styles; design uses CSS custom properties
- 
## Collaboration rules (summary from instructions.md)

- **Respond in Russian** in conversation; all documentation and code comments in **English**
- **One step at a time** — one instruction, wait for confirmation, then next
- **Git is manual** — never run git commands directly; always give the exact command for manual execution
- **No Co-Authored-By** — never add to commit messages
- **No unsolicited changes** — only what the current step requires; no refactoring "while we're here"
- **Update roadmap before each commit** — mark completed items in `.claude/roadmap.md`, sync with `README.md`
- **Settled decisions stay settled** — everything in "Architectural decisions" below is closed
- **Disagree → execute → flag** — execute the instruction first, then post a 🟣-marked disagreement note explaining what and why


## Project layout

```
src/
  app/
    app.ts          # Root component + language switcher logic
    app.html        # Template (all 13 cheatsheet cards)
    app.scss        # All styles (ported from original HTML prototype)
    app.config.ts   # App providers: HttpClient + TranslateService
  assets/i18n/      # Translation JSONs: en.json  ru.json  uk.json  es.json
  index.html        # Google Fonts preload links
module-federation-cheatsheet.html  # Original HTML prototype (reference only)
vercel.json         # Build + output + SPA rewrite config
```

## Key decisions

**Code snippets via `DomSanitizer.bypassSecurityTrustHtml`** — Angular's template compiler treats `{`, `}`, and `@` in template text as ICU messages / block syntax. Code samples are stored as TypeScript string constants in `app.ts` (`CODE_SNIPPETS`) and rendered with `[innerHTML]`. This is safe because the strings are hardcoded, not user input.

**`@ngx-translate` v17 provider API** — uses `provideTranslateService()` + `provideTranslateHttpLoader()` from their respective packages (the old `TranslateModule.forRoot()` / manual `TranslateHttpLoader(http, prefix, suffix)` API is gone in v17).

**Language persistence** — selected language is saved to `localStorage` key `lang`. On first visit, browser language is detected and matched against `en|ru|uk|es`; falls back to `en`.

## Development

```bash
npm start          # dev server at localhost:4200
npm run build      # production build → dist/mf/browser/
```

## Adding a new language

1. Add a new translation file `src/assets/i18n/<code>.json` (copy `en.json` as a base)
2. Add the language entry to `languages` array in `app.ts`
3. Update the regex in `ngOnInit()` to include the new code: `/^(en|ru|uk|es|<code>)$/`

## Deployment

Vercel auto-detects Angular. Config in `vercel.json`:
- Build: `npm run build`
- Output: `dist/mf/browser`
- SPA rewrite: all paths → `index.html`
