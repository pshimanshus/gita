# Sunwai (सुनवाई)

**The civic voice network for India. Speak. Get corroborated. Become fact.**

> *सुनवाई* means two things at once: being listened to, and being given a hearing.
> In India these have drifted apart. The product exists to put them back together.

What YourStory did for Indian startups — made an ecosystem legible, gave founders somewhere to be seen, and in the seeing made "Indian startups" a thing that existed — this does for civic reality. Not a complaint box. A running, sourced picture of what is actually happening in the country, assembled from primary voice.

**The core loop of the business is one sentence:** anyone can speak about anything; what enough independent people separately lived climbs an evidence ladder; what reaches the top is published as a fact brief that any newsroom can pick up.

Filing assistance — turning a spoken grievance into the RTI or complaint the office accepts — is real, built, and monetizable. It is a service this platform offers. It is not the reason the platform exists.

---

## 1. The premise

In India, the people with the strongest case have the weakest paperwork.

A labourer whose MGNREGA wages haven't landed in eleven weeks knows exactly what happened — the date, the muster roll number, the name of the mate who told him to stop asking. He cannot write it down in the form the state accepts. A woman in Barpeta whose father's name is spelled three different ways across four documents knows her family's history in detail. That history is not a document.

Meanwhile the platforms that promise them a voice are optimised for the opposite thing. Social media takes a grievance, converts it into engagement, pays out the engagement in attention, and then deletes the grievance from working memory in 48 hours. Nothing is filed. Nothing is tracked. The outrage was the product.

So there is a gap in the middle: **testimony is abundant, admissible record is scarce.**

Sunwai is built on one claim — that the gap is not a literacy problem or an awareness problem. It's a format problem. People can speak. The state only reads. Something has to sit between the two, and that something should not charge rent in attention.

---

## 2. Why this shape, from CJP's ethos

Citizens for Justice and Peace has, since 2002, worked a model that is unusual among Indian rights organisations: it does not stop at protest. It documents, it trains local paralegals as human rights defenders, it files, and then it stays for the fifteen years the case takes. Its Assam work is essentially a documentation operation. Its hate-speech work is essentially an evidence operation.

Translated into product principles:

| CJP practice | Product principle |
|---|---|
| Testimony collected as evidence, not as content | Every recording is sealed and timestamped at capture, before anything else happens to it |
| Community defenders trained in-district | The app assumes a human network; it does not pretend software replaces one |
| Witness protection as a first concern | Safety defaults beat reach defaults, always |
| Cases followed for years, not news cycles | Silence from an authority is logged as an event, not as an absence |
| Countering hate with verified fact, not counter-hate | Structural rules that make generalised hate literally unpostable |
| Constitutional literacy in the vernacular | The Preamble and the relevant right, read aloud, in the speaker's language |

The last row matters more than it looks. Most people filing a complaint don't know which right was violated. Naming the right — *this is Article 21, this is Section 3(1)(r) of the SC/ST Act, this is Section 25 of the FRA* — is the single largest jump in a complaint's survival odds.

---

## 3. The core loop

Six steps. The user experiences three.

**1. Speak.** Press and hold. Ninety seconds. No account, no phone number, no typing. Twenty-two languages plus the dialects that matter — Bhojpuri, Santhali, Gondi, Sylheti-Assamese, Marwari.

**2. Seal.** The moment the recording ends, the raw audio is hashed, timestamped, geostamped, and written to local storage plus one encrypted remote copy. The original is never edited or overwritten. This happens before the user does anything else, because a phone that gets seized tomorrow should not take the case with it.

**3. Structure.** A model turns the spoken account into an incident record: what happened, where, when, to whom, by whom, which entitlement or right is at stake. Where the account is incomplete, it asks back — *in voice, in the same language* — "Aapne pandrah tareekh boli. Kaunsa mahina tha?" The user never sees a form. A form is produced.

