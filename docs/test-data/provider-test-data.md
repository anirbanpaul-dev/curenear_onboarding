# Provider onboarding — manual test data (all provider types)

Companion to `docs/test-data/doctor-test-data.md`. That file covers the four doctor records; this one
covers the other four provider types the portal supports:

| Provider type | Records below |
|---|---|
| Clinic | Clinic 1, Clinic 2 |
| Pharmacy | Pharmacy 1, Pharmacy 2 |
| Diagnostic centre | Diagnostic 1, Diagnostic 2 |
| Care provider (home care) | Care 1, Care 2 |

Each type has one record that takes the straightforward required path and one that exercises the
conditional branches (entity documents, exemption reason, delivery, FSSAI, prenatal/radiology licences,
nursing staff). The values follow the field registry (`packages/shared/src/fields`), so they pass the
same validation the form uses: mobile numbers start 6–9 and are 10 digits, PIN codes are 6-digit Indian
PINs, dates are `YYYY-MM-DD`, times are `HH:MM`, fees are in rupees.

Nothing here is imported automatically — the portal has no provider import; type the values in.

---

## Before you start

1. **Log in** as an administrator or staff user who can create providers.
2. **Create one draft per record:** Providers → New provider. On the start screen choose the provider
   type, then fill **Legal name**, **Mobile number** and **Primary PIN code** from the table below.
   The legal name is the provider title used in lists, not the public display name.
3. **Prepare dummy upload files.** Uploads accept PDF, JPG or PNG, up to 10 MB:
   - `licence.pdf`, `certificate.pdf`, `policy.pdf`, `resolution.pdf`, `policy-doc.pdf` — any 1-page PDF
   - `logo.png`, `photo.jpg` — any small image
4. **Storage must be reachable.** Uploads go to S3-compatible storage. In local development that means
   MinIO/S3 must be running and configured (`S3_*` in `.env`); otherwise uploads fail even though the
   rest of the form saves.

### Start-screen values

| # | Provider type | Legal name | Mobile | Primary PIN |
|---|---|---|---|---|
| 1 | Clinic | Sunrise Health Services Private Limited | 9000000011 | 700020 |
| 2 | Clinic | Dr. Meera Iyer | 9000000012 | 700029 |
| 3 | Pharmacy | Wellness Forever Chemist | 9000000013 | 700020 |
| 4 | Pharmacy | CarePlus Pharmacy | 9000000015 | 700026 |
| 5 | Diagnostic centre | Metro Diagnostics | 9000000017 | 700020 |
| 6 | Diagnostic centre | Lifeline Imaging & Lab | 9000000018 | 700054 |
| 7 | Care provider | Comfort Care Home Services | 9000000021 | 700019 |
| 8 | Care provider | Nightingale Nursing Bureau | 9000000022 | 700026 |

### Wizard order

Every type starts with the same common steps, then its own sections:

- **Clinic:** Legal entity details → Registered office → Locations / branches → Authorized signatory →
  Designated contacts → Insurance → Service area → Public profile → Declarations → Establishment details
  and licences → Services and facilities → Appointments, fees and operations → Clinic declarations →
  Doctors (invite flow, separate screen) → Consent and agreement → Review and submit.
- **Pharmacy:** Legal entity details → Registered office → Locations / branches → Authorized signatory →
  Designated contacts → Insurance → Service area → Public profile → Declarations → Licences and premises →
  Registered pharmacist → Products, ordering and fulfilment → Pharmacy declarations → Consent and
  agreement → Review and submit.
- **Diagnostic centre:** Legal entity details → Registered office → Locations / branches → Authorized
  signatory → Designated contacts → Insurance → Service area → Public profile → Declarations → Licences
  and regulatory verification → Services, workflow approvals and pricing → Home collection and patient
  communication → Data and security responsibilities → Consent and agreement → Review and submit.
- **Care provider:** Legal entity details → Registered office → Locations / branches → Authorized
  signatory → Designated contacts → Insurance → Service area → Public profile → Declarations → Entity and
  licences → Service categories → Personnel, safeguarding and incident readiness → Consent and agreement
  → Review and submit.

Doctors do not see **Legal entity details** (all its fields are excluded for doctors); every other type
does, and `legal_name`, `trade_name` and `constitution_type` are required there.

### Common steps — how to fill them for any record

**Locations / branches → Add location.** Add one row per record:

| Field | How to fill |
|---|---|
| Location name | The location name given for the record |
| Location type | Given per record (clinic / pharmacy store / lab / imaging centre / home-care office) |
| Address | The street address given for the record |
| PIN code | Same PIN as the record |
| Map pin | Click the map near the address (Kolkata); any point in the city is fine |
| Branch ID | Leave empty |
| Operating hours | The hours given per record (add one row per day) |
| Public booking phone | The record's mobile |
| Publicly listed? | Ticked |
| Primary location | Ticked for the first/only row |

**Authorized signatory.** Name, designation, mobile and email are required. When
`constitution_type` is anything other than **individual**, the **Authority document** upload becomes
required — upload `resolution.pdf` and pick the document type **Signatory authority document**.
For the individual clinic (Clinic 2) leave it empty.

**Designated contacts.** Booking / orders, Complaint / grievance officer and Data security / breach
contact are required; the legal notice address and legal notice email are required. Emergency / clinical
incident escalation is optional for doctors but expected for the other types — fill it anyway. Billing is
optional; leave it empty. The director/partner given for the record fills every role.

Legal notice address: the record's street address, city `Kolkata`, state `West Bengal`, the record's PIN.
Legal notice email: the signatory's email.

**Insurance** is optional for every type. Add the policy listed for the record if you want to test the
policy list, including the **Policy document** upload and document type **Insurance policy**. Otherwise
leave the step empty — it does not block submission.

**Service area** is optional here; the PIN coverage for pharmacy delivery, diagnostic home collection and
home care is captured inside those type-specific sections instead.

**Public profile and publication permission.** Required: display name, short factual description,
**Publish photograph** ticked, and at least one approved public field. Tick
`profile_display_name`, `profile_description`, `profile_languages` and `locations`, and pick the languages
given for the record. Logo and photographs are optional uploads (**Profile logo**, **Profile photographs**).

**Declarations.** Tick all eight common declarations (Accuracy · Authority · Licences · Change notices ·
Verification · No inducements · No misleading claims · Privacy notice). Clinics and pharmacies have extra
declarations in their own section, listed per record.

**Consent and agreement.** For every record:

- Tick Publication permission, Privacy Notice, and every declaration shown (the eight common ones plus the
  type-specific ones the screen lists).
- How was it captured: **Attested in person**; Attested by: `CureNear onboarding staff`.
- Click **Record consent**.
- Where a partner agreement is shown (pharmacy, diagnostic centre, care provider), set Date signed
  `2026-11-23`, Place `Kolkata`, Signed by the record's signatory, its designation, Execution method
  **Collected in person** (no upload needed), then **Record signed agreement**.
