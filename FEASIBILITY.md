# Feasibility: can we actually build this?

Researched August 2026. This document exists to stop us from building on assumptions.

**Short answer: the AI half is solved and cheap. The government-submission half has no API and never will on our timeline. That boundary is not a blocker — it is where the revenue is.**

---

## 1. Voice → text (SOLVED, cheap)

Three real options, and we should use two of them.

| Option | What it is | Cost | Verdict |
|---|---|---|---|
| **Sarvam AI — Saaras v3** | 22 Indian languages, trained on 1M+ hours of real Indian audio, code-mixing (Hinglish/Tanglish), speaker diarization, word-level timestamps, WebSocket streaming | **₹30/hour ≈ ₹0.50/min**, ₹1,000 free credits on signup | **Primary.** Code-mixing support is the deciding factor — real Indian speech is not monolingual |
| **Bhashini** (MeitY, Govt of India) | National DPI for languages. 300+ models, ASR/MT/TTS/OCR across 22 scheduled languages | **Free for non-commercial**, discounted commercial tiers | **Fallback + non-commercial tier.** Government-run, so it also gives us a legitimacy story |
| **AI4Bharat IndicConformer 600M** | IIT Madras. First open-source ASR covering all 22 official languages at scale. MIT licensed | **Self-host — GPU cost only** | **Endgame.** At volume, self-hosting kills the per-minute cost entirely |

**Cost reality check:** 90-second testimony ≈ ₹0.75 on Sarvam. 10,000 testimonies/month ≈ **₹7,500/month**. This is nothing. ASR is not our constraint.

The dialects I named in the concept (Bhojpuri, Santhali, Gondi) are **not** all covered. Santhali and Gondi are weak-to-absent across all three. Assume Hindi, Bengali, Marathi, Tamil, Telugu, Kannada, Malayalam, Gujarati, Punjabi, Odia, Assamese work well; treat the rest as a research problem, not a launch dependency.

## 2. Text → structured incident → legal draft (SOLVED)

This is a Claude/LLM task and a well-shaped one: constrained extraction into a fixed schema, then template-filling with a citation layer. Not speculative.

What makes it work rather than hallucinate:
- Extraction outputs a **strict schema**, not prose. Missing fields come back as questions, never as guesses.
- Statute citations come from a **curated local table** we maintain (RTI Act sections, SC/ST Act, FRA, MGNREGA Schedule II, BNS), not from model memory. The model *selects* from the table; it does not *recall* law.
- Every generated draft is marked as a draft and shows the raw testimony beside it.

## 3. Draft → actually filed with the government (NOT SOLVED — and it's structural)

This is the part I was vague about in the concept note. Here is the truth:

**RTI Online (rtionline.gov.in): no public API.** Web form only. Has a payment gateway (₹10 fee, UPI/netbanking/cards). Filing is a human sitting at a browser.

**CPGRAMS (pgportal.gov.in): API exists, but it is government-to-government.** As of the latest DARPG figures, ~17 States/UTs and 4 Central Ministries are API-integrated with CPGRAMS. That integration is for *other government grievance portals*, not for private platforms. There is no third-party developer program.

**FIR / e-FIR:** state-by-state CCTNS citizen portals, wildly inconsistent, no unified API. Several states accept e-FIR for limited offence categories only.

**Conclusion: we cannot promise automated submission.** Any product copy that implies "we file it for you, automatically" is a lie we would get caught in within a week.

### What we do instead — and why it's better

Three legal, proven paths, none of which need an API:

1. **Generate + hand off.** Produce the filled, correct, printable application and walk the user through submitting it themselves. Free tier. This alone is a large improvement over the status quo, because the failure mode today is not submission — it's writing a complaint that doesn't get rejected.

2. **Assisted filing (paid).** A human on our side files it on the user's behalf. **This is an established, legal, commercial category in India** — OnlineRTI, FileMyRTI, and RTIwala all run exactly this business today, charging per filing. We are not inventing a regulatory posture; we are entering an existing one with a better front-end.

3. **The saathi network (paid, and the real moat).** Trained local agents who file, follow up, and physically accompany. **Haqdarshak has already proven this exact model at national scale** — 10,000+ trained field agents, 1M+ citizens reached, **₹500+ crore of government welfare actually channeled**. Critically, their revenue comes primarily from CSR and corporate/FI partnerships rather than from the poor themselves, with only small fees charged to individuals.