**4. Route.** The structured record becomes the specific paper the specific counterparty accepts: an FIR draft, an RTI, a CPGRAMS submission, an NHRC or state SC/ST commission complaint, an FRA claim, a labour commissioner petition. Pre-filled, printable, in the language the office demands — while the speaker's original stays in Santhali forever.

**5. Publish — optional, and off by default.** The account can enter the public feed, with voice anonymisation applied to the published copy while the sealed original stays encrypted.

**6. Follow.** The case becomes a thread that does not close. Every filing, acknowledgement, hearing, and transfer is appended. So is every non-response: *"Day 42. No reply from the BDO office."* Silence is the most common outcome in Indian grievance redressal and no existing system records it. Recording it is most of the leverage.

---

## 4. The social layer — and the one decision that defines it

**The feed is not ranked by engagement.** This is the product.

Rank by engagement and you have rebuilt Twitter with an Indian accent: the most inflammatory grievance wins, performance beats accuracy, and the quiet man with the muster roll number loses to the loud man with the theory. Every design choice below follows from refusing that.

**Proximity first.** You hear your district before you hear the country. The person best placed to corroborate a wage theft in Latehar lives in Latehar.

**The unit of virality is the pattern, not the post.** Four hundred separate complaints naming the same contractor do not compete with each other for attention — they *merge*. The cluster surfaces, with four hundred voices attached to it. This is the mechanic that matters most, because a cluster is also, structurally, the beginning of a PIL. Individually these people are complainants. Together they are a class.

**No quote-posts. No dunking.** The only responses available are: *corroborate* ("this happened to me too"), *add* (a linked account of your own), or *help* (I am a lawyer, a journalist, a paralegal, a doctor in this district).

**No follower counts.** Standing on Sunwai comes from corroboration received and from cases followed through, not from audience size. A saathi in Chaibasa with eleven completed filings outranks a verified account in Delhi with a hundred thousand followers, and the interface should make that obvious.

**Three roles, borrowed directly from CJP's field model:**
- *Speaker* — anyone, no credentials, no verification required to be heard.
- *Saathi* — the trained local defender. Verifies, converts voice to filing, walks to the thana with the person. This is the load-bearing role.
- *Attester* — a lawyer, journalist, or doctor who attests one specific fact within their competence. Not a blanket blue tick. "Dr. X confirms the injuries are consistent with the account" is useful. "Dr. X is verified" is not.

---

## 4b. The evidence ladder, and the thing it must survive

Everything above feeds one mechanism. A claim climbs:

| Standing | What it means |
|---|---|
| **spoken** | One person said something happened. That is all it means, and we say so |
| **corroborated** | Multiple independent sealed voices, organically dispersed in time and place |
| **attested** | Someone competent vouched for a *specific* fact — "the injuries are consistent with the account", not "this person is verified" |
| **documented** | Paper exists: an RTI reply, a muster roll, a photograph, an official record |
| **established** | Documented, corroborated, and an authority was asked and declined to rebut |
| **contested** | Credible accounts conflict. Shown as conflict; we never resolve it |

**We never issue a "verified" badge.** A badge is a verdict, and a platform that adjudicates truth in India becomes the target of every fight it rules on. Instead we publish the evidence and let the reader conclude: *"37 voices across 4 districts, reported over 11 days, legal attestation, 3 documents, no official response in 74 days."* We are accountable for those counts being real. We are not accountable for the verdict, because we never render one.

### The attack this invites

The moment "corroborated by many" produces "fact", corroboration becomes the thing worth attacking. A platform where 500 accounts can agree something happened is a machine for manufacturing consensus — and the first serious use of such a machine in India would be against a minority. This is not a hypothetical risk to manage later. It is the design problem.

Three properties make manufactured corroboration expensive:

