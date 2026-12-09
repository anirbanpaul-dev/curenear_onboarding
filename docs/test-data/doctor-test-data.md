# Doctor onboarding — manual test data (4 records)

Use this file to create four doctor drafts by hand in the Provider Onboarding portal and walk the whole
wizard. The values follow the field registry (`packages/shared/src/fields`), so they pass the same
validation the form uses: mobile numbers start 6–9 and are 10 digits, PIN codes are valid 6-digit
Indian PINs, dates are `YYYY-MM-DD`, times are `HH:MM`, fees are in rupees.

Nothing here is imported automatically — the portal has no provider import; type the values in.

---

## Before you start

1. **Log in** as an administrator or staff user who can create providers.
2. **Create one draft per doctor:** Providers → New provider. On the start screen choose the provider
   type, then fill **Legal name**, **Mobile number** and **Primary PIN code** from the table below.
   The legal name is the provider title used in lists; it is not the same as the public display name.
3. **Prepare dummy upload files.** Uploads accept PDF, JPG or PNG, up to 10 MB. Any small file works,
   for example:
   - `registration.pdf`, `degree.pdf` — any 1-page PDF
   - `photo.jpg`, `logo.png` — any small image
4. **Storage must be reachable.** Uploads go to S3-compatible storage. In local development that means
   MinIO/S3 must be running and configured (`S3_*` in `.env`); otherwise uploads fail even though the
   rest of the form saves.

### Start-screen values

| # | Provider type | Legal name | Mobile | Primary PIN |
|---|---|---|---|---|
| 1 | Doctor | Dr. Ananya Sen | 9000000001 | 700001 |
| 2 | Doctor | Dr. Rajarshi Mukherjee | 9000000002 | 700019 |
| 3 | Doctor | Dr. Farah Khan | 9000000003 | 700017 |
| 4 | Doctor | Dr. Vivek Nair | 9000000004 | 700029 |

The wizard then shows these steps: Registered office address → Locations / branches → Authorized
signatory → Designated contacts → Insurance → Service area → Public profile and publication permission
→ Declarations → Identity and registration → Qualifications and specialty → Practice locations →
Appointments, fees and operations → Disclosures and ethics → Consent and agreement → Review and submit.

---

## Doctor 1 — Dr. Ananya Sen (general medicine)

**Registered office address**

| Field | Value |
|---|---|
| Address line 1 | 18 Park Street |
| Address line 2 | Near Park Street crossing |
| Landmark | Park Street metro |
| City / town | Kolkata |
| District | Kolkata (choose after State) |
| State | West Bengal |
| PIN code | 700001 |

**Locations / branches → Add location**

| Field | Value |
|---|---|
| Location name | Sen Clinic, Park Street |
| Location type | clinic |
| Address line 1 | 18 Park Street |
| City / town | Kolkata |
| PIN code | 700001 |
| Booking phone | 9000000001 |
| Primary location | ticked |
| Publicly listed | ticked |
| Operating hours | Mon, Wed, Fri: opens 10:00, closes 13:00; Tue, Thu: opens 17:00, closes 20:00 |

**Authorized signatory**

| Field | Value |
|---|---|
| Name | Ananya Sen |
| Designation | Proprietor |
| Mobile | 9000000001 |
| Email | ananya.sen@example.com |

**Designated contacts**

| Role | Name | Phone | Email |
|---|---|---|---|
| Booking / orders contact | Ananya Sen | 9000000001 | ananya.sen@example.com |
| Complaint / grievance officer | Ananya Sen | 9000000001 | ananya.sen@example.com |
| Data security / breach contact | Ananya Sen | 9000000001 | ananya.sen@example.com |
| Legal notice contact | Dr. Ananya Sen | 9000000001 | ananya.sen@example.com |

Legal notice address: line 1 `18 Park Street`, city `Kolkata`, state `West Bengal`, PIN `700001`.
(Emergency and billing contacts are optional for doctors — leave them empty.)

**Insurance (optional, but useful to test the policy list)**

| Field | Value |
|---|---|
| Insurance type | professional indemnity |
| Insurer | National Insurance Co. |
| Policy number | PI/2026/1001 |
| Sum insured (₹) | 2500000 |
| Valid from | 2026-04-01 |
| Valid to | 2027-03-31 |

