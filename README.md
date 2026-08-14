# Sunwai · सुनवाई

**Speak what happened. It becomes a sealed record, and the filing the office actually accepts.**

A voice-first civic platform for India. People record a grievance in their own language; it is hashed and timestamped as evidence, structured into an incident record, converted into the specific government filing that applies, and — if they choose — published into a feed that surfaces **patterns rather than personalities**.

*Sunwai* means both "being listened to" and "being given a hearing in court." The gap between those two is the product.

- **`CONCEPT.md`** — the product thesis, feed mechanics, moderation model, launch wedge
- **`FEASIBILITY.md`** — researched ground truth on ASR vendors, government APIs, regulation
- **`CLAUDE.md`** — the non-negotiables, encoded as engineering constraints

---

## Run it

```bash
npm install
npm run dev
```

No API keys needed. With none set, the pipeline runs a realistic code-mixed MGNREGA wage-delay fixture through mock ASR and a stub structurer, so the sealing, routing, and clustering stages are all exercisable on a fresh clone.

For the real pipeline, copy `.env.example` to `.env.local` and add `SARVAM_API_KEY` (₹1,000 free credits) and `ANTHROPIC_API_KEY`.

- `/` — press-and-hold recorder, then the sealed hash, the structured record, the open questions, and the generated filings
- `/feed` — clusters ranked by corroboration, silence, and stake. No engagement signals anywhere

---

## The pipeline

```
record ──▶ SEAL ──▶ transcribe ──▶ structure ──▶ route ──▶ [publish?]
           │                                       │
    sha256 + timestamp,                   RTI / CPGRAMS / NREGA
    before anything else                  complaint, pre-filled
```

| Stage | Module | Notes |
|---|---|---|
| Seal | `src/lib/seal/` | Happens first, unconditionally. A later failure costs a transcript, never the evidence |
| Transcribe | `src/lib/asr/` | Sarvam primary, mock fallback. Vendor-swappable behind one interface |
| Structure | `src/lib/structure/` | Schema-forced tool call, Zod-revalidated. Gaps become questions, never guesses |
| Route | `src/lib/route/` | Statutes selected from a curated table, never recalled by the model |
| Cluster | `src/lib/cluster/` | Merges reports sharing category + place + counterparty |

## What this deliberately does not do

**It does not file with the government automatically.** There is no third-party API for RTI Online, CPGRAMS, or e-FIR — see `FEASIBILITY.md` §3. Every route ends with a human submitting. `SubmissionPath.automated` is typed `false`, not as a placeholder but as a statement about Indian e-governance.

That gap is where the revenue is. Software that generates a perfect RTI is a commodity; a network of people who make sure it gets filed and answered is not.

**It does not rank by engagement.** No likes, views, or follower counts exist in the schema. Clusters rise on corroboration count, how long an authority has been silent, and how much is owed. This is the difference between this and every other place an Indian citizen can complain in public.

---

## Roadmap

**Done — night one**
- [x] Seal → transcribe → structure → route, running end to end
- [x] Statute table with enforced `unverified` gate on filing-readiness
- [x] Publishability gate (first-person, dated, placed, named)
- [x] Cluster keys + engagement-free ranking
- [x] Recorder UI and pattern feed
- [x] Drizzle schema with sealed-original / published-copy separation

**Next**
- [ ] Wire Postgres; persist testimony, clusters, case events
- [ ] Voice-anonymised publish copy (pitch/formant transform)
- [ ] Read `openQuestions` back as audio in the speaker's language (TTS loop)
- [ ] Offline capture queue (IndexedDB + service worker) — rural India is where the network isn't
- [ ] Case thread UI, including logged silence
- [ ] Saathi console: claim a filing, record submission, upload receipt
- [ ] Razorpay for assisted (₹199) and saathi (₹499) tiers

**Before any public launch**
- [ ] Legal review of every statute entry — the table ships `unverified` and is enforced as such
- [ ] Legal entity, grievance officer, takedown process (IT Rules 2021)
- [ ] DPDP Act 2023 consent and data-principal rights
- [ ] Bhashini adapter, to cut ASR cost and for the government-DPI legitimacy story

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind v4 · Drizzle + Postgres · Zod · Anthropic SDK · Sarvam ASR
