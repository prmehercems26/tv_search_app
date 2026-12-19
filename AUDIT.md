# TVmaze Project Publication Audit

**Scope:** This audit covers only the TVmaze project in this repository. It
does not assess the Momentum Dash or Books to Scrape projects.

## Round 1: 2026-11-26 (GitHub Copilot)

### What was checked

- Repository status and tracked files
- The current app source and earlier retained source
- Documentation, setup/configuration files, and ignore rules
- Source for credential-like strings and personal data
- TVmaze data flow, Firebase persistence and rules, and demo evidence
- Dependency installation, production build, and npm vulnerability audit

The app was not launched in a browser. Dependencies were installed, the
production bundle was built, and npm's dependency audit was run. No commit or
push was performed.

### Confirmed findings and actions

| Location | Finding | Action or status |
| --- | --- | --- |
| Repository root (`README.md`, `package.json`, `package-lock.json`, `main.jsx`, `index.html`, `vite.config.js`, `styles.css`, `.env.example`, `.gitignore`) | No README, package manifest, app entry point, Firebase configuration example, or `.gitignore` was present. A visitor could not reproduce a local run from the repository. | Added a TVmaze-only README, Vite/React entry and configuration, dependency manifest and lockfile, `.env.example`, and `.gitignore`. Firebase values remain placeholders. |
| `tv_search_app.tsx`; `tv_search_app_final.tsx` | TVmaze summaries are HTML and were inserted into the page using `dangerouslySetInnerHTML` without sanitization in both the current app and the retained earlier version. | Added DOMPurify and sanitized show, episode, and actor summaries before rendering in both files. |
| `tv_search_app_final.tsx`; `README.md` | The “Trending Now” and “Recommended for You” rails are the first and next 12 results from `/shows`; they are not trend-ranked or personalized. The Awards panel generates labels from rating and genres rather than real awards data. | Disclosed these behaviors in the README and labeled the awards panel as illustrative in the UI. |
| `tv_search_app_final.tsx`; `.env.example`; `README.md` | Firebase configuration depended on host-injected globals and no setup steps were documented. | Added Vite environment-variable placeholders and setup steps in the README. Real Firebase configuration is still required to use Firestore features. |
| `package.json`; `package-lock.json` | The initial npm audit reported six transitive vulnerabilities (two moderate, four high). | Added overrides to patched `@grpc/grpc-js` and `postcss-selector-parser` versions, regenerated the lockfile, and reran `npm audit`; it reports zero vulnerabilities. The production build succeeds. |
| Repository root; `README.md` | No genuine screenshot or short demonstration was found. The product-description PDF itself notes screenshot placeholders. | Documented as outstanding; resolved in round 2. |
| `firestore.rules`; `firebase.json`; Firebase project settings (not in repository) | The client reads and modifies personal and shared-list documents. Rules were previously absent, and the configured Firebase project's deployed rules cannot be inspected here. | Added rules that restrict personal documents to their authenticated owner, allow authenticated users to collaborate on shared-list shows (up to 100), and reserve list deletion to its creator. Added `firebase.json` for deployment. The rule file has not been checked by the Firestore emulator or deployed; review and deploy it to your project. |
| `README.md` | Learning and external tutorial/code disclosures must reflect the author's actual experience. | Added a reflection based on the implemented API/state handling and disclosed GitHub Copilot assistance. Repository contents do not reveal any tutorials or external code the author may have used; add them if applicable. |

### Secret and privacy review

No credential values or obvious personal data were identified in the checked
app and documentation files. A scan for common credential patterns in text
files across Git history returned no matches. Firebase configuration is
represented only by placeholders in `.env.example`; `.env*` files are ignored,
except for the example. Pattern scans cannot prove the absence of every secret
or sensitive value; external Firebase settings and future changes were not
reviewed. If a secret is found, rotate it and remove it from Git history before
public submission.

### Remaining limitations / not verified (round 1)

The screenshot, browser test and learning items below were resolved in round 2.