**Service area** — optional for doctors; leave empty.

**Public profile and publication permission**

| Field | Value |
|---|---|
| Display name | Dr. Ananya Sen |
| Short description (factual) | General physician in central Kolkata with 13 years of experience in adult primary care, diabetes and hypertension. |
| Logo | optional — pick document type **Profile logo**, upload `logo.png` |
| Photographs | optional — pick **Profile photographs**, upload `photo.jpg` |
| Languages spoken | English, Bengali, Hindi |
| Publish photograph | ticked |
| Approved public fields | profile_display_name, profile_description, profile_languages, locations |

**Declarations** — tick all eight:
Accuracy · Authority · Licences · Change notices · Verification · No inducements ·
No misleading claims · Privacy notice.

**Identity and registration**

| Field | Value |
|---|---|
| Full name (with title) | Dr. Ananya Sen |
| Photograph | optional — upload `photo.jpg` |
| Medical registration number | WBMC/68421 |
| Registering authority / council | West Bengal Medical Council |
| Registration date | 2012-08-16 |
| Registration valid until | leave empty (only where the council requires renewal) |
| Registration certificate | required — pick **Medical registration certificate**, upload `registration.pdf` |
| System of medicine | allopathy |

**Qualifications and specialty**

| Qualification row | Degree | University / institution | Year | Certificate |
|---|---|---|---|---|
| 1 | MBBS | Medical College, Kolkata | 2010 | optional — `degree.pdf` |
| 2 | MD (General Medicine) | IPGMER, Kolkata | 2014 | optional — `degree.pdf` |

- Recognized specialty: **general medicine**
- Super-specialty / areas of interest: endocrinology
- Specialty qualification certificate: optional (only when a specialty qualification is claimed)
- Years of experience: 13
- Languages: English, Bengali, Hindi

**Practice locations → Add row**

| Field | Value |
|---|---|
| Practice type | own clinic |
| Linked establishment | None |
| Location → line 1 / line 2 / landmark | 18 Park Street / Near Park Street crossing / Park Street metro |
| Location → city / district / state / PIN | Kolkata / Kolkata / West Bengal / 700001 |
| Consultation timings | Mon 10:00–13:00, slot 15 · Tue 17:00–20:00, slot 20 · Wed 10:00–13:00, slot 15 · Thu 17:00–20:00, slot 20 · Fri 10:00–13:00, slot 15 |
| In-clinic consultation fee (INR) | 800 |
| Follow-up fee (INR) | 500 |
| Follow-up validity (days) | 15 |
| Public appointment contact | 9000000001 |
| Establishment licence of the location | leave empty (only for linked establishments) |

**Appointments, fees and operations**

| Field | Value |
|---|---|
| Who confirms appointments | doctor |
| Confirmation method | WhatsApp |
| Reliable response contact | Ananya Sen · 9000000001 · ananya.sen@example.com |
| Cancellation process | Patients may reschedule or cancel up to 4 hours before the appointment by phone or WhatsApp. No cancellation charge. |
| Deposits / cancellation charges | No deposit. A no-show may be charged the consultation fee. |
| Consultation fee collection | doctor |
| Patient complaint contact | Ananya Sen · 9000000001 · ananya.sen@example.com |

Leave the other fields in this section empty; the common Insurance step already holds the policy.

**Disclosures and ethics**

| Question | Answer |
|---|---|
| Any suspension, cancellation or material restriction? | No (leave Details empty) |
| Pending disciplinary proceedings? | No |
| Interested in teleconsultation later? | Yes |
| No testimonials, before-after photos or prohibited advertising | ticked |

**Consent and agreement**

- Tick: Publication permission, Privacy Notice, and all nine declarations (the eight common ones plus
  “Professional advertising”).
- How was it captured: **Attested in person**; Attested by: `CureNear onboarding staff`.
- Click **Record consent**.
- Partner agreement: Date signed `2026-11-23`, Place `Kolkata`, Signed by `Ananya Sen`, Designation
  `Proprietor`, Execution method **Collected in person** (no upload needed), then **Record signed
  agreement**.

---

## Doctor 2 — Dr. Rajarshi Mukherjee (paediatrics)

**Registered office address**