1. **Corroborating costs your own voice.** Ninety seconds, sealed, first-person — not a tap. You cannot brigade with a script, and every speaker leaves an acoustic fingerprint comparable across accounts without ever storing an identity.
2. **Real events disperse; fabricated ones concentrate.** Same hour, same device pool, same grid cell, same four voices wearing forty names. Dispersion is measured, not assumed.
3. **The discount hits standing, not visibility.** We do not shadow-ban. We mark the pattern and show the reader: *"corroboration pattern: concentrated in one location, repeated speakers across accounts — counted at 24% weight."*

In the working build, a manufactured cluster of **44 voices ranks below a genuine cluster of 9**, is flagged, and cannot qualify for a fact brief. That behaviour is locked by tests that are treated as safety properties, not features.

### And the one rule that makes it all hold

People must be able to speak about anything — a policy, a politician, a social issue. Refusing opinion would make this a complaint box, not a public square. But opinion and testimony obey different physics:

- **Testimony** — "this happened to me" — is sealed, corroborable, and can reach fact standing.
- **A take** — "I think X about Y" — is postable, and can *never* be corroborated or become fact.

If takes could ride the corroboration engine, agreement would masquerade as evidence. Corroboration only means something when what is corroborated is a first-person account of a specific event. That single line is what separates a civic voice network from a consensus laundry.

---

## 5. From complaint to news

The ambition is bigger than a filing tool: this should be the place where what is actually happening in India becomes visible, at country scale, in public. That requires resolving a real contradiction rather than pretending it isn't there.

**The contradiction:** "trending complaints everyone can see" and "never rank by engagement" appear to be opposites. If nothing trends, nothing travels, and a grievance nobody sees changes nothing. But the moment attention decides what rises, the loudest wins and we have rebuilt the thing we exist to replace.

**The resolution: something trends because it is corroborated, not because it is watched.**

A cluster rises on three inputs, none of which a person can manufacture by performing:

- **How many people independently lived it.** Corroboration is expensive to fake and cheap to verify, because each voice carries a sealed original and a place.
- **How long an authority has been silent.** A 74-day non-response on a filing with a 30-day statutory clock is a fact about the state, not a sentiment about it.
- **How much is owed.** ₹5,18,000 unpaid across 37 workers in one block is a number, and numbers travel.

That is a trending algorithm. It just has no attention term in it. Virality here means *the pattern got big enough to be undeniable*, and getting big requires more people to have actually been harmed — which is the only kind of amplification that deserves to work.

**Why this becomes news rather than noise.** A newsroom cannot run a story off a viral tweet; it needs a place, a counterparty, a number, and people willing to be quoted. A Sunwai cluster is *already that*: 37 sealed testimonies, one named block office, ₹5,18,000, 12 filings, 74 days of silence, all timestamped. We are not asking journalists to trust us — we are handing them a structured, sourced, pre-reported brief, with the primary audio available where speakers consented to release it.

This is the second product, and it is where the platform stops being a utility and starts being infrastructure. **Cluster briefs, published as a public wire.** Free for anyone to read; paid structured access for newsrooms, law schools, and researchers who want the underlying anonymised, consented data. The unit of news is the pattern — which is exactly the unit the feed already produces, so the newsroom layer costs us almost nothing to build once clustering works.

**And the loop closes.** A cluster that becomes a story gets a response from the administration far more often than a filing that doesn't. That response is logged back onto the same thread, visible to all 37 people. Coverage stops being the end of the story and becomes an event in the case.

---

## 6. Safety, which is not a feature here

Speaking up in India carries real cost, and the cost is not evenly distributed. A concept that treats safety as a settings screen is a concept that will get someone hurt.

