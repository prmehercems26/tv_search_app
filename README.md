# My TV List

My TV List is a React interface for discovering television shows with the
[TVmaze API](https://www.tvmaze.com/api). The TVmaze project is the only project
documented in this repository.

> Part of an Applied AI individual submission. The other two projects are
> [Momentum Dash replica](https://github.com/prmehercems26/momentum-extension) and
> [Books to Scrape](https://github.com/prmehercems26/my_scraper_project).

![My TV List home page with TVmaze shows](docs/screenshot-home.png)

*Screenshot of the running app without Firebase configured: browsing and search
work, and a banner explains that watchlists are disabled.*

## Purpose

The app lets people search for shows and browse show details, episodes, cast,
and related titles. It also provides personal and shared watchlists backed by
Firebase.

## Data collection

Show, episode, and cast data is requested from TVmaze's public API when the app
runs. Search uses `/search/shows`; show pages use `/shows/{id}` with embedded
episodes and cast; actor pages use `/people/{id}` and
`/people/{id}/castcredits`. Images are loaded from the image URLs in API
responses. The app does not download or bundle a TVmaze dataset.

The home page calls `/shows` and displays the first 12 results under “Trending
Now” and the next 12 under “Recommended for You.” These are simple slices of
the API response, not verified trending rankings or personalized
recommendations. The “Awards” panel is generated from a show's rating and
genres; it is illustrative only and does not report verified awards.

## Data persistence

Show data is fetched live and kept in the browser's React state; it is not
stored in a local database. When Firebase is configured, personal watchlists
and shared-list documents are stored in Cloud Firestore. Personal show
documents are grouped under the anonymous user's ID; shared lists are stored
in the app's shared-lists collection. Authentication uses Firebase anonymous
sign-in. Firestore keeps lists beyond the current page session, and shared-list
documents support collaboration. Shared lists are intended to be
collaborative; their actual read/write access is determined by the Firestore
security rules configured in your Firebase project. Do not store private
information in shared lists.

## User interaction

1. Use the search field to find a TV show.
2. Select a show to view its summary, episodes by season, cast, and related
   shows. Select a cast member to see their profile and credits.
3. Use **My List** to add or remove a show from your personal watchlist.
4. Use **Shared Lists** to create a collaborative list and add shows from a
   show's details page.

## Setup

### Requirements

- Node.js 20 or later and npm
- Optional: a Firebase project with the Authentication Anonymous provider
  enabled and Cloud Firestore created (needed only for **My List** and
  **Shared Lists**)

### Quick start (TVmaze features only)

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Without a `.env.local` file the app runs in
browse-only mode: search, show details, episodes, cast and actor pages all work.

### Full setup (with Firebase watchlists)

1. Install the pinned JavaScript dependencies:

   ```sh
   npm ci
   ```

2. Copy `.env.example` to `.env.local` and replace the placeholders with the
   web app configuration from your Firebase project. Vite exposes `VITE_`
   variables to browser code, so use only Firebase web-app configuration here;
   never put service-account credentials or other privileged secrets in them.
3. In Firebase, enable **Authentication → Sign-in method → Anonymous** and
   create a Cloud Firestore database.
4. Review `firestore.rules`. It scopes personal lists to their signed-in user,
   allows signed-in users to read and collaboratively edit shared-list shows,
   limits shared lists to 100 shows, and only lets the list creator delete a
   shared list. Anonymous users can still access shared lists, so don't store
   private information there.
5. To deploy these rules, sign in with Firebase CLI and target your project:

   ```sh
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules --project YOUR_FIREBASE_PROJECT_ID
   ```

   Replace the project ID placeholder. Review the rules and Firebase CLI's
   target before deploying; rules changes affect the selected Firebase project.
6. Start the development server:

   ```sh
   npm run dev
   ```

   Open the local URL printed by Vite.

To make a production bundle, run `npm run build`; to serve that bundle locally,
run `npm run preview`.

## Learning

- **Different response shapes from one API.** Search returns a list of
  `{ score, show }` wrappers, `/shows/{id}?embed[]=episodes&embed[]=cast` nests
  data under `_embedded`, and actor credits embed the show inside each credit.
  Normalising these into one `show` shape let the same `ShowCard` component be
  reused on the home page, search results, actor pages and watchlists.
- **Async state.** Each detail page fetches its own data in `useEffect` keyed on
  the selected show or actor ID, with explicit loading and error states, so
  moving quickly between shows does not leave stale data on screen.
- **Untrusted HTML.** TVmaze summaries contain HTML. Rendering them with
  `dangerouslySetInnerHTML` directly would trust a third party's markup, so the
  audit led me to sanitise every summary with DOMPurify first.
- **Challenge: the app was blank without Firebase.** When I tested the
  setup as a new visitor would (cloning, `npm ci`, `npm run dev` without a
  `.env.local`), the page was completely white. Firebase's `getAuth()` threw
  `auth/invalid-api-key` at module load, which stopped React from rendering at
  all, even though the TVmaze features don't need Firebase. I fixed it by
  checking whether real configuration is present, initialising Firebase only
  in that case, and showing a banner that watchlists are disabled. Lesson: an
  optional dependency should fail softly, and setup instructions should be
  tested from a clean clone.

## Limitations and assistance

- Trending and recommended sections are not based on trend or personalization
  data: they are the first 24 shows from `/shows`. The awards panel is
  illustrative only and must not be treated as factual awards information.
- `My TV List - Product Description.pdf` is a marketing-style product
  description written before the final build. Some of its claims, such as
  rails "powered by live telemetry" and highlighted awards, describe the
  intended product, not this implementation; the behaviour documented in this
  README is the accurate one.
- Watchlists need your own Firebase project and deployed `firestore.rules`.
  Shared lists are open to all anonymous signed-in users, who can add or
  remove shows; only the creator can delete a list. Cloud persistence was not
  re-tested against a live Firebase project in the final audit.
- No automated tests. The production bundle is a single ~200 kB (gzip) chunk;
  code-splitting was not attempted.
- AI assistance: GitHub Copilot assisted with code development and the first
  publication audit; Claude (Anthropic) assisted with the second audit, the
  browse-only fix, and documentation edits. Data from the
  [TVmaze API](https://www.tvmaze.com/api) (CC BY-SA); icons from
  [lucide-react](https://lucide.dev/).

## Files

- `tv_search_app_final.tsx` — current TVmaze app
- `tv_search_app.tsx` — earlier app version retained for reference
- `My TV List - Product Description.pdf` — product description
- `docs/screenshot-home.png` — screenshot of the running app
- `AUDIT.md` — publication audit scoped to this TVmaze project