| Field | Value |
|---|---|
| Address line 1 | 27/1A Gariahat Road |
| Address line 2 | Near Golpark crossing |
| Landmark | Golpark |
| City / town | Kolkata |
| District | Kolkata |
| State | West Bengal |
| PIN code | 700019 |

**Locations / branches → Add location**

| Field | Value |
|---|---|
| Location name | Mukherjee Child Care |
| Location type | clinic |
| Address line 1 | 27/1A Gariahat Road |
| City / town | Kolkata |
| PIN code | 700019 |
| Booking phone | 9000000002 |
| Primary location | ticked |
| Publicly listed | ticked |
| Operating hours | Mon–Sat: opens 09:30, closes 12:30; Mon, Wed, Fri: opens 17:00, closes 19:30 |

**Authorized signatory**

| Field | Value |
|---|---|
| Name | Rajarshi Mukherjee |
| Designation | Owner |
| Mobile | 9000000002 |
| Email | rajarshi.mukherjee@example.com |

**Designated contacts**

| Role | Name | Phone | Email |
|---|---|---|---|
| Booking / orders contact | Rajarshi Mukherjee | 9000000002 | rajarshi.mukherjee@example.com |
| Complaint / grievance officer | Rajarshi Mukherjee | 9000000002 | rajarshi.mukherjee@example.com |
| Data security / breach contact | Rajarshi Mukherjee | 9000000002 | rajarshi.mukherjee@example.com |
| Legal notice contact | Dr. Rajarshi Mukherjee | 9000000002 | rajarshi.mukherjee@example.com |

Legal notice address: line 1 `27/1A Gariahat Road`, city `Kolkata`, state `West Bengal`, PIN `700019`.

**Insurance (optional)**

| Field | Value |
|---|---|
| Insurance type | professional indemnity |
| Insurer | New India Assurance |
| Policy number | PI/2026/1002 |
| Sum insured (₹) | 1000000 |
| Valid from | 2026-05-01 |
| Valid to | 2027-04-30 |

**Service area** — leave empty.

**Public profile and publication permission**

| Field | Value |
|---|---|
| Display name | Dr. Rajarshi Mukherjee |
| Short description (factual) | Paediatrician in Gariahat, Kolkata, seeing newborns, children and adolescents for routine and acute care. |
| Logo | optional — **Profile logo** |
| Photographs | optional — **Profile photographs** |
| Languages spoken | Bengali, English, Hindi |
| Publish photograph | ticked |
| Approved public fields | profile_display_name, profile_description, profile_languages, locations |

**Declarations** — tick all eight.

**Identity and registration**

| Field | Value |
|---|---|
| Full name (with title) | Dr. Rajarshi Mukherjee |
| Photograph | optional |
| Medical registration number | WBMC/71235 |
| Registering authority / council | West Bengal Medical Council |
| Registration date | 2016-03-09 |
| Registration valid until | leave empty |
| Registration certificate | required — **Medical registration certificate** |
| System of medicine | allopathy |

**Qualifications and specialty**

| Qualification row | Degree | University / institution | Year |
|---|---|---|---|
| 1 | MBBS | R.G. Kar Medical College, Kolkata | 2013 |
| 2 | DCH | Institute of Child Health, Kolkata | 2016 |

- Recognized specialty: **paediatrics**
- Super-specialty / areas of interest: leave empty
- Years of experience: 9
- Languages: Bengali, English, Hindi

**Practice locations → Add row**

| Field | Value |
|---|---|
| Practice type | own clinic |
| Linked establishment | None |
| Location | 27/1A Gariahat Road / Near Golpark crossing / Golpark, Kolkata, Kolkata, West Bengal, 700019 |
| Consultation timings | Mon–Sat 09:30–12:30, slot 15 · Mon, Wed, Fri 17:00–19:30, slot 15 |
| In-clinic consultation fee (INR) | 600 |
| Follow-up fee (INR) | 400 |
| Follow-up validity (days) | 10 |
| Public appointment contact | 9000000002 |

In the UI the timing rows are added one at a time: add a row, pick the day, then enter start, end and
slot duration.

**Appointments, fees and operations**

