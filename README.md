# Copy to locale publishes the target locale (localizeStatus)

A minimal reproduction for Payload 3.x: with `experimental.localizeStatus`, the admin's **Copy to locale** publishes the target locale when that locale has never been saved. The copy should be a draft.

Made with `create-payload-app@3.94.2 -t blank` (Postgres). The only changes from the template:

- `src/payload.config.ts`: `experimental: { localizeStatus: true }` and locales `en` (default) and `de`.
- `src/collections/Posts.ts`: one localized `title`, `versions: { drafts: { localizeStatus: true } }`.
- `src/repro.ts`, run by `pnpm repro`.

## Run it

Create a `.env` with an empty Postgres database and any secret:

```sh
DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/payload-copy-to-locale-repro
PAYLOAD_SECRET=change-me
```

Then:

```sh
pnpm install
pnpm repro
```

`pnpm repro` creates a post published in `en`, copies `en` to `de` with `copyDataFromLocale` from `@payloadcms/ui` (what the admin's Copy to locale calls), and reads `de` with `draft: false, fallbackLocale: false` before and after:

```
de before the copy: _status=draft, title=(none)
de after the copy:  _status=published, title=English title
BUG: the copy was published. Expected de to stay a draft.
```

## In the admin

The script calls the function behind the admin's Copy to locale; the steps below were not run by hand.

1. `pnpm dev`, create the first user, create a post with a title in English and publish it.
2. Switch to German: the post is a draft there.
3. Copy to locale, from English to German.
4. The German version is now published, with the English title.

If German is saved once as a draft before the copy, the copy stays a draft.

## Why

`copyDataFromLocale` reads both locales with `draft: true`, merges them and saves the target with `draft: true`. The target has no `_status` of its own, so the merged data carries the source's `_status: 'published'`, and the update saves a write whose data says `published` as published.