- **Clinics have no partner agreement template yet**, so the agreement card is not shown; consent plus
  declarations are enough.

---

## Clinic 1 — Sunrise Health Services Private Limited (multi-specialty polyclinic)

Tests: a company-owned clinic, clinical establishment registration with its certificate, and the
signatory authority document.

**Legal entity details**

| Field | Value |
|---|---|
| Legal name | Sunrise Health Services Private Limited |
| Trade / display name | Sunrise Polyclinic |
| Constitution type | private limited |
| Registration number (CIN / LLPIN / partnership) | U85110WB2018PTC231104 |
| Date of incorporation / establishment | 2018-04-12 |
| Website | https://example.com/sunrise-polyclinic |

**Registered office address**

| Field | Value |
|---|---|
| Address line 1 | 45/2 Ballygunge Circular Road |
| Address line 2 | Near Ballygunge Phari |
| Landmark | Ballygunge Phari |
| City / town | Kolkata |
| District | Kolkata |
| State | West Bengal |
| PIN code | 700020 |

**Locations / branches**

| Field | Value |
|---|---|
| Location name | Sunrise Polyclinic, Ballygunge |
| Location type | clinic |
| Address | 45/2 Ballygunge Circular Road, Near Ballygunge Phari, Kolkata |
| PIN code | 700020 |
| Operating hours | Mon–Sat: opens 09:00, closes 20:00; Sunday: closed |
| Public booking phone | 9000000011 |

**Authorized signatory**

| Field | Value |
|---|---|
| Name | Sanjay Banerjee |
| Designation | Director |
| Mobile | 9000000011 |
| Email | sanjay.banerjee@example.com |
| Authority document | required — **Signatory authority document**, upload `resolution.pdf` |

**Designated contacts** — Sanjay Banerjee · 9000000011 · sanjay.banerjee@example.com for booking,
grievance, emergency and data security. Legal notice address as above, notice email
`sanjay.banerjee@example.com`.

**Insurance (optional)** — public liability · New India Assurance · PL/2026/2201 · ₹5000000 ·
2026-04-01 to 2027-03-31 · `policy.pdf`.

**Public profile**

| Field | Value |
|---|---|
| Display name | Sunrise Polyclinic |
| Short description | Multi-specialty polyclinic in Ballygunge, Kolkata, offering outpatient consultations in general medicine, paediatrics and dermatology, vaccination and dressings. |
| Languages spoken | Bengali, English, Hindi |
| Publish photograph | ticked |
| Approved public fields | profile_display_name, profile_description, profile_languages, locations |

**Declarations** — tick all eight.

**Establishment details and licences**

| Field | Value |
|---|---|
| Clinic type | multi-specialty clinic |
| Systems of medicine practised | allopathy, physiotherapy |
| Ownership | company |
| Owner / proprietor name | Sanjay Banerjee |
| Clinical establishment registration applicable? | yes |
| Clinical establishment registration number | WB/CE/2019/004471 |
| Registering authority | Directorate of Health Services, West Bengal (Clinical Establishments) |
| Registration category | Polyclinic — outpatient and day-care, no inpatient beds |
| Valid from | 2019-06-01 |
| Valid to | 2029-05-31 |
| Registration certificate | required — **Clinical establishment registration certificate**, upload `licence.pdf` |
| Biomedical waste authorisation / AERB / other licences | leave empty |
| Medical director / in-charge doctor | Dr. Sharmila Bose |

**Services and facilities**

| Field | Value |
|---|---|
| Specialties offered | general medicine, paediatrics, dermatology |
| Services / procedures offered | OPD, vaccination, dressing |
| Facilities | parking, wheelchair access, waiting area, lift, on-site sample collection |
| Number of consultation rooms | 4 |
| Observation / day-care beds | 0 |
| Home visits offered | No |
| Languages spoken at clinic | Bengali, English, Hindi |
| Insurance / cashless panels accepted | Star Health, Medi Assist, CGHS |
| Interested in teleconsultation later? | Yes |
| Provides emergency or casualty care? | No |

**Appointments, fees and operations**

| Field | Value |
|---|---|
| Who confirms appointments | clinic front desk |
| Confirmation method | call |
| Consultation fee schedule | General medicine consultation — 600 · follow-up 400 · 7 days; Paediatrics consultation — 700 · follow-up 500 · 7 days |
| Deposits and cancellation charges | No deposit. A no-show may be charged the consultation fee. |
| Cancellation and rescheduling policy | Cancel or reschedule at least 4 hours before the slot by phone; no cancellation charge. |
| Fee collection at clinic | clinic collects directly |
| Patient support number | 9000000011 |

**Clinic declarations** — tick all four (listed doctors · clinic registrations · advertising ·
no inducements).

**Doctors** (separate invite screen) — optional for this test; the clinic form can be submitted without
adding doctors.

**Consent and agreement** — as described in the common block (no agreement card for clinics).

---

## Clinic 2 — Dr. Meera Iyer (solo clinic, exempt from clinical establishment registration)

Tests: an individual (non-entity) clinic — no registration number, no authority document — plus the
**exempt** branch of the clinical establishment question.

**Legal entity details**

| Field | Value |
|---|---|
| Legal name | Dr. Meera Iyer |
| Trade / display name | Iyer Family Clinic |
| Constitution type | individual |
| Registration number | leave empty (individual) |
| Date of incorporation / establishment | 2015-01-05 |
| Website | leave empty |

**Registered office address**

| Field | Value |
|---|---|
| Address line 1 | 12A Dover Lane |
| Address line 2 | Near Gariahat crossing |
| Landmark | Gariahat |
| City / town | Kolkata |
| District | Kolkata |
| State | West Bengal |
| PIN code | 700029 |

**Locations / branches**

| Field | Value |
|---|---|
| Location name | Iyer Family Clinic |
| Location type | clinic |
| Address | 12A Dover Lane, Near Gariahat crossing, Kolkata |
| PIN code | 700029 |
| Operating hours | Mon–Sat: opens 10:00, closes 13:00; Mon–Sat: opens 17:00, closes 20:00 |
| Public booking phone | 9000000012 |

**Authorized signatory** — Meera Iyer · Proprietor · 9000000012 · meera.iyer@example.com.
Authority document: leave empty (individual clinic).

**Designated contacts** — Meera Iyer · 9000000012 · meera.iyer@example.com for booking, grievance,
emergency and data security. Legal notice address as above, notice email `meera.iyer@example.com`.

**Insurance (optional)** — professional indemnity · ICICI Lombard · PI/2026/2002 · ₹1000000 ·
2026-05-01 to 2027-04-30.

**Public profile**

| Field | Value |
|---|---|
| Display name | Dr. Meera Iyer |
| Short description | Family physician in Dover Lane, south Kolkata, with 11 years of experience in adult primary care and preventive health checks. |
| Languages spoken | Bengali, English, Tamil |
| Publish photograph | ticked |
| Approved public fields | profile_display_name, profile_description, profile_languages, locations |