| Field | Value |
|---|---|
| Who confirms appointments | doctor |
| Confirmation method | call |
| Reliable response contact | Rajarshi Mukherjee · 9000000002 · rajarshi.mukherjee@example.com |
| Cancellation process | Call the clinic at least 3 hours before the slot to cancel or reschedule. Emergency cancellations are not charged. |
| Deposits / cancellation charges | No deposit, no cancellation charge. |
| Consultation fee collection | doctor |
| Patient complaint contact | Rajarshi Mukherjee · 9000000002 · rajarshi.mukherjee@example.com |

**Disclosures and ethics** — suspension/restriction **No**; disciplinary proceedings **No**;
teleconsultation interest **Yes**; advertising declaration **ticked**.

**Consent and agreement** — as Doctor 1, with Attested by `CureNear onboarding staff`, Signed by
`Rajarshi Mukherjee`, Designation `Owner`, Place `Kolkata`, Date `2026-11-23`, method
**Collected in person**.

---

## Doctor 3 — Dr. Farah Khan (obstetrics and gynaecology)

**Registered office address**

| Field | Value |
|---|---|
| Address line 1 | 12B Circus Avenue |
| Address line 2 | Near Park Circus seven-point crossing |
| Landmark | Park Circus |
| City / town | Kolkata |
| District | Kolkata |
| State | West Bengal |
| PIN code | 700017 |

**Locations / branches → Add location**

| Field | Value |
|---|---|
| Location name | Khan Women's Clinic |
| Location type | clinic |
| Address line 1 | 12B Circus Avenue |
| City / town | Kolkata |
| PIN code | 700017 |
| Booking phone | 9000000003 |
| Primary location | ticked |
| Publicly listed | ticked |
| Operating hours | Tue, Thu, Sat: opens 11:00, closes 14:00; Mon: opens 18:00, closes 20:00 |

**Authorized signatory**

| Field | Value |
|---|---|
| Name | Farah Khan |
| Designation | Proprietor |
| Mobile | 9000000003 |
| Email | farah.khan@example.com |

**Designated contacts**

| Role | Name | Phone | Email |
|---|---|---|---|
| Booking / orders contact | Farah Khan | 9000000003 | farah.khan@example.com |
| Complaint / grievance officer | Farah Khan | 9000000003 | farah.khan@example.com |
| Data security / breach contact | Farah Khan | 9000000003 | farah.khan@example.com |
| Legal notice contact | Dr. Farah Khan | 9000000003 | farah.khan@example.com |

Legal notice address: line 1 `12B Circus Avenue`, city `Kolkata`, state `West Bengal`, PIN `700017`.

**Insurance (optional)** — leave empty, or add: professional indemnity · ICICI Lombard ·
PI/2026/1003 · ₹3000000 · 2026-06-01 to 2027-05-31.

**Service area** — leave empty.

**Public profile and publication permission**

| Field | Value |
|---|---|
| Display name | Dr. Farah Khan |
| Short description (factual) | Obstetrician and gynaecologist in Park Circus with 16 years of experience in antenatal care, delivery and gynaecological consultations. |
| Logo | optional — **Profile logo** |
| Photographs | optional — **Profile photographs** |
| Languages spoken | English, Bengali, Hindi, Urdu |
| Publish photograph | ticked |
| Approved public fields | profile_display_name, profile_description, profile_languages, locations |

**Declarations** — tick all eight.

**Identity and registration**

| Field | Value |
|---|---|
| Full name (with title) | Dr. Farah Khan |
| Photograph | optional |
| Medical registration number | WBMC/59874 |
| Registering authority / council | West Bengal Medical Council |
| Registration date | 2008-11-21 |
| Registration valid until | leave empty |
| Registration certificate | required — **Medical registration certificate** |
| System of medicine | allopathy |

**Qualifications and specialty**

| Qualification row | Degree | University / institution | Year |
|---|---|---|---|
| 1 | MBBS | Calcutta National Medical College | 2005 |
| 2 | MS (Obstetrics and Gynaecology) | NRS Medical College, Kolkata | 2011 |

- Recognized specialty: **obstetrics and gynaecology**
- Super-specialty / areas of interest: leave empty
- Years of experience: 16
- Languages: English, Bengali, Hindi, Urdu

**Practice locations → Add row**

