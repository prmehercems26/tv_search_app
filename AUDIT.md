# TVmaze Project Publication Audit

**Scope:** This audit covers only the TVmaze project in this repository. It
does not assess the Momentum Dash or Books to Scrape projects.

## What was checked

- Repository status and tracked files
- The current app source and earlier retained source
- Documentation, setup/configuration files, and ignore rules
- Source for credential-like strings and personal data
- TVmaze data flow, Firebase persistence and rules, and demo evidence
- Dependency installation, production build, and npm vulnerability audit

The app was not launched in a browser. Dependencies were installed, the
production bundle was built, and npm's dependency audit was run. No commit or
push was performed.

## Confirmed findings and actions

| Location | Finding | Action or status |
| --- | --- | --- |
| Repository root (`README.md`, `package.json`, `package-lock.json`, `main.jsx`, `index.html`, `vite.config.js`, `styles.css`, `.env.example`, `.gitignore`) | No README, package manifest, app entry point, Firebase configuration example, or `.gitignore` was present. A visitor could not reproduce a local run from the repository. | Added a TVmaze-only README, Vite/React entry and configuration, dependency manifest and lockfile, `.env.example`, and `.gitignore`. Firebase values remain placeholders. |
| `tv_search_app.tsx`; `tv_search_app_final.tsx` | TVmaze summaries are HTML and were inserted into the page using `dangerouslySetInnerHTML` without sanitization in both the current app and the retained earlier version. | Added DOMPurify and sanitized show, episode, and actor summaries before rendering in both files. |
| `tv_search_app_final.tsx`; `README.md` | The “Trending Now” and “Recommended for You” rails are the first and next 12 results from `/shows`; they are not trend-ranked or personalized. The Awards panel generates labels from rating and genres rather than real awards data. | Disclosed these behaviors in the README and labeled the awards panel as illustrative in the UI. |
| `tv_search_app_final.tsx`; `.env.example`; `README.md` | Firebase configuration depended on host-injected globals and no setup steps were documented. | Added Vite environment-variable placeholders and setup steps in the README. Real Firebase configuration is still required to use Firestore features. |
| `package.json`; `package-lock.json` | The initial npm audit reported six transitive vulnerabilities (two moderate, four high). | Added overrides to patched `@grpc/grpc-js` and `postcss-selector-parser` versions, regenerated the lockfile, and reran `npm audit`; it reports zero vulnerabilities. The production build succeeds. |
| Repository root; `README.md` | No genuine screenshot or short demonstration was found. The product-description PDF itself notes screenshot placeholders. | Documented this as outstanding. Add a real screenshot or demonstration before submission. |
| `firestore.rules`; `firebase.json`; Firebase project settings (not in repository) | The client reads and modifies personal and shared-list documents. Rules were previously absent, and the configured Firebase project's deployed rules cannot be inspected here. | Added rules that restrict personal documents to their authenticated owner, allow authenticated users to collaborate on shared-list shows (up to 100), and reserve list deletion to its creator. Added `firebase.json` for deployment. The rule file has not been checked by the Firestore emulator or deployed; review and deploy it to your project. |
| `README.md` | Learning and external tutorial/code disclosures must reflect the author's actual experience. | Added a reflection based on the implemented API/state handling and disclosed GitHub Copilot assistance. Repository contents do not reveal any tutorials or external code the author may have used; add them if applicable. |

## Secret and privacy review

No credential values or obvious personal data were identified in the checked
app and documentation files. A scan for common credential patterns in text
files across Git history returned no matches. Firebase configuration is
represented only by placeholders in `.env.example`; `.env*` files are ignored,
except for the example. Pattern scans cannot prove the absence of every secret
or sensitive value; external Firebase settings and future changes were not
reviewed. If a secret is found, rotate it and remove it from Git history before
public submission.

## Remaining limitations / not verified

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