**Declarations** — tick all eight.

**Establishment details and licences**

| Field | Value |
|---|---|
| Clinic type | single-doctor clinic |
| Systems of medicine practised | allopathy |
| Ownership | doctor-owned |
| Owner / proprietor name | Dr. Meera Iyer |
| Clinical establishment registration applicable? | exempt |
| Reason for exemption | Solo outpatient general-practice clinic: no procedures, no beds, no biomedical waste and no radiation equipment. |
| Registration number / authority / category / dates / certificate | leave empty (exempt branch) |
| Medical director / in-charge doctor | Dr. Meera Iyer |

**Services and facilities**

| Field | Value |
|---|---|
| Specialties offered | general medicine |
| Services / procedures offered | OPD |
| Facilities | waiting area |
| Number of consultation rooms | 1 |
| Observation / day-care beds | 0 |
| Home visits offered | Yes |
| Languages spoken at clinic | Bengali, English, Tamil |
| Insurance / cashless panels accepted | none — cash only |
| Interested in teleconsultation later? | Yes |
| Provides emergency or casualty care? | No |

**Appointments, fees and operations**

| Field | Value |
|---|---|
| Who confirms appointments | individual doctor |
| Confirmation method | WhatsApp |
| Consultation fee schedule | General medicine consultation — 500 · follow-up 300 · 10 days |
| Deposits and cancellation charges | No deposit, no cancellation charge. |
| Cancellation and rescheduling policy | Message the clinic on WhatsApp at least 2 hours before the slot to cancel or reschedule. |
| Fee collection at clinic | doctor collects directly |
| Patient support number | 9000000012 |

**Clinic declarations** — tick all four.

**Consent and agreement** — as described in the common block.

---

## Pharmacy 1 — Wellness Forever Chemist (partnership, delivery offered)

Tests: a partnership pharmacy, a drug licence with its document, a pharmacist certificate, and the
delivery branch (delivery PIN codes, hours, courier details, charges).

**Legal entity details**

| Field | Value |
|---|---|
| Legal name | Wellness Forever Chemist |
| Trade / display name | Wellness Forever Chemist |
| Constitution type | partnership |
| Registration number | WB/PART/2017/8842 |
| Date of incorporation / establishment | 2017-06-20 |
| Website | leave empty |

**Registered office address**

| Field | Value |
|---|---|
| Address line 1 | 8 Sarat Bose Road |
| Address line 2 | Near Deshapriya Park |
| Landmark | Deshapriya Park |
| City / town | Kolkata |
| District | Kolkata |
| State | West Bengal |
| PIN code | 700020 |

**Locations / branches** — pharmacy: one location per licensed premises.

| Field | Value |
|---|---|
| Location name | Wellness Forever Chemist — Sarat Bose Road |
| Location type | pharmacy store |
| Address | 8 Sarat Bose Road, Near Deshapriya Park, Kolkata |
| PIN code | 700020 |
| Operating hours | Mon–Sun: opens 08:00, closes 22:00 |
| Public booking phone | 9000000013 |

**Authorized signatory** — Rakesh Agarwal · Partner · 9000000013 · rakesh.agarwal@example.com.
Authority document: required — **Signatory authority document**, upload `resolution.pdf`.

**Designated contacts** — Rakesh Agarwal · 9000000013 · rakesh.agarwal@example.com for booking, grievance,
emergency and data security. Legal notice address as above, notice email `rakesh.agarwal@example.com`.

**Insurance (optional)** — product liability · Bajaj Allianz · PL/2026/3301 · ₹2000000 ·
2026-06-01 to 2027-05-31.

**Public profile**

| Field | Value |
|---|---|
| Display name | Wellness Forever Chemist |
| Short description | Retail pharmacy in Sarat Bose Road, Kolkata, stocking prescription and over-the-counter medicines with same-day local delivery. |
| Languages spoken | Bengali, English, Hindi |
| Publish photograph | ticked |
| Approved public fields | profile_display_name, profile_description, profile_languages, locations |

**Declarations** — tick all eight.

**Licences and premises**

The **Licensed premises address** is not typed again here: this step shows the primary location you
already saved (8 Sarat Bose Road, 700020) as a summary. Check that it matches the licence.

| Field | Value |
|---|---|
| Drug licence → Licence number | WB-02-2017-4411 |
| Drug licence → Form type(s) as printed | Form 20 / Form 21 |
| Drug licence → Licensing authority | Directorate of Drug Control, West Bengal |
| Drug licence → Scope | Retail sale of prescription and OTC medicines; Schedule H and H1 permitted |
| Drug licence → Issue date | 2017-07-01 |
| Drug licence → Valid to | 2028-06-30 |
| Drug licence → Document | required — **Drug licence**, upload `licence.pdf` |
| Licence retention / validity evidence | optional — leave empty |
| Authorized person named on licence | Rakesh Agarwal |
| Schedule permissions | Schedule H, Schedule H1 |
| Cold-chain products handled? | Yes |
| FSSAI (if food/nutrition products sold) | leave empty — the product categories below exclude nutrition and food |

**Registered pharmacist**

| Field | Value |
|---|---|
| Name | Subrata Das |
| Qualification | B.Pharm |
| Registration number | WBPC/2015/33821 |
| State Pharmacy Council | West Bengal Pharmacy Council |
| Valid to | 2029-03-31 |
| Certificate | required — **Pharmacist registration certificate**, upload `certificate.pdf` |
| Mobile | 9000000014 |
| Pharmacist works full time at this premises | Yes |

**Products, ordering and fulfilment**

| Field | Value |
|---|---|
| Permitted product categories | prescription medicines, OTC medicines, wellness and supplements |
| Restricted categories handled | Schedule H, Schedule H1 |
| Prescription review and dispensing process | A registered pharmacist checks every Schedule H/H1 prescription before dispensing, records the prescription reference, and counsels the patient on dosage. |
| Stock / availability update method | daily upload |
| Delivery offered | Yes |
| Delivery PIN codes | 700020, 700019, 700026 (paste them into the delivery PIN box on this step) |
| Delivery hours | Monday–Sunday: opens 09:00, closes 21:00 |
| Service standards (delivery time, packaging) | Delivery within 90 minutes inside the listed PINs; medicines sealed in tamper-evident packaging with the bill. |
| Delivery method | own staff |
| Courier details | Courier name `Own delivery staff` · Insurance `Two-wheeler fleet insured with ICICI Lombard` · Data access terms `No access to patient data beyond the delivery address` |
| Delivery charges | ₹40 within 5 km; free above ₹999 order value. |
| Price control (DPCO) compliance declaration | Yes |
| Returns, refunds, cancellation policy | Unopened, non-refrigerated medicines may be returned within 7 days with the bill. Refrigerated and Schedule H/H1 items are not returnable once dispensed. |
| Pharmacovigilance / adverse event contact | Subrata Das · 9000000014 · subrata.das@example.com |