| Field | Value |
|---|---|
| Practice type | visiting consultant |
| Linked establishment | None |
| Location | 12B Circus Avenue / Near Park Circus / Park Circus, Kolkata, Kolkata, West Bengal, 700017 |
| Consultation timings | Tue, Thu, Sat 11:00–14:00, slot 20 · Mon 18:00–20:00, slot 15 |
| In-clinic consultation fee (INR) | 1000 |
| Follow-up fee (INR) | 700 |
| Follow-up validity (days) | 15 |
| Public appointment contact | 9000000003 |

**Appointments, fees and operations**

| Field | Value |
|---|---|
| Who confirms appointments | authorized establishment |
| Confirmation method | call |
| Reliable response contact | Farah Khan · 9000000003 · farah.khan@example.com |
| Cancellation process | Appointments are confirmed by the clinic front desk. Cancel or reschedule at least 6 hours before the slot; no charge for cancellations made in time. |
| Deposits / cancellation charges | A ₹500 token deposit is adjusted against the consultation fee; it is forfeited on a no-show. |
| Consultation fee collection | authorized establishment |
| Patient complaint contact | Farah Khan · 9000000003 · farah.khan@example.com |

**Disclosures and ethics** — suspension/restriction **No**; disciplinary proceedings **No**;
teleconsultation interest **No**; advertising declaration **ticked**.

**Consent and agreement** — as above, Signed by `Farah Khan`, Designation `Proprietor`,
Place `Kolkata`, Date `2026-11-23`, **Collected in person**.

---

## Doctor 4 — Dr. Vivek Nair (orthopaedics)

This record answers **Yes** to the restriction question so the conditional “Details” field and the
restriction branch of the form can be tested.

**Registered office address**

| Field | Value |
|---|---|
| Address line 1 | 45 Lansdowne Road |
| Address line 2 | Lansdowne Place |
| Landmark | Bhowanipore |
| City / town | Kolkata |
| District | Kolkata |
| State | West Bengal |
| PIN code | 700029 |

**Locations / branches → Add location**

| Field | Value |
|---|---|
| Location name | Nair Orthopaedic Centre |
| Location type | clinic |
| Address line 1 | 45 Lansdowne Road |
| City / town | Kolkata |
| PIN code | 700029 |
| Booking phone | 9000000004 |
| Primary location | ticked |
| Publicly listed | ticked |
| Operating hours | Mon–Fri: opens 10:00, closes 13:00; Sat: opens 10:00, closes 12:00 |

**Authorized signatory**

| Field | Value |
|---|---|
| Name | Vivek Nair |
| Designation | Owner |
| Mobile | 9000000004 |
| Email | vivek.nair@example.com |

**Designated contacts**

| Role | Name | Phone | Email |
|---|---|---|---|
| Booking / orders contact | Vivek Nair | 9000000004 | vivek.nair@example.com |
| Complaint / grievance officer | Vivek Nair | 9000000004 | vivek.nair@example.com |
| Data security / breach contact | Vivek Nair | 9000000004 | vivek.nair@example.com |
| Legal notice contact | Dr. Vivek Nair | 9000000004 | vivek.nair@example.com |

Legal notice address: line 1 `45 Lansdowne Road`, city `Kolkata`, state `West Bengal`, PIN `700029`.

**Insurance (optional)** — professional indemnity · Bajaj Allianz · PI/2026/1004 · ₹5000000 ·
2026-07-01 to 2027-06-30.

**Service area** — leave empty.

**Public profile and publication permission**

| Field | Value |
|---|---|
| Display name | Dr. Vivek Nair |
| Short description (factual) | Orthopaedic surgeon in Bhowanipore, Kolkata, with 21 years of experience in joint replacement, trauma and sports injuries. |
| Logo | optional — **Profile logo** |
| Photographs | optional — **Profile photographs** |
| Languages spoken | English, Hindi, Bengali |
| Publish photograph | ticked |
| Approved public fields | profile_display_name, profile_description, profile_languages, locations |

**Declarations** — tick all eight.

**Identity and registration**

| Field | Value |
|---|---|
| Full name (with title) | Dr. Vivek Nair |
| Photograph | optional |
| Medical registration number | WBMC/44102 |
| Registering authority / council | West Bengal Medical Council |
| Registration date | 2002-06-14 |
| Registration valid until | leave empty |
| Registration certificate | required — **Medical registration certificate** |
| System of medicine | allopathy |