**The reframe:** the missing API is not a hole in the product. It is the product. Software that generates a perfect RTI is a commodity. A network of people who make sure it gets filed, tracked, and answered is not. The un-automatable step is the defensible one.

## 4. Payments (SOLVED)

Razorpay or Cashfree, UPI-first. Standard. Not a risk. Defer until there is something worth paying for.

## 5. Regulatory surface (MANAGEABLE NOW, SERIOUS LATER)

**Below 50 lakh (5 million) registered users, we are an ordinary intermediary.** Light obligations. That is a lot of runway and we should not pre-build for a scale we don't have.

**At 50 lakh registered users we become a Significant Social Media Intermediary** under the IT Rules 2021, which triggers:
- Chief Compliance Officer, Nodal Contact Person, and Resident Grievance Officer — **all three must reside in India**
- Monthly compliance reports, published
- 36-hour takedown on government/court-flagged content; 24 hours for nudity/morphed images

**The clause that actually matters to us:** the government may designate *any* intermediary as significant if its service poses "a material risk to the sovereignty or integrity of India, security of the State." A platform aggregating grievances against the administration is precisely the kind of service that clause was written for. **Assume we can be designated early, regardless of user count.** Design so that compliance is survivable rather than fatal:

- Sealed originals encrypted such that a takedown of published content does not destroy the speaker's evidence
- Legal entity, grievance officer, and takedown process in place *before* we need them, not after the first notice
- Never build a traceability capability we would then be compelled to use

Also live and unresolved for us: **DPDP Act 2023** obligations (consent, purpose limitation, data principal rights) over what is unambiguously sensitive personal data, and **criminal defamation / BNS exposure** for published testimony. Both need real legal advice before public launch, not after.

---

## Verdict

| Layer | Status |
|---|---|
| Voice capture, offline, sealed | Build it. Standard web APIs |
| ASR, 10+ Indian languages | Solved. ₹0.50/min, or free via Bhashini |
| Structuring + legal drafting | Solved with schema-constrained LLM + curated statute table |
| Auto-submission to govt portals | **Not possible.** No third-party API. Do not promise it |
| Assisted/human filing | Legal, proven, and monetizable today |
| Payments | Solved, defer |
| Intermediary compliance | Fine until 50 lakh users — but assume early designation |

**Nothing here says stop. One thing says: never claim we file it automatically.**

---

## Sources

- [Sarvam AI — Speech to Text](https://www.sarvam.ai/speech-to-text) · [API Pricing](https://www.sarvam.ai/api-pricing)
- [Bhashini — Pricing](https://www.bhashini.ai/pricing) · [Bhashini APIs docs](https://dibd-bhashini.gitbook.io/bhashini-apis/available-models-for-usage)
- [AI4Bharat IndicConformer](https://ai4bharat.iitm.ac.in/areas/model/ASR/IndicConformer) · [indic-conformer-600m-multilingual on HF](https://huggingface.co/ai4bharat/indic-conformer-600m-multilingual)
- [RTI Online portal](https://rtionline.gov.in/)
- [CPGRAMS / pgportal](https://pgportal.gov.in/) · [DARPG on API integration of state portals](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2223804&reg=3&lang=2)
- [OnlineRTI pricing](https://onlinerti.com/pricing) · [Comparison of Indian RTI filing services](https://filemyrti.com/blog/best-rti-filing-service-india-comparison)
- [Haqdarshak](https://www.haqdarshak.com/) · [Acumen case study](https://acumen.org/case-studies/haqdarshak/) · [WEF: Scaling Social Protection in India](https://reports.weforum.org/docs/WEF_The_Art_of_AI_for_Impact_Haqdarshak_2026.pdf)
- [IT Rules 2021 — SSMI 50 lakh threshold](https://www.tribuneindia.com/news/nation/govt-sets-50-lakh-users-threshold-to-define-significant-social-media-intermediary-under-it-rules-218237) · [Intermediary rules overview](https://www.mondaq.com/india/social-media/1044060/intermediaries-and-digital-media-rules-2021)