**Pharmacy declarations** — tick Medicine quality, Lawful sourcing, Category blocking and
“No general online-sale authorisation is implied”. Interested in receiving online orders: **Yes**
(interest only; online ordering stays disabled).

**Consent and agreement** — as described in the common block, with the **Pharmacy Partner Agreement**
signed by `Rakesh Agarwal`, designation `Partner`, place `Kolkata`, date `2026-11-23`, method
**Collected in person**.

---

## Pharmacy 2 — CarePlus Pharmacy (private limited, no delivery, FSSAI)

Tests: a company pharmacy, the **FSSAI** branch (nutrition and food is a permitted category) and a
pharmacy that does **not** deliver.

**Legal entity details**

| Field | Value |
|---|---|
| Legal name | CarePlus Pharmacy |
| Trade / display name | CarePlus Pharmacy |
| Constitution type | private limited |
| Registration number | U24230WB2015PTC208877 |
| Date of incorporation / establishment | 2015-09-03 |
| Website | leave empty |

**Registered office address**

| Field | Value |
|---|---|
| Address line 1 | 27 SP Mukherjee Road |
| Address line 2 | Near Tollygunge tram depot |
| Landmark | Tollygunge tram depot |
| City / town | Kolkata |
| District | Kolkata |
| State | West Bengal |
| PIN code | 700026 |

**Locations / branches**

| Field | Value |
|---|---|
| Location name | CarePlus Pharmacy — Tollygunge |
| Location type | pharmacy store |
| Address | 27 SP Mukherjee Road, Near Tollygunge tram depot, Kolkata |
| PIN code | 700026 |
| Operating hours | Mon–Sat: opens 09:00, closes 21:00; Sunday: opens 10:00, closes 14:00 |
| Public booking phone | 9000000015 |

**Authorized signatory** — Nabanita Roy · Director · 9000000015 · nabanita.roy@example.com.
Authority document: required — **Signatory authority document**, upload `resolution.pdf`.

**Designated contacts** — Nabanita Roy · 9000000015 · nabanita.roy@example.com for booking, grievance,
emergency and data security. Legal notice address as above, notice email `nabanita.roy@example.com`.

**Insurance (optional)** — leave empty.

**Public profile**

| Field | Value |
|---|---|
| Display name | CarePlus Pharmacy |
| Short description | Neighbourhood pharmacy in Tollygunge, Kolkata, supplying prescription medicines, over-the-counter products and nutrition supplements. |
| Languages spoken | Bengali, Hindi, English |
| Publish photograph | ticked |
| Approved public fields | profile_display_name, profile_description, profile_languages, locations |

**Declarations** — tick all eight.

**Licences and premises**

| Field | Value |
|---|---|
| Licensed premises address | shown as the primary location (27 SP Mukherjee Road, 700026) — check it matches the licence |
| Drug licence → Licence number | WB-02-2015-9920 |
| Drug licence → Form type(s) as printed | Form 20 / Form 21 |
| Drug licence → Licensing authority | Directorate of Drug Control, West Bengal |
| Drug licence → Scope | Retail sale of medicines, wellness and nutrition products |
| Drug licence → Issue date | 2015-10-01 |
| Drug licence → Document | required — **Drug licence**, upload `licence.pdf` |
| Authorized person named on licence | Nabanita Roy |
| Schedule permissions | Schedule H |
| Cold-chain products handled? | Yes |
| FSSAI (shown because nutrition and food is ticked below) | 12819050000123 — document **FSSAI licence**, upload `certificate.pdf` |

**Registered pharmacist**

| Field | Value |
|---|---|
| Name | Anup Halder |
| Qualification | D.Pharm |
| Registration number | WBPC/2019/41208 |
| State Pharmacy Council | West Bengal Pharmacy Council |
| Valid to | 2028-12-31 |
| Certificate | required — **Pharmacist registration certificate**, upload `certificate.pdf` |
| Mobile | 9000000016 |
| Pharmacist works full time at this premises | Yes |

**Products, ordering and fulfilment**

| Field | Value |
|---|---|
| Permitted product categories | prescription medicines, OTC medicines, nutrition and food |
| Restricted categories handled | none |
| Prescription review and dispensing process | Prescriptions are checked and dispensed by the registered pharmacist on duty; a register of Schedule H sales is maintained. |
| Stock / availability update method | manual |
| Delivery offered | No — the delivery fields disappear; no PINs, hours, courier or charges are needed |
| Price control (DPCO) compliance declaration | Yes |
| Returns, refunds, cancellation policy | Unopened items may be exchanged within 3 days with the bill. Medicines, infant food and supplements are not returnable once sold. |
| Pharmacovigilance / adverse event contact | leave empty (optional) |

**Pharmacy declarations** — tick Medicine quality, Lawful sourcing, Category blocking and
“No general online-sale authorisation is implied”. Interested in receiving online orders: **No**.

**Consent and agreement** — as described in the common block, with the **Pharmacy Partner Agreement**
signed by `Nabanita Roy`, designation `Director`, place `Kolkata`, date `2026-11-23`.

---

## Diagnostic 1 — Metro Diagnostics (pathology, NABL accredited, home collection)

Tests: a company-owned pathology lab, NABL accreditation with details, the biomedical-waste document and
the home-collection branch. It offers no radiology and no prenatal testing, so AERB and PC-PNDT stay
hidden.

**Legal entity details**

| Field | Value |
|---|---|
| Legal name | Metro Diagnostics |
| Trade / display name | Metro Diagnostics |
| Constitution type | private limited |
| Registration number | U85195WB2016PTC214502 |
| Date of incorporation / establishment | 2016-02-18 |
| Website | https://example.com/metro-diagnostics |

**Registered office address**

| Field | Value |
|---|---|
| Address line 1 | 5 Elgin Road |
| Address line 2 | Near Lala Lajpat Rai Sarani crossing |
| Landmark | Elgin |
| City / town | Kolkata |
| District | Kolkata |
| State | West Bengal |
| PIN code | 700020 |

**Locations / branches**

| Field | Value |
|---|---|
| Location name | Metro Diagnostics — Elgin |
| Location type | lab |
| Address | 5 Elgin Road, Near Lala Lajpat Rai Sarani crossing, Kolkata |
| PIN code | 700020 |
| Operating hours | Mon–Sat: opens 07:00, closes 20:00; Sunday: opens 08:00, closes 12:00 |
| Public booking phone | 9000000017 |

**Authorized signatory** — Dr. Amitava Ghosh · Director · 9000000017 · amitava.ghosh@example.com.
Authority document: required — **Signatory authority document**, upload `resolution.pdf`.