**Qualifications and specialty**

| Qualification row | Degree | University / institution | Year |
|---|---|---|---|
| 1 | MBBS | Medical College, Kolkata | 1999 |
| 2 | MS (Orthopaedics) | SSKM Hospital, Kolkata | 2004 |

- Recognized specialty: **orthopaedics**
- Super-specialty / areas of interest: leave empty
- Years of experience: 21
- Languages: English, Hindi, Bengali

**Practice locations → Add row**

| Field | Value |
|---|---|
| Practice type | own clinic |
| Linked establishment | None |
| Location | 45 Lansdowne Road / Lansdowne Place / Bhowanipore, Kolkata, Kolkata, West Bengal, 700029 |
| Consultation timings | Mon–Fri 10:00–13:00, slot 20 · Sat 10:00–12:00, slot 15 |
| In-clinic consultation fee (INR) | 1200 |
| Follow-up fee (INR) | 800 |
| Follow-up validity (days) | 21 |
| Public appointment contact | 9000000004 |

**Appointments, fees and operations**

| Field | Value |
|---|---|
| Who confirms appointments | clinic front desk |
| Confirmation method | portal dashboard |
| Reliable response contact | Vivek Nair · 9000000004 · vivek.nair@example.com |
| Cancellation process | The front desk confirms every appointment. Cancel at least 24 hours before surgery or consultation slots; late cancellations may be charged 50% of the fee. |
| Deposits / cancellation charges | ₹1000 deposit for procedure slots, adjusted against the final bill. |
| Consultation fee collection | clinic collects directly |
| Patient complaint contact | Vivek Nair · 9000000004 · vivek.nair@example.com |

**Disclosures and ethics**

| Question | Answer |
|---|---|
| Any suspension, cancellation or material restriction? | **Yes** |
| Details | Registration was suspended for 14 days in 2019 by the West Bengal Medical Council for a documentation lapse; it was restored after appeal. No patient harm was recorded. |
| Pending disciplinary proceedings? | No |
| Interested in teleconsultation later? | Yes |
| No testimonials, before-after photos or prohibited advertising | ticked |

**Consent and agreement** — as above, Signed by `Vivek Nair`, Designation `Owner`,
Place `Kolkata`, Date `2026-11-23`, **Collected in person**.

---

## Uploads: which dropdown name to choose

The document-type dropdown beside an upload sometimes preselects the first type in the list. Pick the
name explicitly:

| Wizard step → upload | Required? | Document type to choose |
|---|---|---|
| Identity and registration → Registration certificate | Yes | Medical registration certificate |
| Identity and registration → Photograph | No | any (for example Profile photographs) |
| Qualifications and specialty → row Certificate | No | Qualification certificate |
| Public profile → Logo | No | Profile logo |
| Public profile → Photographs | No | Profile photographs |
| Insurance → Policy document | No | Insurance policy |
| Consent → signed agreement copy | Only when method is “Upload signed copy” | Signed partner agreement |

The registration certificate upload is the one document the doctor cannot submit without. The rest are
optional for a doctor, unless you claim a specialty qualification (then attach the specialty
certificate).

## Expected result

- The draft is created and appears under Providers with status **DRAFT**.
- Each section saves without a validation error; the sidebar progress rises as sections complete.
- Review and submit shows no missing required fields for doctors 1–3 except possibly the restriction
  question — see the note below — and none for doctor 4.
- Submitting moves the provider to **SUBMITTED** and the form becomes read-only; an administrator can
  then approve or request changes.

### Known app behaviour found while checking this data

`assessCompleteness` treats a boolean `false` as “not filled”. So a doctor who correctly answers **No**
to “Any suspension, cancellation or material restriction?” can still see that question listed under
**Missing required items** on the Review step, and submission stays disabled. Doctor 4 uses **Yes** with
details so the record can be taken all the way through submit. This is a completeness bug, not a
problem with the data above.

I checked all four records against the real completeness function
(`packages/shared/src/provider-completeness.ts`) using a snapshot of the values in this file. Everything
else — identity, qualifications, practice, operations, disclosures, office, location, signatory,
contacts, public profile and declarations — reported complete; the only remaining item was the boolean
described above.
