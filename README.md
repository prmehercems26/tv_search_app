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

### What I learned

- **How APIs work, and how they are secured.** An API is a set of URLs that a
  program can call to get structured data instead of a web page. TVmaze is a
  public API: it needs no key at all and limits how often each user can call it.
  Services that hold private data rely on keys instead. A *publishable* (public)
  key, such as a Firebase web config or a Supabase anon key, only identifies the
  project and is safe in browser code. The real protection comes from sign-in and
  security rules on the server (here, `firestore.rules`). A *secret* key, such as
  a service-role key, gives full access and must never be in a public app or
  repository.
- **API requests follow a small set of standard methods.** Most web APIs work
  over HTTP using a few methods: **GET** to read data, **POST** to create it,
  **PUT/PATCH** to update it and **DELETE** to remove it. This app only uses GET
  with TVmaze, while the watchlists create, update and delete records in
  Firestore. A large share of web traffic follows this request-and-response
  pattern, though not all of it (live connections and video streaming, for
  example, work differently).
- **Why JSON matters.** TVmaze returns JSON, so the app can read fields like
  name, rating, image and summary directly and turn them into show cards and
  detail pages.
- **Using the TVmaze API efficiently.** TVmaze lets one request include related
  data. A single call to `/shows/{id}?embed[]=episodes&embed[]=cast` returns
  the show, all its episodes and its cast, instead of three separate calls.
  Fewer calls make pages faster and keep the app within the rate limit.
- **Turning raw API data into a well-presented app.** The same data becomes far
  more useful when it is organised: home rails, search, episodes grouped by
  season, cast pages and watchlists. The same approach works for any of the
  thousands of public APIs available.
- **Storing API data to avoid repeated calls.** When a show is added to **My
  List**, its details are saved in Firestore, so the list loads from the
  database without asking TVmaze again. This is the same lesson as the Books to
  Scrape project: storing data once makes it reusable and reduces calls to an
  outside source. Browsing and search results are still fetched live and not
  cached, which I list as a limitation.
- **Managing a repository with an AI agent.** I used coding assistants to audit
  the repository, fix the issues they found and commit the changes. This made it
  clear that an assistant's work still needs to be reviewed. For example, in the
  Momentum project the first round of fixes had been made on a separate branch
  and never merged into `main`, so GitHub did not show them until I checked.

### Challenge and how I approached it

When the setup was tested the way a new visitor would follow it (clone, install,
run without Firebase settings), the app showed a completely blank page. Firebase
crashed on startup without its configuration, and that stopped the whole page
from loading, even though browsing TV shows does not need Firebase. The fix was
to start Firebase only when real settings are present and otherwise show a
banner saying that watchlists are off. The lesson: an optional feature should
fail gently, and setup instructions should always be tested from a fresh copy.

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
- TVmaze responses for browsing, search and detail pages are not cached, so
  revisiting a page calls the API again. Only shows saved to a watchlist are
  stored.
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