**Designated contacts** — Dr. Amitava Ghosh · 9000000017 · amitava.ghosh@example.com for booking,
grievance, emergency and data security. Legal notice address as above, notice email
`amitava.ghosh@example.com`.

**Insurance (optional)** — professional indemnity · New India Assurance · PI/2026/4401 · ₹3000000 ·
2026-04-01 to 2027-03-31.

**Public profile**

| Field | Value |
|---|---|
| Display name | Metro Diagnostics |
| Short description | Pathology laboratory in Elgin, central Kolkata, offering haematology, biochemistry and serology tests with home sample collection. |
| Languages spoken | Bengali, English, Hindi |
| Publish photograph | ticked |
| Approved public fields | profile_display_name, profile_description, profile_languages, locations |

**Declarations** — tick all eight. Diagnostic centres have no extra type-specific declarations.

**Licences and regulatory verification**

| Field | Value |
|---|---|
| Establishment licence → Licence number | WB/CE/2016/002218 |
| Establishment licence → Authority | Directorate of Health Services, West Bengal (Clinical Establishments) |
| Establishment licence → Status | active |
| Establishment licence → Valid to | 2029-01-31 |
| Establishment licence → Document | required — **Clinical establishment registration certificate**, upload `licence.pdf` |
| NABL accredited? | Yes |
| NABL certificate → Certificate number | NABL/MC/2019/1134 |
| NABL certificate → Valid to | 2028-08-31 |
| NABL certificate → Scope | Haematology, biochemistry, serology and clinical pathology |
| NABL certificate → Document | optional — **NABL accreditation certificate** |
| PC-PNDT registration | leave empty (prenatal diagnostics is not offered) |
| AERB permissions | leave empty (no radiology) |
| Biomedical waste authorisation / arrangement | WB/BMW/2016/8821 — authorisation from the West Bengal Pollution Control Board, collected through a common facility |
| Biomedical waste document | required — **Biomedical waste authorisation**, upload `licence.pdf` |
| Medical / lab director | Dr. Amitava Ghosh · MD (Pathology) · WBMC/38210 · West Bengal Medical Council · document optional |
| Qualified report signatories | 1: Dr. Amitava Ghosh · MD (Pathology) · WBMC/38210 · Haematology, biochemistry; 2: Dr. Rupa Sen · MD (Biochemistry) · WBMC/45117 · Serology, clinical pathology |
| Other licences | leave empty |

**Services, workflow approvals and pricing**

| Field | Value |
|---|---|
| Services offered | pathology, health packages |
| Home collection requested | Yes |
| Higher-risk workflows requested | leave empty (none requested) |
| Report delivery channel | email |
| Price-list version | 2026.11 |
| Price effective from | 2026-11-01 |

Test catalogue — add one row per test:

| Test | Code | Category | Price (₹) | Sample | Preparation | Turnaround | Prescription? | Performed at |
|---|---|---|---|---|---|---|---|---|
| Complete blood count | CBC | pathology | 350 | blood | No preparation needed | Same day, 6 hours | No | on site |
| HbA1c | HBA1C | pathology | 550 | blood | 8-hour fast preferred | Same day, 8 hours | No | on site |
| Lipid profile | LIPID | pathology | 700 | blood | 10–12 hour fast | Same day, 8 hours | No | on site |
| Basic health check package | — | — | 1800 | — | 10–12 hour fast | Same day, 12 hours | No | on site |

The last row is a **package**, not a test: under Packages use name `Basic health check`, included tests
`CBC, HbA1c, lipid profile, creatinine`, price `1800`, validity `6 months`.

**Home collection and patient communication**

| Field | Value |
|---|---|
| Home collection PIN codes | 700020, 700019, 700026, 700029 (paste them into the collection PIN box) |
| Home collection hours | Monday–Saturday: opens 06:30, closes 11:00 |
| Home collection charges (INR) | 150 |
| Sample collectors trained and background-verified | Yes |
| Booking confirmation method | WhatsApp |
| Patient support number | 9000000017 |
| Cancellation / refund policy | Cancel free of charge up to 2 hours before the collection slot. A collector who reaches the address after that is paid ₹100. |
| Service-level expectations | Reports by email within the turnaround shown for each test; critical values are phoned to the patient the same day. |

**Data and security responsibilities**

| Field | Value |
|---|---|
| Data categories sent to CureNear | booking data, patient contact, report metadata |
| Purpose and legal basis / notice | Booking, appointment reminders and report-delivery notices, on the basis of the patient's consent and the Privacy Notice. |
| Data recipients | CureNear platform staff, the lab's own collection staff and the email provider used for report delivery. |
| CureNear access to clinical reports | no |
| Subprocessors | optional — leave empty |
| Retention and deletion schedule | Reports retained for 3 years as required for clinical records, then deleted. |
| Patient complaint and rights contact | Dr. Amitava Ghosh · 9000000017 · amitava.ghosh@example.com |
| Separate data processing addendum required? | No |

**Consent and agreement** — as described in the common block, with the **Diagnostic Centre Partner
Agreement** signed by `Dr. Amitava Ghosh`, designation `Director`, place `Kolkata`, date `2026-11-23`.

---

## Diagnostic 2 — Lifeline Imaging & Lab (radiology and prenatal services)

Tests: the radiation and prenatal branches — **AERB permissions** when radiology is offered and
**PC-PNDT registration** when prenatal diagnostics are offered.

**Legal entity details**

| Field | Value |
|---|---|
| Legal name | Lifeline Imaging & Lab |
| Trade / display name | Lifeline Imaging & Lab |
| Constitution type | private limited |
| Registration number | U85195WB2017PTC221903 |
| Date of incorporation / establishment | 2017-08-09 |
| Website | leave empty |

**Registered office address**

| Field | Value |
|---|---|
| Address line 1 | 21 CIT Road |
| Address line 2 | Near Phoolbagan crossing |
| Landmark | Phoolbagan |
| City / town | Kolkata |
| District | Kolkata |
| State | West Bengal |
| PIN code | 700054 |

**Locations / branches**

| Field | Value |
|---|---|
| Location name | Lifeline Imaging — Phoolbagan |
| Location type | imaging centre |
| Address | 21 CIT Road, Near Phoolbagan crossing, Kolkata |
| PIN code | 700054 |
| Operating hours | Mon–Sat: opens 08:00, closes 20:00; Sunday: closed |
| Public booking phone | 9000000018 |

**Authorized signatory** — Dr. Sohini Dutta · Director · 9000000018 · sohini.dutta@example.com.
Authority document: required — **Signatory authority document**, upload `resolution.pdf`.

**Designated contacts** — Dr. Sohini Dutta · 9000000018 · sohini.dutta@example.com for booking, grievance,
emergency and data security. Legal notice address as above, notice email `sohini.dutta@example.com`.

**Insurance (optional)** — public liability · ICICI Lombard · PL/2026/4502 · ₹5000000 ·
2026-05-01 to 2027-04-30.