- The app was not launched in a browser. The production bundle built
  successfully, with Vite warning that the minified JavaScript chunk exceeds
  500 kB (about 202 kB gzip); code splitting may improve initial-load
  performance.
- The Firestore emulator was unavailable, so rules syntax/behavior was not
  emulator-tested. Firebase Authentication settings, deployed rules, and
  credentials remain external to this repository and were not inspected.
- No live screenshot or demonstration is included yet.
- The README's learning reflection is implementation-based; the author should
  ensure it matches their own learning and disclose any tutorials or external
  code used outside the repository.

## Round 2: 2026-12-09 (Claude, Anthropic)

The audit prompt was run again on the committed round-1 state, and the
findings were reviewed before any change.

### What was checked

- Tracked files, working-tree status and `.gitignore` (`node_modules/` present
  locally and ignored; local `main` matched `origin/main`).
- Credential-pattern search over the **full Git history** (`git log -p --all`)
  for Google/Firebase API keys, GitHub tokens, private keys and service-account
  files: no matches.
- Commit metadata: commits use the author's university email address.
- Reproduced the README setup as a new visitor: `npm ci`, `npm run dev`
  **without** a `.env.local`, then loaded the app in a browser.
- Re-ran `npm audit` and `npm run build`.
- Read the bundled product-description PDF against the README.
- Confirmed the GitHub repository opens without signing in (HTTP 200).

### Findings and decisions

| Location | Finding | Type | Action needed? | Fix |
| --- | --- | --- | --- | --- |
| `tv_search_app_final.tsx` (Firebase setup) | **Following the README without Firebase gave a blank white page.** `getAuth()` threw `auth/invalid-api-key` at module load, so React never rendered, and graders could not try even the TVmaze features. | Confirmed | Yes: reproducibility | Firebase is initialised only when real (non-placeholder) config is present; auth/Firestore effects are skipped otherwise; a banner explains that watchlists are disabled. README now has a "Quick start (TVmaze features only)". |
| `package-lock.json` | `npm audit` reported 1 high-severity advisory in `websocket-driver` 0.8.0 (transitive: `firebase` → `@firebase/database` → `faye-websocket`), published after round 1. | Confirmed | Yes | `npm audit fix` (no `--force`) updated it to 0.8.3; `npm audit` reports 0 vulnerabilities. |
| `README.md` | Still contained notes to the author ("personalize it…", "capture the running app and add the evidence before submission"). | Confirmed | Yes | Replaced with the final learning reflection and limitations. |
| `README.md` | No screenshot (carried over from round 1). | Confirmed | Yes | Added `docs/screenshot-home.png`, captured from the running app. |
| `My TV List - Product Description.pdf` | Describes features the app does not have (rails "powered by live telemetry", highlighted awards). | Possible concern: could overstate the work | Yes: disclose | README states that the PDF is the intended product and the README describes actual behaviour. PDF unchanged. |
| `README.md` | No links to the other two submission repositories; second AI tool not disclosed. | Improvement | Yes | Added both. |
| Git commit metadata | Commits record the author's university email address, which is publicly visible in the history. | Possible concern (personal data) | No: it is the author's institutional address on their own coursework, and removing it would mean rewriting published history | Left unchanged; recorded here. A GitHub `noreply` address can be used for future commits. |
| Build | Single JS chunk > 500 kB (≈200 kB gzip). | Possible concern (performance) | No: does not affect correctness at this scale | Recorded as a limitation. |

### Re-check after fixes

- With no `.env.local`: home page, search ("breaking bad") and a show-detail
  page all load, with no console errors, and the banner is shown.
- `npm audit`: 0 vulnerabilities. `npm run build`: succeeds (same chunk-size
  warning).
- History credential search repeated: no matches. `.env.example` still
  contains placeholders only.

### Remaining limitations

- Firebase watchlists were not re-tested against a live Firebase project, and
  `firestore.rules` has not been emulator-tested.
- No automated tests.
- Pattern searches cannot prove that no sensitive data exists.
