# My TV List

My TV List is a React interface for discovering television shows with the
[TVmaze API](https://www.tvmaze.com/api). The TVmaze project is the only project
documented in this repository.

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
- A Firebase project with the Authentication Anonymous provider enabled and
  Cloud Firestore created

### Install and configure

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

This implementation combines several TVmaze endpoints: search responses
contain a `show` object, show details can embed episodes and cast, and actor
credits embed their associated shows. The interface handles those different
response shapes and groups episodes by season. A useful challenge to discuss
from this project is coordinating asynchronous API requests with loading and
error states while keeping detail pages in sync with the selected show or
actor. The implementation uses selected-item state, `useEffect`, and explicit
loading/error handling around API requests to address that challenge. This is
an implementation-based reflection; personalize it if your own learning
experience differed.

## Limitations and assistance

- Trending and recommended sections are not based on trend or personalization
  data; the awards panel is mock/illustrative and must not be treated as
  factual awards information.
- Firebase configuration and deployment of Firestore rules must be supplied by
  the person deploying the app. Shared lists are available to all anonymous
  authenticated users, who may add/remove shows; only their creator may delete
  them. Cloud persistence and deployed permissions cannot be verified from
  this repository alone.
- The repository does not yet include a genuine screenshot or short
  demonstration. The product-description PDF is not a substitute for one;
  capture the running app and add the evidence before submission.
- AI assistance: GitHub Copilot assisted with code development and publication
  preparation. The repository does not identify copied tutorial code; disclose
  any tutorials or external code you used that are not evident from the
  project files.

## Files

- `tv_search_app_final.tsx` — current TVmaze app
- `tv_search_app.tsx` — earlier app version retained for reference
- `My TV List - Product Description.pdf` — product description
- `AUDIT.md` — publication audit scoped to this TVmaze project
