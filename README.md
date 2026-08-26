# Sunwai · सुनवाई

**Speak. Get corroborated. Become fact.**

The civic voice network for India. Anyone can speak — about anything — in their own language. What they say is sealed as evidence; when enough independent people separately lived the same thing, it climbs an evidence ladder; what reaches the top is published as a **fact brief** any newsroom can pick up.

The product is the ladder. Capture, ASR, clustering, and filing assistance all exist to feed it.

*Sunwai* means both "being listened to" and "being given a hearing." The gap between those two is the product.

- **`CONCEPT.md`** — the product thesis, feed mechanics, moderation model, launch wedge
- **`FEASIBILITY.md`** — researched ground truth on ASR vendors, government APIs, regulation
- **`CLAUDE.md`** — the non-negotiables, encoded as engineering constraints

---

## Walk the prototype

```bash
npm install
npm run dev
```

**No API keys, no microphone, no database.** Every screen is reachable, and every branch of the logic can be triggered deliberately — open the scenario picker under any record button and pick one.

Real ASR is deliberately *not* the prototype path: it needs mic permission and returns something different every run, so you can't walk anyone through a flow. The transcript is replayed from a fixture; everything downstream is real — genuinely hashed and sealed, genuinely matched, genuinely scored.

**The five-minute walkthrough:**

1. **`/`** — the feed. Every card leads with a person you can play. Note the manufactured 44-voice cluster sitting *below* a real 9-voice one.
2. **`/speak`** — a guided flow, one decision per screen: record → what we heard → each open question alone → sealed. The ring on the black circle tracks progress across the whole flow.
3. **Open the Latehar pattern** → the count as people, then every voice in the cluster, playable.
4. **Corroborate it** with each scenario in turn — this is the core mechanic, and each one lands differently:

   | Scenario | Outcome |
   |---|---|
   | Wage delay — Latehar | `corroborates / exact` — counted as an independent voice |
   | Same block, office named differently | `corroborates / partial` — counted, flagged for review |
   | Health centre — Nashik | `new_pattern` — real testimony, different story, not a rejection |
   | An opinion | `not_testimony` — postable, never corroborating |
   | Reported for a neighbour | `not_testimony` — publishable, never an *independent* voice |

5. **`/wire`**, then a brief — the payoff. What a newsroom picks up, with what it does *not* establish given equal weight.

For the real pipeline, copy `.env.example` to `.env.local` and add `SARVAM_API_KEY` (₹1,000 free credits) and `ANTHROPIC_API_KEY`. The scenario picker is ignored once a real ASR key is set.

---

## The pipeline

```
record ─▶ SEAL ─▶ transcribe ─▶ structure ─▶ cluster ─▶ LADDER ─▶ fact brief
          │                                              │
   sha256 + timestamp,                          integrity-discounted
   before anything else                         corroboration decides
                                                        │
                                                  route ─▶ RTI / CPGRAMS
                                                        (the later service)
```

| Stage | Module | Notes |
|---|---|---|
| Seal | `src/lib/seal/` | Happens first, unconditionally. A later failure costs a transcript, never the evidence |
| Transcribe | `src/lib/asr/` | Sarvam primary, mock fallback. Vendor-swappable behind one interface |
| Structure | `src/lib/structure/` | Schema-forced tool call, Zod-revalidated. Gaps become questions, never guesses |
| Cluster | `src/lib/cluster/` | Merges reports sharing category + place + counterparty |
| **Claim** | **`src/lib/claim/`** | **The core.** Evidence ladder, standing, and what qualifies for a brief |
| **Corroborate** | **`src/lib/corroborate/`** | A corroboration is a testimony that independently lands in the same cluster |
| **Integrity** | **`src/lib/integrity/`** | **The moat.** Discounts corroboration that looks manufactured |
| Route | `src/lib/route/` | Statutes selected from a curated table, never recalled by the model |

### Standing, not badges

A claim is `spoken` → `corroborated` → `attested` → `documented` → `established`, or `contested`. There is no "verified" badge anywhere in the system. We publish the evidence — *"37 voices across 4 districts, reported over 11 days, legal attestation, 3 documents, no official response in 74 days"* — and the reader concludes. We are accountable for the counts being real, never for the verdict.

### Corroboration is not agreement

There is no "I agree" button anywhere in the product, and there never will be. To corroborate a pattern you record **your own ninety seconds** — sealed, transcribed, structured like any other testimony — and the system checks whether your account independently describes the same thing.

This removes the "corroborate anything" attack: you cannot attach your voice to a cluster you know nothing about, because your own account has to describe it. It also means every corroboration is itself standalone evidence if the cluster is later split or contested. A report filed on someone else's behalf is welcome and publishable, but it can never be an independent voice — otherwise one person files forty accounts for forty neighbours and calls it corroboration.

### The attack, and the defense

Once corroboration produces fact, corroboration is what gets attacked. Corroborating costs a sealed 90-second first-person recording, not a tap; `src/lib/integrity/` then discounts corroboration that arrives in bursts, from one grid cell, on few devices, or in repeated voices.

Demo output — a manufactured cluster with **more raw voices than any real one** losing to a genuine 9-voice cluster:

```
RANK  RAW  EFF   INTEG  STANDING      BRIEF  WHO
 1     37  28.1   100%  established   yes    Gram Panchayat, Barwadih
 2     14   9.4   100%  established   yes    Circle Office, Barpeta
 3      9   5.3   100%  corroborated  no     Primary Health Centre, Sinnar
 4     44   5.2    24%  corroborated  no     Coordinated campaign (demo)
```

`npm test` locks this. Those are safety tests, not feature tests — **never weaken one to make a feature pass.**

## What this deliberately does not do

**It does not file with the government automatically.** There is no third-party API for RTI Online, CPGRAMS, or e-FIR — see `FEASIBILITY.md` §3. Every route ends with a human submitting. `SubmissionPath.automated` is typed `false`, not as a placeholder but as a statement about Indian e-governance.

That gap is where the revenue is. Software that generates a perfect RTI is a commodity; a network of people who make sure it gets filed and answered is not.

**It does not rank by engagement.** No likes, views, or follower counts exist in the schema. Clusters rise on corroboration count, how long an authority has been silent, and how much is owed. This is the difference between this and every other place an Indian citizen can complain in public.

---

## Roadmap

**Done — night one**
- [x] Seal → transcribe → structure → cluster → ladder, running end to end
- [x] Evidence ladder with descriptive standing and no verified badge
- [x] Integrity scoring that defeats a 44-voice brigade, with tests
- [x] Testimony/take split so opinion can never be corroborated into fact
- [x] Statute table with enforced `unverified` gate on filing-readiness
- [x] Cluster keys + engagement-free ranking on effective (not raw) voices
- [x] Recorder UI and pattern feed showing evidence lines
- [x] Drizzle schema with sealed-original / published-copy separation

**Done — corroboration**
- [x] Corroborate by recording your own account, never by tapping agree
- [x] Match strength (exact / partial / none); non-matches become their own pattern
- [x] First-person gate — a report on someone else's behalf cannot be an independent voice
- [x] Missing voice prints treated as *unknown*, with weight redistributed and the gap disclosed

**Next**
- [ ] Voice-print embedding (ECAPA-TDNN + LSH, non-invertible) — the one integrity signal still inert
- [ ] Take composer, structurally separated from testimony
- [ ] Fact brief generator + the public wire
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