**Public profile**

| Field | Value |
|---|---|
| Display name | Lifeline Imaging & Lab |
| Short description | Imaging centre and laboratory in Phoolbagan, Kolkata, offering CT, ultrasound, X-ray and prenatal ultrasound alongside routine pathology. |
| Languages spoken | Bengali, English, Hindi |
| Publish photograph | ticked |
| Approved public fields | profile_display_name, profile_description, profile_languages, locations |

**Declarations** — tick all eight.

**Licences and regulatory verification**

| Field | Value |
|---|---|
| Establishment licence → Licence number | WB/CE/2017/003905 |
| Establishment licence → Authority | Directorate of Health Services, West Bengal (Clinical Establishments) |
| Establishment licence → Status | active |
| Establishment licence → Valid to | 2028-12-31 |
| Establishment licence → Document | required — **Clinical establishment registration certificate**, upload `licence.pdf` |
| NABL accredited? | Yes — a required question; answer Yes (see the note about No below) |
| NABL certificate → Certificate number | NABL/MC/2021/2298 |
| NABL certificate → Valid to | 2027-10-31 |
| NABL certificate → Scope | Radiology, ultrasound and clinical pathology |
| NABL certificate → Document | optional — **NABL accreditation certificate** |
| PC-PNDT registration | WB/PNDT/2020/0663 |
| PC-PNDT document | required — **PC-PNDT registration**, upload `licence.pdf` |
| AERB permissions → Equipment | Siemens Somatom CT (128 slice) and a digital X-ray unit |
| AERB permissions → Permission number | AERB/WB/CT/2021/4471 |
| AERB permissions → Valid to | 2027-12-31 |
| AERB permissions → Document | optional — **AERB permission** |
| Biomedical waste authorisation / arrangement | WB/BMW/2017/9933 — authorisation from the West Bengal Pollution Control Board |
| Biomedical waste document | required — **Biomedical waste authorisation**, upload `licence.pdf` |
| Medical / lab director | Dr. Sohini Dutta · MD (Radiodiagnosis) · WBMC/40288 · West Bengal Medical Council |
| Qualified report signatories | 1: Dr. Sohini Dutta · MD (Radiodiagnosis) · WBMC/40288 · CT, ultrasound; 2: Dr. Arindam Paul · MD (Pathology) · WBMC/46712 · Pathology |
| Other licences | leave empty |

**Services, workflow approvals and pricing**

| Field | Value |
|---|---|
| Services offered | radiology, ultrasound, prenatal diagnostics, pathology |
| Home collection requested | Yes |
| Higher-risk workflows requested | radiology, ultrasound, prenatal diagnostics (requests only — an administrator approves them separately) |
| Report delivery channel | in-person |
| Price-list version | 2026.11 |
| Price effective from | 2026-11-01 |

Test catalogue — add one row per test:

| Test | Code | Category | Price (₹) | Sample | Preparation | Turnaround | Prescription? | Performed at |
|---|---|---|---|---|---|---|---|---|
| CT brain plain | CTB | radiology | 3200 | imaging | Remove metal items; no fasting | Same day, 4 hours | Yes | on site |
| X-ray chest PA | XRC | radiology | 400 | imaging | No preparation needed | Same day, 2 hours | Yes | on site |
| Ultrasound whole abdomen | USGABD | ultrasound | 1200 | imaging | 6-hour fast; full bladder | Same day, 3 hours | Yes | on site |
| Obstetric ultrasound (second trimester) | USGOB2 | prenatal | 1800 | imaging | Full bladder; carry the previous report | Same day, 4 hours | Yes | on site |
| Complete blood count | CBC | pathology | 350 | blood | No preparation needed | Same day, 6 hours | No | on site |

**Home collection and patient communication**

| Field | Value |
|---|---|
| Home collection PIN codes | 700054, 700009, 700012, 700017 (paste them into the collection PIN box) |
| Home collection hours | Monday–Saturday: opens 07:00, closes 10:00 |
| Home collection charges (INR) | 200 |
| Sample collectors trained and background-verified | Yes |
| Booking confirmation method | call |
| Patient support number | 9000000018 |
| Cancellation / refund policy | Cancel free of charge up to 4 hours before the slot. Scans cancelled later are charged 25% of the test price. |
| Service-level expectations | Imaging reports within the turnaround shown; prenatal scans are reported only by a qualified radiologist. |

**Data and security responsibilities**

| Field | Value |
|---|---|
| Data categories sent to CureNear | booking data, patient contact, report metadata |
| Purpose and legal basis / notice | Booking and report-collection notices, on the basis of the patient's consent and the Privacy Notice. |
| Data recipients | CureNear platform staff and the centre's own front desk. |
| CureNear access to clinical reports | no |
| Retention and deletion schedule | Imaging and pathology records retained for 3 years, then deleted. |
| Patient complaint and rights contact | Dr. Sohini Dutta · 9000000018 · sohini.dutta@example.com |
| Separate data processing addendum required? | No |

**Consent and agreement** — as described in the common block, with the **Diagnostic Centre Partner
Agreement** signed by `Dr. Sohini Dutta`, designation `Director`, place `Kolkata`, date `2026-11-23`.

---

## Care 1 — Comfort Care Home Services (non-clinical attendants)

Tests: a company home-care provider, its registration licence and the three policy documents, a
non-clinical service category, and a subcontractor / staffing-agency arrangement.

**Legal entity details**

| Field | Value |
|---|---|
| Legal name | Comfort Care Home Services |
| Trade / display name | Comfort Care |
| Constitution type | private limited |
| Registration number | U93090WB2019PTC229901 |
| Date of incorporation / establishment | 2019-03-11 |
| Website | https://example.com/comfort-care |

**Registered office address**

| Field | Value |
|---|---|
| Address line 1 | 27/1 Gariahat Road |
| Address line 2 | Near Golpark crossing |
| Landmark | Golpark |
| City / town | Kolkata |
| District | Kolkata |
| State | West Bengal |
| PIN code | 700019 |

**Locations / branches**

| Field | Value |
|---|---|
| Location name | Comfort Care — Gariahat office |
| Location type | home-care office |
| Address | 27/1 Gariahat Road, Near Golpark crossing, Kolkata |
| PIN code | 700019 |
| Operating hours | Mon–Sat: opens 09:00, closes 18:00 |
| Public booking phone | 9000000021 |

**Authorized signatory** — Priya Saha · Director · 9000000021 · priya.saha@example.com.
Authority document: required — **Signatory authority document**, upload `resolution.pdf`.

**Designated contacts** — Priya Saha · 9000000021 · priya.saha@example.com for booking, grievance,
emergency and data security. Legal notice address as above, notice email `priya.saha@example.com`.

**Insurance (optional)** — public liability · Bajaj Allianz · PL/2026/5501 · ₹2000000 ·
2026-06-01 to 2027-05-31.

