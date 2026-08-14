@AGENTS.md

# Sunwai (सुनवाई)

A voice-first civic platform for India. People speak a grievance in their own language; it becomes a sealed evidentiary record, a filled government filing, and — if they choose — a public post in a feed that surfaces **patterns** rather than personalities.

*Sunwai* means both "being listened to" and "being given a hearing in court." The product exists to close the gap between those two.

Read `CONCEPT.md` for the product thesis and `FEASIBILITY.md` for researched ground truth on vendors, APIs, and regulation. **`FEASIBILITY.md` overrides optimism** — if a capability is marked NOT SOLVED there, do not build UI that implies we have it.

---

## Non-negotiables

These are architectural, not stylistic. A change that violates one of these is wrong even if it works and even if it ships faster.

1. **Seal before anything else.** The moment a recording stops, hash + timestamp + persist the raw audio. Transcription, structuring, and publishing all happen *downstream of a sealed original that is never mutated*. A phone seized tomorrow must not take the case with it.

2. **Never rank by engagement.** No like counts, no view counts, no follower counts, no "trending because loud." Ranking inputs are: geographic proximity, corroboration count, pattern-cluster size, and filing status. If someone adds an engagement signal to the feed ranker, that is a revert, not a discussion.

3. **The unit of virality is the cluster, not the post.** Individual testimonies that share a counterparty/location/category merge into a cluster. The cluster surfaces; the individuals don't compete. This is the core mechanic — a cluster is structurally the beginning of a class action.

4. **First-person, specific, or it does not publish.** Every publishable testimony must assert *I / my family / my village*, a date, a place, and a specific counterparty. Claims about a group rather than an incident are rejected at validation. This single rule is our primary hate-speech defense — hate speech is generalising by nature and cannot survive a format that demands a first person and a date.

5. **Anonymous by default.** No phone number as primary identity. Published audio is pitch/formant-transformed; the sealed original stays encrypted and is released only on the speaker's explicit instruction.

6. **Never claim automated government submission.** There is no third-party API for RTI Online, CPGRAMS, or e-FIR (see `FEASIBILITY.md` §3). We generate the filing and we assist humans in submitting it. Any copy, type name, or function name implying auto-submission is a bug.

7. **The model selects law, it never recalls law.** Statute citations come from the curated table in `src/lib/law/`. An LLM may choose among entries; it may never emit a section number from memory.

8. **Offline-first on the capture path.** Record, seal, and queue must work with no network. Rural India is where this is needed and where the network isn't.

9. **Never build traceability we could be compelled to use.** If we cannot deanonymize a speaker, we cannot be forced to. Absence of capability is the only durable protection.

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
src/app/              routes; (public) feed, (record) capture, api/
src/lib/asr/          ASR provider adapters behind one interface
src/lib/seal/         hashing, timestamping, integrity verification
src/lib/structure/    transcript -> IncidentRecord (schema-constrained)
src/lib/route/        IncidentRecord -> filing drafts
src/lib/law/          curated statute table (the ONLY source of citations)
src/lib/cluster/      pattern matching + merge
src/db/               drizzle schema + migrations
```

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
npx drizzle-kit generate / push
```

## Current state

Scaffolding and core pipeline interfaces. No auth, no payments, no real DB yet — see the roadmap at the bottom of `README.md`. Do not add auth or payments until the record → seal → structure → route path works end to end with a real voice file.
