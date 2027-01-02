# Arya Learnings

Mock tests built from past papers of Indian exams. Papers are read in the browser and never uploaded. If you sign in, your finished tests are saved to the account server.

    npm install
    npm run dev      # http://localhost:5173
    npm test
    npm run build    # static site in dist/
    npm start        # serves dist/ with accounts, http://127.0.0.1:8080

## How it works

1. **Read** (`src/core/ingest.ts`, `lines.ts`, `parser.ts`): takes questions, options, passages, answers and figures out of a PDF or photo. Scans go through Tesseract (English and Hindi).
2. **Sort** (`nn.ts`, `features.ts`, `classifier.ts`): a small network (200,752 weights, written from scratch) puts each question in one of 64 topics. English only.
3. **Analyse and build** (`mock.ts`): topic shares per section, newer papers counting more, then a paper with the same mix. New maths and reasoning questions come from code in `generators.ts`, with calculated answers.
4. **Section tests** (`focus.ts`): tests on one subject, chosen syllabus topics or one chapter, with the exam's marks and time per question. Chapter and syllabus tests only use topics the network is at least 50% sure of.
5. **Exam patterns** are in `patterns.ts`. Patterns that sources disagree on carry a `note`, which the app shows.

Papers, corrections and scores are saved in the browser (IndexedDB).

## Adding papers to the built-in library

    node scripts/parse.mjs parsed papers/NDA/*.pdf
    node scripts/buildLibrary.mjs parsed NDA
    node scripts/checkLibrary.mjs     # topic accuracy against hand labels
    node scripts/pics.mjs sheet.png parsed/*.json   # check picture options by eye

The library has AFCAT (34 papers), IB ACIO (9), IB Security Assistant (8) and APSC CCE Prelims GS 1 and 2 (3 each).

- IB papers are response sheets republished by coaching sites. The answer is the option printed in green.
- APSC papers are scans from APSC. Answers come from its provisional keys, typed into `scripts/apsc/keys.json`. `scripts/apsc/show-as-printed.json` lists questions whose options the scanner misread, which show as a picture.

## Accounts

Accounts need the server (`npm run dev` or `npm start`); a static copy of `dist/` works without them. Data is kept in `server/data/`.
Copy `.env.example` to `.env` and add an email service (a Brevo key or SMTP) to send real codes. Until then, codes are printed in the terminal. With `NODE_ENV=production` sign-up stays closed without it, and cookies need HTTPS.

## Learn and syllabus

Lessons are in `src/core/lessons.ts`, one for each topic in `src/core/taxonomy.ts`. `src/core/syllabus.ts` decides which topics each exam shows. Learning progress is saved in the browser, and with the account when signed in.

## Put it online

The app needs a host that runs Node 24 or Docker, and a place to keep accounts: a Postgres database, or a permanent disk. A static host such as GitHub Pages cannot run accounts.

1. Build and run the `Dockerfile`, and set `DATABASE_URL` to a Postgres address (Neon has a free one). Without it, mount a permanent disk at `/data`. On Render with a disk, also set `KEEP_FILES=1`.
2. On the host, set the email values from `.env.example`. Without them nobody can create an account online. Render's free plan blocks SMTP, so use Brevo there.
3. Set `TRUST_PROXY=1` if the host puts a proxy in front of the app. Most do.
4. Use the host's HTTPS address. Sign-in and the Install button need HTTPS.

## Android app

`npm run apk` builds the web app into a signed Android app, `Arya-Learnings.apk`. It needs the Android SDK and Java 21. Papers, lessons and photo reading work offline; accounts use the live site (set `VITE_API` to change its address).

The signing key is `android/arya-learnings.jks` with its password in `android/keystore.properties`. Neither is in the repository. Keep a copy of both: without them, a new version cannot update an installed app. Raise `versionCode` in `android/app/build.gradle` for each new version.

## Licence

The code is under the MIT licence (see `LICENSE`).

The licence does not cover the exam papers in `public/library/`, or the questions copied from them in `tests/` and `scripts/apsc/`. They belong to the exam bodies and the sites that published them, and are here for practice only. If you own one and want it removed, open an issue.