**Public profile**

| Field | Value |
|---|---|
| Display name | Comfort Care |
| Short description | Home-care agency in Gariahat, Kolkata, providing trained non-clinical attendants and elder companionship at home. |
| Languages spoken | Bengali, English, Hindi |
| Publish photograph | ticked |
| Approved public fields | profile_display_name, profile_description, profile_languages, locations |

**Declarations** — tick all eight. Care providers have no extra type-specific declarations.

**Entity and licences**

| Field | Value |
|---|---|
| Registration / licence → Licence name | Clinical establishment registration (home-care agency) |
| Registration / licence → Number | WB/CE/2019/003312 |
| Registration / licence → Authority | Directorate of Health Services, West Bengal (Clinical Establishments) |
| Registration / licence → Valid to | 2029-03-31 |
| Registration / licence → Document | required — **Clinical establishment registration certificate**, upload `licence.pdf` |
| Biomedical waste authorisation | leave empty (non-clinical services only) |
| Labour / employment compliance declaration | Yes |

**Service categories**

| Field | Value |
|---|---|
| Service category | non-clinical attendant |
| Specific services offered | personal care, elder companionship |
| Authorized professional scope | Non-clinical personal care, mobility help, feeding assistance and companionship. No medicines, injections, wound care or clinical monitoring. |
| Qualified staff available (count) | 12 |
| Price (INR) | 180 |
| Pricing unit | per hour |
| Minimum booking duration | 2 hours |
| Equipment provided / operated | wheelchair |
| Service limitations | No nursing procedures, medication administration, catheter care or physiotherapy. Night care is subject to staff availability. |
| Supervision arrangements | A field supervisor visits the home in the first 48 hours and then weekly; attendants report to the office every shift. |
| Cancellation rules | Cancel free of charge up to 12 hours before the shift. Later cancellations are charged for 2 hours. |
| Replacement process | If an attendant is absent, a replacement is sent within 4 hours; the client may refuse and pay only for hours served. |
| Operating hours | Monday–Sunday: opens 07:00, closes 21:00 |
| Covered PIN codes | 700019, 700020, 700029 (paste them into the covered-PIN box) |

**Personnel, safeguarding and incident readiness**

| Field | Value |
|---|---|
| Staff are employed / contracted / via agency | employed |
| Uses subcontractors or staffing agencies? | Yes — a required question; answer Yes (see the note about No below) |
| Subcontractor / agency details | Name `Nightwatch Staffing Agency` · Registration `WB/EST/2018/5541` · Services covered `Non-clinical attendants for night shifts` |
| Background check policy | required — **Background check policy**, upload `policy-doc.pdf` |
| Safeguarding policy | required — **Safeguarding policy**, upload `policy-doc.pdf` |
| Training and competency records maintained | Yes |
| Incident and emergency escalation protocol | required — **Incident and emergency escalation protocol**, upload `policy-doc.pdf` |

**Consent and agreement** — as described in the common block, with the **Home-Care Provider Partner
Agreement** signed by `Priya Saha`, designation `Director`, place `Kolkata`, date `2026-11-23`.

---

## Care 2 — Nightingale Nursing Bureau (registered nursing)

Tests: a partnership home-care provider and the **registered nursing** category, which adds the staff
qualification mix, professional registrations and clinical supervisor.

**Legal entity details**

| Field | Value |
|---|---|
| Legal name | Nightingale Nursing Bureau |
| Trade / display name | Nightingale Nursing Bureau |
| Constitution type | partnership |
| Registration number | WB/PART/2014/6602 |
| Date of incorporation / establishment | 2014-07-07 |
| Website | leave empty |

**Registered office address**

| Field | Value |
|---|---|
| Address line 1 | 14A Tollygunge Circular Road |
| Address line 2 | Near Charu Market |
| Landmark | Charu Market |
| City / town | Kolkata |
| District | Kolkata |
| State | West Bengal |
| PIN code | 700026 |

**Locations / branches**

| Field | Value |
|---|---|
| Location name | Nightingale Nursing Bureau — Tollygunge |
| Location type | home-care office |
| Address | 14A Tollygunge Circular Road, Near Charu Market, Kolkata |
| PIN code | 700026 |
| Operating hours | Mon–Sun: opens 08:00, closes 20:00 |
| Public booking phone | 9000000022 |

**Authorized signatory** — Rina Chatterjee · Partner · 9000000022 · rina.chatterjee@example.com.
Authority document: required — **Signatory authority document**, upload `resolution.pdf`.

**Designated contacts** — Rina Chatterjee · 9000000022 · rina.chatterjee@example.com for booking,
grievance, emergency and data security. Legal notice address as above, notice email
`rina.chatterjee@example.com`.

**Insurance (optional)** — professional indemnity · National Insurance Co. · PI/2026/5602 · ₹2500000 ·
2026-07-01 to 2027-06-30.

**Public profile**

| Field | Value |
|---|---|
| Display name | Nightingale Nursing Bureau |
| Short description | Home nursing agency in Tollygunge, Kolkata, providing registered nurses for post-discharge care, injections and bedside monitoring. |
| Languages spoken | Bengali, English, Hindi |
| Publish photograph | ticked |
| Approved public fields | profile_display_name, profile_description, profile_languages, locations |

**Declarations** — tick all eight.

**Entity and licences**

| Field | Value |
|---|---|
| Registration / licence → Licence name | Clinical establishment registration (home nursing agency) |
| Registration / licence → Number | WB/CE/2014/001187 |
| Registration / licence → Authority | Directorate of Health Services, West Bengal (Clinical Establishments) |
| Registration / licence → Valid to | 2028-11-30 |
| Registration / licence → Document | required — **Clinical establishment registration certificate**, upload `licence.pdf` |
| Biomedical waste authorisation | WB/BMW/2014/4418 — through the empanelled common biomedical waste facility |
| Biomedical waste document | optional — **Biomedical waste authorisation** |
| Labour / employment compliance declaration | Yes |

**Service categories**

| Field | Value |
|---|---|
| Service category | registered nursing |
| Specific services offered | nursing procedures, post-discharge monitoring |
| Authorized professional scope | Registered nurses provide injections, IV fluids, catheter and wound care, vitals monitoring and post-discharge follow-up under the treating doctor's instructions. |
| Qualified staff available (count) | 8 |
| Staff qualification mix | GNM — 5; B.Sc Nursing — 3 |
| Professional registrations of clinical staff | 1: Rina Chatterjee · Senior staff nurse · WBNC/2013/21884 · West Bengal Nursing Council; 2: Mousumi Ghosh · Staff nurse · WBNC/2018/30117 · West Bengal Nursing Council |
| Clinical supervisor | Dr. Anirban Mitra · MBBS, MD (General Medicine) · WBMC/36455 |
| Price (INR) | 350 |
| Pricing unit | per hour |
| Minimum booking duration | 4 hours |
| Service limitations | No ICU-level or ventilator care, no blood transfusion and no procedures beyond the nurse's scope without a doctor's written order. |
| Supervision arrangements | A nursing supervisor coordinates every case; the treating doctor's instructions are recorded in the care plan and reviewed weekly. |
| Cancellation rules | Cancel free of charge up to 24 hours before the shift. Later cancellations are charged for 4 hours. |
| Replacement process | A registered replacement nurse is arranged within 6 hours; the client pays only for hours actually served. |
| Operating hours | Monday–Sunday: opens 08:00, closes 20:00; night shifts on request |
| Covered PIN codes | 700026, 700019, 700020, 700029 |