- **Anonymity is the default, not an option.** No phone number as identity. In a country where the number is the Aadhaar is the identity, requiring one is requiring exposure.
- **Two copies, two purposes.** The published copy gets voice anonymisation — pitch and formant transformation that destroys speaker identification while preserving the emotional content that makes testimony land. The sealed original, which is what a court would need, stays encrypted and is released only on the speaker's explicit instruction.
- **Offline-first.** Recording, sealing, and structuring work with no network. Rural India is where this is needed and rural India is where the network isn't.
- **Dead-hand release.** "If I do not check in for seven days, send this to these three people." A witness-protection instinct, made into a toggle.
- **Defensible language by construction.** Criminal defamation and the newer BNS provisions are the standard instruments for silencing complainants. The drafting layer keeps output inside first-person testimony — *this happened to me* — rather than accusation, because that distinction is the difference between a complaint and a case against you.

---

## 7. Moderation, which is the actual hard problem

Any Indian platform built for raising voice will, within a month, be flooded with two things: communal hate wearing the costume of grievance, and fabricated complaints weaponised against minorities and against women. CJP's own core work is countering exactly this. So it cannot be a trust-and-safety afterthought bolted on at Series A. It is a founding constraint, and it is solved structurally rather than by an army of moderators.

**One rule does most of the work: testimony must be first-person and specific.** *I, my family, my village. This date. This place. This person or this office.* Commentary-only posts don't publish. Claims about a *group* rather than an *incident* don't publish.

This single constraint is close to fatal for hate speech, because hate speech is generalising by nature. It cannot survive a format that demands a date, a place, and a first person. What it removes from the platform is precisely the thing that makes other platforms ungovernable.

Two corollaries:
- Hate *experienced* is a first-class category with its own filing path — the descendant of CJP's Hate Hatao work. Reporting hate directed at you is testimony. Producing hate is not.
- Contested clusters get shown as contested. Where two accounts of the same incident conflict, both appear. The product does not adjudicate; it records that adjudication is owed.

---

## 8. The wedge

Do not launch as a general platform for Indian grievance. It will be captured before it is useful.

Launch on **MGNREGA wage delays and job card denials.**

The reasoning: enormous scale; a statutory entitlement with a defined number attached, so "was this violated" has an answer; a defined administrative counterparty with a clock on it; low retaliation risk relative to caste or communal cases; overwhelmingly rural and low-literacy, which is exactly where voice-first beats every text interface; and — critically — non-communal, so the first ten thousand users are not a battlefield.

Win there, prove that filings actually move money, and earn the right to carry the harder categories: land and forest rights, custodial violence, hate crime, citizenship documentation.

The sequencing is not timidity. A tool for raising voice is only trusted if its first cohort got paid.

---

## 9. What kills this

Stated plainly, because the failure modes are more interesting than the features.

1. **The state.** A platform aggregating grievances against the administration is a takedown target under Section 69A and a traceability target under the 2021 IT Rules. Traceability demands are existentially incompatible with anonymous testimony. This is not fully solvable by engineering; it is partly an entity-structure and jurisdiction question, and it should be answered before the first line of code, not after the first notice.

2. **Funding structure.** FCRA makes foreign philanthropic funding a liability for Indian rights work. Ads are excluded — ads mean engagement ranking means the exact failure this product exists to avoid. That leaves domestic CSR, small-ticket individual giving, and paid structured access for newsrooms, law schools, and researchers working on anonymised, consented pattern data. This is a real but narrow path.

3. **The cold start is a field problem, not a growth problem.** Sunwai's value depends on saathis existing in districts. Software cannot summon them. This is why the CJP framing is load-bearing rather than decorative: the app is an instrument for an existing field network, not a network conjured by an app. Built without one, it degrades into another feed.

4. **One traced speaker ends it.** If a retaliation is ever traced back through the platform, trust does not recover. Every architectural decision should be made by asking what a seized phone and a hostile subpoena would yield.

5. **Success without follow-through is the quiet failure.** If clusters surface and nothing gets filed, the product has become outrage media with better rules. The metric that matters is not voices recorded. It is **filings acknowledged, and money or orders moved.**

---

## 10. What it is, in one line

Not a place to be heard. A place where being heard leaves a record that someone has to answer.

---

*Concept note. No implementation yet.*
