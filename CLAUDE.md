@AGENTS.md

# Sunwai (सुनवाई)

A civic voice network for India. People speak — about anything — in their own language. What they say is sealed as evidence, and when enough independent voices corroborate the same thing, it climbs an evidence ladder and becomes a **published fact brief**: sourced, countable, and pickable up by any newsroom.

The product is the ladder. Capture, ASR, clustering, and filings all exist to feed it.

*Sunwai* means both "being listened to" and "being given a hearing." Filing assistance is a service the platform offers, not the reason it exists.

Read `CONCEPT.md` for the product thesis and `FEASIBILITY.md` for researched ground truth on vendors, APIs, and regulation. **`FEASIBILITY.md` overrides optimism** — if a capability is marked NOT SOLVED there, do not build UI that implies we have it.

---

## Non-negotiables

These are architectural, not stylistic. A change that violates one of these is wrong even if it works and even if it ships faster.

1. **Seal before anything else.** The moment a recording stops, hash + timestamp + persist the raw audio. Transcription, structuring, and publishing all happen *downstream of a sealed original that is never mutated*. A phone seized tomorrow must not take the case with it.

2. **Never rank by engagement.** No like counts, no view counts, no follower counts, no "trending because loud." Things trend here because they are *corroborated*, not because they are watched. Ranking inputs are: integrity-discounted corroboration, how long an authority has stayed silent, stake, and geographic proximity. If someone adds an engagement signal to the feed ranker, that is a revert, not a discussion.

3. **The unit of virality is the cluster, not the post.** Individual testimonies that share a counterparty/location/category merge into a cluster. The cluster surfaces; the individuals don't compete. This is the core mechanic — a cluster is structurally the beginning of a class action.

4. **Testimony and takes are different objects and must never merge.** People may say anything, including opinion. But only *testimony* — first-person, sealed, with a date, a place, and a specific counterparty — rides the corroboration engine or can reach fact standing. A *take* ("I think X about Y") is postable and never corroborable. If takes could be corroborated, 500 people agreeing about a community would manufacture a "fact", and we would have built a machine for laundering consensus into truth. This is the load-bearing safety property of the entire system.

5. **Never issue a "verified" badge.** Publish the evidence, not a verdict: "37 voices across 4 districts, 11 days apart, 2 documents, no official response in 74 days." We are accountable for the counts being real, never for the conclusion. A platform that adjudicates truth in India becomes the target of every fight it rules on.

6. **Corroboration must cost a sealed voice, and is never agreement.** Corroborating is a 90-second first-person recording that must *independently land in the same cluster* — there is no "agree" control, and adding one would be a revert. A non-matching account becomes its own pattern rather than being rejected. A report on someone else's behalf can be published but can never be an independent voice. This is what makes brigading expensive, and it is why `src/lib/integrity/` discounts corroboration that arrives in bursts, from one place, on few devices, or in repeated voices. Raw voice count is the number an attacker optimises, so it must never be the number that decides what rises — rank on `effectiveVoices`, never `voiceCount`. The tests in `src/lib/integrity/integrity.test.ts` encode this; they are safety tests, not feature tests.

7. **Anonymous by default.** No phone number as primary identity. Published audio is pitch/formant-transformed; the sealed original stays encrypted and is released only on the speaker's explicit instruction.

8. **Never claim automated government submission.** There is no third-party API for RTI Online, CPGRAMS, or e-FIR (see `FEASIBILITY.md` §3). We generate the filing and we assist humans in submitting it. Any copy, type name, or function name implying auto-submission is a bug.

9. **The model selects law, it never recalls law.** Statute citations come from the curated table in `src/lib/law/`. An LLM may choose among entries; it may never emit a section number from memory.

10. **Offline-first on the capture path.** Record, seal, and queue must work with no network. Rural India is where this is needed and where the network isn't.

11. **Never build traceability we could be compelled to use.** If we cannot deanonymize a speaker, we cannot be forced to. Absence of capability is the only durable protection.

---

## Stack

- **Next.js 16** (App Router, `src/` dir) + **React 19** + **TypeScript** (strict)
- **Tailwind v4** (CSS-first config in `globals.css`, no `tailwind.config.js`)
- **Drizzle ORM** + Postgres
- **Zod** for every boundary — API input, LLM output, env
- **ASR:** Sarvam Saaras v3 primary (code-mixing support is why), Bhashini fallback, AI4Bharat IndicConformer self-host as the volume endgame. All behind `src/lib/asr/` adapters — never call a vendor SDK directly from a route.
- **LLM:** Anthropic SDK, schema-constrained extraction only

## Layout

```
src/app/              / feed · /speak flow · /c/[slug] pattern · /wire · /brief/[slug]
src/lib/asr/          ASR provider adapters behind one interface
src/lib/seal/         hashing, timestamping, integrity verification
src/lib/structure/    transcript -> IncidentRecord (schema-constrained)
src/lib/claim/        THE CORE: evidence ladder, standing, brief qualification
src/lib/corroborate/  corroboration as independent testimony, not assent
src/lib/integrity/    anti-brigading; discounts manufactured corroboration
src/lib/voiceprint/   speaker distinctness (NULL today — read the header first)
src/lib/cluster/      pattern matching + merge + ranking
src/lib/route/        IncidentRecord -> filing drafts (the later service)
src/lib/law/          curated statute table (the ONLY source of citations)
src/components/       ui.tsx flow primitives · VoiceNote · Avatar · SpeakFlow
src/db/               drizzle schema + migrations
```

## Design

Minimal, iOS-native. Cool grey ground (`--color-bg`), pure white cards floating on it
with large radii and deep soft shadows, near-monochrome with a single amber accent.
Manrope for UI, Mukta for Devanagari.

Two rules that were learned the hard way, after two rejected directions:

- **The content is a human voice, so a voice must be visible on every screen that
  has one.** Statistics *about* audio, with no way to hear anyone, is the failure
  mode this product fell into twice. `VoiceNote` is the primary object.
- **One decision per screen.** Guided flows (`/speak`) render with no app chrome and
  advance through `ui.tsx`'s `PrimaryCircle`, whose ring tracks progress across the
  whole flow. If a screen needs two decisions, it is two screens.

Never put internal machinery in front of a user: no hashes, cluster keys, provider
ids, or file paths on a consumer screen. Sealing reads as reassurance in the
speaker's language, with the proof behind a disclosure.

## Conventions

- Server Components by default; `"use client"` only where an interaction genuinely needs it (recorder, feed filters).
- Every LLM call returns a Zod-validated object. Missing data becomes a **question to ask the user**, never an inferred value.
- Language codes are BCP-47 (`hi-IN`, `bn-IN`, `sat-IN`). Never hardcode Hindi as a default.
- Money in paise (integers). Time in UTC, rendered IST.
- User-facing strings go through `src/lib/i18n/` from day one. Retrofitting i18n onto a vernacular-first product is a rewrite.
- Never log raw transcripts or audio paths at info level. They are sensitive personal data under the DPDP Act.

## Commands

```
npm run dev          # dev server
npm run build        # production build
npm run lint
npm test             # node:test via tsx — includes the integrity safety tests
npx drizzle-kit generate / push
```

## Current state

Pipeline and evidence ladder run end to end against fixtures. No auth, no payments, no real DB yet — see the roadmap in `README.md`.

Two rules for what comes next: do not add auth or payments until capture → seal → structure → ladder works with real voice files, and never weaken an `src/lib/integrity/` test to make a feature pass. If a feature requires loosening those tests, the feature is wrong.