**Personnel, safeguarding and incident readiness**

| Field | Value |
|---|---|
| Staff are employed / contracted / via agency | mixed |
| Uses subcontractors or staffing agencies? | Yes |
| Subcontractor / agency details | Name `CareBridge Staffing` · Registration `WB/EST/2020/7712` · Services covered `Registered nurses for night shifts` |
| Background check policy | required — **Background check policy**, upload `policy-doc.pdf` |
| Safeguarding policy | required — **Safeguarding policy**, upload `policy-doc.pdf` |
| Training and competency records maintained | Yes |
| Incident and emergency escalation protocol | required — **Incident and emergency escalation protocol**, upload `policy-doc.pdf` |

**Consent and agreement** — as described in the common block, with the **Home-Care Provider Partner
Agreement** signed by `Rina Chatterjee`, designation `Partner`, place `Kolkata`, date `2026-11-23`.

---

## Uploads: which dropdown name to choose

The document-type dropdown beside an upload sometimes preselects the first type in the list. Pick the
name explicitly.

**Clinic**

| Wizard step → upload | Required? | Document type to choose |
|---|---|---|
| Authorized signatory → Authority document | Yes unless constitution is `individual` | Signatory authority document |
| Establishment details → Registration certificate | Only when registration is `yes` | Clinical establishment registration certificate |
| Public profile → Logo / Photographs | No | Profile logo / Profile photographs |
| Insurance → Policy document | No | Insurance policy |
| Consent → signed agreement copy | n/a — no clinic agreement template | — |

**Pharmacy**

| Wizard step → upload | Required? | Document type to choose |
|---|---|---|
| Authorized signatory → Authority document | Yes unless constitution is `individual` | Signatory authority document |
| Licences and premises → Drug licence document | Yes | Drug licence |
| Licences and premises → FSSAI document | Only when nutrition and food is ticked | FSSAI licence |
| Registered pharmacist → Certificate | Yes | Pharmacist registration certificate |
| Public profile → Logo / Photographs | No | Profile logo / Profile photographs |
| Insurance → Policy document | No | Insurance policy |

**Diagnostic centre**

| Wizard step → upload | Required? | Document type to choose |
|---|---|---|
| Authorized signatory → Authority document | Yes unless constitution is `individual` | Signatory authority document |
| Licences → Establishment licence document | Yes | Clinical establishment registration certificate |
| Licences → NABL document | No | NABL accreditation certificate |
| Licences → PC-PNDT document | Only when prenatal diagnostics is ticked | PC-PNDT registration |
| Licences → AERB document | No | AERB permission |
| Licences → Biomedical waste document | Yes | Biomedical waste authorisation |
| Licences → Director document | No | Laboratory director credentials |
| Public profile → Logo / Photographs | No | Profile logo / Profile photographs |

**Care provider**

| Wizard step → upload | Required? | Document type to choose |
|---|---|---|
| Authorized signatory → Authority document | Yes unless constitution is `individual` | Signatory authority document |
| Entity and licences → Registration document | Yes | Clinical establishment registration certificate |
| Entity and licences → Biomedical waste document | No | Biomedical waste authorisation |
| Personnel → Background check policy | Yes | Background check policy |
| Personnel → Safeguarding policy | Yes | Safeguarding policy |
| Personnel → Incident and emergency escalation protocol | Yes | Incident and emergency escalation protocol |
| Public profile → Logo / Photographs | No | Profile logo / Profile photographs |

---

## Expected result

- Each draft is created and appears under Providers with status **DRAFT**.
- Every section saves without a validation error and the sidebar progress rises as sections complete.
- Review and submit shows no missing required fields and no missing documents for seven of the eight
  records when the values above are entered as written. **Pharmacy 2 stops at Review** because it answers
  "Delivery offered: No" — see the first point below. Switch that answer to Yes and fill the delivery
  fields if you want to submit it too.
- Submitting moves the provider to **SUBMITTED** and the form becomes read-only; an administrator can then
  approve or request changes.
- The clinic's **Doctors** screen is separate from the clinic form and can be left empty for this test.
- Pharmacy online ordering stays disabled regardless of the "interested in online orders" answer.

### Known app behaviour to be aware of while testing

1. **A required Yes/No question answered "No" reads as unanswered.** `assessCompleteness` treats a
   boolean `false` as "not filled". Several questions in this file are required booleans, so answering
   them "No" keeps the section incomplete and blocks submission even though the form saved:
   - Diagnostic centre: **NABL accredited?** and **Home collection requested** — answered `Yes` above.
   - Care provider: **Uses subcontractors or staffing agencies?** — answered `Yes` above.
   - Pharmacy: **Cold-chain products handled?**, **Pharmacist works full time** and **Delivery offered**
     are required. Pharmacy 2 deliberately answers **Delivery offered: No**, so that record shows
     `ph_delivery` under Missing required items and cannot be submitted as written; answer Yes (and add
     delivery PINs, hours, courier and charges) to take it through submit.
   - Every type: **Publish photograph**, the declarations, and the DPCO/labour declarations must be
     ticked.
   This is a completeness bug in `packages/shared/src/provider-completeness.ts`
   (`isPresentValue` returns `false` for the boolean `false`), not a problem with the data above.
2. **Clinics have no partner agreement template yet** (`packages/shared/src/consents.ts` has doctor,
   pharmacy, diagnostic centre and care provider only). The consent screen still requires publication
   permission, the privacy notice and every declaration, but no agreement block appears.
3. **Pharmacy declarations show four items in the form but three on the consent screen.** The extra one,
   "No general online-sale authorisation is implied", is on the Pharmacy declarations step; all four must
   be ticked for completeness.
4. **Uploads need storage.** If MinIO/S3 is not configured, uploads fail and the records cannot reach
   "complete" because the licence/policy documents are required.

I checked all eight records against the real completeness function
(`packages/shared/src/provider-completeness.ts`) using a snapshot of the values in this file, including the
related rows each step creates (primary location, branches, signatory, contacts, legal-notice address,
licences with their documents, delivery/collection/service PINs, contacts including the signatory, and
uploaded documents). Seven records reported complete; Pharmacy 2's only remaining item was the required
"Delivery offered" question it answers No, which is the completeness bug described in point 1.
