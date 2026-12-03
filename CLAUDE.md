# nexusMAUT

Marketing automation for the nexus apps: customers (Kunden) with products,
positions (with table attributes, e.g. a depot's securities) and transactions, customer attributes, rules (customer
segments, managed in «Kundenanalyse und Selektionen» together with distribution charts of any selection),
journeys with steps (actions + content with placeholders + feedback options),
KundenJourneys that run customers through them and hand ready steps to the
action's system («Ausführen»), events whose trigger services name the customers for
an Event journey («Journeys starten»), uploads of customer data (Admin → Data
Management) and services that are called over HTTP. Login
with the own login (e-mail + password, default) or via **nexusIdentity**
(`../nexusIdentity`, OIDC) – Admin → Anmeldung. Live: https://nexus-maut.vercel.app
(Vercel project `nexus-maut`, pushes to `main` deploy). One Next.js 16
app (App Router, TypeScript, React 19) with its own MongoDB database. UI text
is German («Du»), code, comments and commits are English. Same stack and
conventions as `../nexusIdentity` and `../nexusAd`.

@AGENTS.md

## Commands

```bash
npm run dev -- -p 3006   # dev server (reads .env.local); 3005 = nexusIdentity, 3000/3001/3004 other apps
                         # Next.js 16.4.6 (security update 2026-11-27); `npm audit`: only uuid via exceljs
                         # (moderate, a code path exceljs doesn't use – the offered fix is a breaking --force)
npm run lint
npm run typecheck        # next typegen && tsc --noEmit
npm test                 # vitest: templates, rules, service calls, return URLs, birth dates
npm run build
npm run admin:grant -- someone@example.ch   # fallback: make a logged-in user admin
npm run auth:mode -- nexusIdentity|local    # emergency switch of the login mode (Admin → Anmeldung)
npm run sample:create    # 100 sample customers with products, positions, transactions (-- --replace to renew)
npm run sample:remove    # deletes all sample data again
npm run samples:upload   # 250 fictional customers as upload sources: CSV, Excel, JSON in samples/upload (no DB)
npm run attributes:age   # copy every customer's age into the customer attribute «Alter» (re-run to refresh)
```

Sample data (`scripts/sample-data.mts`, Node type stripping, seeded – same
data every run): 100 customers in usage profiles (Basis, Sparer, Karte,
Familie, Anleger, Vermögend) with products, 1–2 communication preferences,
positions and transactions over the last 12 months. **Depots** (since 2026-12-03): a depot (`depot`:
Depotnummer, Depotwert, Strategie) holds its securities in the **table attribute «Wertschriften»** (Titel, ISIN, Anzahl,
Kurs, Wert – see «Table attributes» below); its transactions are the Kauf / Verkauf (`Art`, Datum, Titel, ISIN, Anzahl,
Kurs, Betrag; Anzahl of a row = Kauf − Verkauf of that ISIN, Depotwert = Σ Wert). Same in `samples/upload` (sheet / file
«Tabellen») and the demo seed. The live DB was converted on 2026-12-03 (briefly holdings were a type «Depotposition»
– removed again). Existing product types
(e.g. `konto`, `depot`, `hypothek`) are reused with their own attributes –
values come from attribute name + type (`Saldo`, `ISIN`, `Betrag` …); missing
sample types (`sparkonto`, `kreditkarte`, `versicherung`, `beratung`) and
comPrefs (`email`, `telefon`, `post`, `sms`) are created. If the customer attribute
«Anrede» (list with «Herr» / «Frau») exists, it is set from the first name
(`FEMALE` in the script; no random numbers, so the rest stays the same). Every document
carries `sample: true`; `sample:remove` deletes only those (sample types still
used by real records stay). Remove before going live.

**Development uses the live database** (since 2026-11-22, the user's choice):
`.env.local` points `MONGODB_URI` at MongoDB Atlas, database `nexus-maut` – the
same database as the live app on Vercel. Everything the dev server, scripts and
smoke tests write is live immediately, and settings stored in the DB (e.g. the
login mode in Admin → Anmeldung) apply to production too. So: ask before
creating test users / test data there (and remove them afterwards), ask before
`npm run sample:create` / `sample:remove` / `auth:mode`; run smoke tests against
the local MongoDB instead (`~/mongodb`, port 27019, a throw-away database –
e.g. a copy of the app without `.env*` on port 3016 with `MONGODB_URI` /
`MONGODB_DB` / `APP_URL` set in the environment, so the dev server on 3006
keeps running). Schema changes with a conversion in `init` (e.g.
`convertOpenSteps`) run against production as soon as the dev server reloads
`db.ts` – deploy right after, or the live app sees data it doesn't know.
Never print `.env.local` values – the URI contains the Atlas password.
If a new route sees `undefined` for a new collection or schema after edits,
or a changed validation still behaves the old way (Turbopack kept a stale
`db.ts` / `schemas.ts` or a lib they import), restart the dev server.
If pages flicker / reload in a loop ("✓ Compiled in …" after every request),
stop the dev server, `rm -rf .next` and start it again.
CI runs lint, typecheck and tests. Hosting: Vercel `fra1` (`vercel.json`).
All pages use the full window width (`.page`, 24px side padding).

## Sales deck and screenshots

`nexusMAUT-Uebersicht.pptx` (German, 27 slides, 13.33 × 7.5 in; sections Einstieg /
Kunden (incl. Data Management, «Depots mit Wertschriften») / Analyse & Selektionen (Kundenanalyse und Selektionen, «Kunden anzeigen») / Journeys (incl. «Inhalte, die mitdenken»: formatting, conditions,
text blocks) / Kunden Journeys (incl. «Feedback direkt vom Kunden» – feedback page + Branding, and Events) / Kundenpotenziale (Feedback Mgt, business angle: «Kundenpotenziale ausschöpfen», «Wo heute Geschäft wartet», «Den ganzen Kunden sehen») / Vertrauen (incl. Logfile) / Abschluss) is generated by
`node scripts/deck/build-deck.cjs` (pptxgenjs, devDependency; theme colours via
`apply-theme.cjs`; icons are the HomeIcon paths rendered with sharp; square shapes only –
Quick Look previews can't draw rounded ones). Its screenshots (`scripts/deck/screenshots/mau-*.png`)
must show **demo data only, never the production database**. They come from a demo instance:
a copy of the app without `.env*`, started with `MONGODB_URI=mongodb://localhost:27019
MONGODB_DB=nexus-maut-demo APP_URL=http://localhost:3016 AUTH_MODE=local
NEXUS_CLIENT_ID=… NEXUS_CLIENT_SECRET=…` (placeholders, so Admin → Anmeldung shows no
warning) `npx next dev -p 3016`; `node scripts/deck/demo-seed.mjs` (drops and refills
`nexus-maut-demo`: «Musterbank», demo users Lea Keller admin / Marco Brunner editor, the 100
sample customers with fictional IDs K…/P…/T…, mock services, actions with API keys, five selections,
three campaign journeys and the Event journey «Hypothek verlängern» with its event (mock trigger service
«Hypothek läuft ab», called and started), KundenJourneys with statuses and feedbacks, a 12-customer JSON
upload «Kernsystem Neukunden November», text blocks «anrede» (conditions) / «signatur», the welcome letter with
formatting, blocks and a condition on «Bonität», an SMS action («Nur Text», 160), the Selektion «Hält Nestlé» (a «Tabelle» condition on the depots' «Wertschriften»), the branding «Musterbank»
(Georgia, #1F4E79 / #EAF1F8), the welcome journey's third step «Einladung Finanz-Check» with «Feedback durch nexus
verarbeiten» and three answers sent through its public feedback page, more positive / negative answers in the Anlageberatung (two welcome customers also get it – answers over several journeys for Feedback Mgt) – the Logfile fills itself from
the seed's API calls; the demo copy needs current node_modules – e.g. exceljs); headless Chrome with
`--remote-debugging-port=9333 --hide-scrollbars`; then `node scripts/deck/screenshots.mjs
scripts/deck/screenshots [names…]`. Check slides with `qlmanage -p -o <dir> deck.pptx` (its
`Preview.html`; Quick Look sometimes draws a stray empty image frame that isn't in the file).

## Decisions (2026-11)

- **Login via nexusIdentity** (OIDC authorization code + PKCE S256,
  confidential client, client_secret_basic) **or the own login** (e-mail +
  password, like nexusEAM) – switched in Admin → Anmeldung (2026-11-22).
- **Roles live here** (`users.role`: admin | editor | pending), not in
  nexusIdentity. The first user to log in becomes admin; later users are
  `pending` until an admin gives them a role (Administration → Benutzer).
- Contacts, campaigns, automations (with mail sending, unsubscribe links,
  daily cron) and the «Übersicht» start page were **removed** (2026-11-21);
  their collections (`contacts`, `campaigns`, `automations`, `enrollments`,
  `messages`) were dropped.

## Architecture

- **API** – route handlers wrapped in `route()` (`src/lib/server/http.ts`):
  JSON `{ error }`, `connection()`, `unstable_rethrow`. Bodies via
  `readJson(req, zodSchema)` (JSON only – blocks cross-site form posts).
  Shared schemas in `src/lib/server/schemas.ts` (route files may only export
  handlers / route config).
- **OIDC client** (`src/lib/server/oidc.ts`): discovery + JWKS cached on
  `globalThis`; ID token verified with jose (iss, aud, RS256, nonce).
  `/auth/login` stores state/nonce/verifier in `loginStates` (TTL 10 min)
  and binds it to the browser with the `oidc_state` cookie; `/auth/callback`
  checks both (single use) and `iss` (RFC 9207), upserts the user by `sub`
  and starts our session.
- **Login mode** (`src/lib/server/authSettings.ts`, `settings` doc `_id: "auth"`
  `{ mode: nexusIdentity | local, allowRegistration }`, typed view
  `authSettings` on the same collection; without a doc `AUTH_MODE`, default
  local – a fresh deployment works without nexusIdentity; the first account
  registered becomes admin). Admin tab «Anmeldung» (`AuthAdmin`, toggle switches; `GET/PUT
  /api/settings/auth`, admins). Lock-out guards: switching to local needs a
  password of the acting admin (409), to nexusIdentity client id + secret (409);
  emergency `npm run auth:mode`. Existing sessions stay valid on a switch.
  `/login` shows the nexusIdentity button or the password form; `/auth/login`
  and `/auth/callback` refuse in local mode, the password routes in
  nexusIdentity mode (403).
- **Own login** (local mode): `passwords.ts` (scrypt `scrypt$salt$hash`, NFKC,
  dummy hash for unknown e-mails), `POST /api/auth/login` (wrong → 400, not
  401 – the browser helper treats 401 as «session gone»; 10 failures per e-mail
  in 15 min → 429, `loginFailures` TTL), `POST /api/auth/register` (when
  allowed; account `_id: "local_<uuid>"`, `pending` – the very first user
  becomes admin; e-mail taken → 409), `POST /api/auth/password/forgot` (same
  answer for unknown e-mails; `passwordResets` sha256, single use, 60 min, mail
  via `sendMail` in mail.ts – console in dev) and `…/password/reset` (logs out
  everywhere). Pages `/register`, `/password/forgot`, `/password/reset`
  (`AuthShell`, forms in `src/components/AuthForms.tsx`). **«Mein Konto»**
  (`/account`, name in the top bar links there; both modes): `PATCH
  /api/account { name }`, `POST /api/account/password` (first password without
  the current one, so nexusIdentity users can prepare the own login; other
  devices logged out). `users.passwordHash` / `passwordChangedAt`; a
  nexusIdentity login links a `local_` user with the same **verified** e-mail
  (`oidcSub`) instead of creating a second one. Admin → Benutzer shows the
  login kinds (badges nexusIdentity / Passwort).
- **Session** (`src/lib/server/auth.ts`): httpOnly cookie `sid` (7 days),
  sha256 stored with the ID token (none after a password login). Logout
  (`POST /api/auth/logout`) ends it and returns `/` after a password login,
  otherwise the nexusIdentity `end_session` URL with `id_token_hint` and
  `post_logout_redirect_uri` = `APP_URL` without a trailing slash (single
  sign-out; nexusIdentity compares it exactly with the registered URI –
  `NEXUS_POST_LOGOUT_URI` overrides it).
  `requireUser(min)` for APIs, `requirePageUser(path, min)` for pages.
- **Customers** (`customers`, `/customers`, `/api/customers[/ID]`): people
  with `name`, `lastname`, `dateOfBirth` (no e-mail,
  not mailed). Birth date: calendar day as UTC midnight, API `YYYY-MM-DD`,
  1900 … today (`src/lib/customers.ts`, schema `customerInput`). Editors and
  admins manage them; list sorted by last name (German collation).
- **Customer relations** (1:n, own collections with `customerId`, deleted
  with the customer): `customerProducts` (`name`, `productServiceType`; the
  generated `_id` is the product's id) and `customerComPrefs`
  (`usageInstruction`, `comPrefType`). API
  `/api/customers/ID/products[/PID]` and
  `/api/customers/ID/communication-preferences[/CID]` (GET list, POST,
  PATCH, DELETE); UI on `/customers/ID`.
- **Domains** (admin-managed value lists, `domainValues`, `src/lib/domains.ts`):
  `productServiceType` and `comPrefs`, managed on `/admin` (admins) via
  `/api/domains[?domain=…]` / `/api/domains/ID`. Records store the value's
  `code` (fixed after creation, unique per domain); `label`, `sort`, `active`
  may change. New or changed records need an active value
  (`assertDomainValue`), but keep their current one when it was deactivated
  since. A value in use can't be deleted (409) – deactivate it instead.
  Adding a domain: extend `DOMAINS`, the zod enum in `schemas.ts` and
  `domainUsage`.
- **Type attributes** (`src/lib/typeAttributes.ts`): two relations of each
  `productServiceType` value (by `domainValues._id` = `typeId`) with the same
  shape – `productServiceTypePositionAttributes` (`db.positionAttributes`,
  values in product positions) and `productServiceTypeTrxAttributes`
  (`db.trxAttributes`, transaction attributes – values in `positionTransactions`).
  Ordered attributes `attribute` (name, unique per type and relation,
  case-insensitive) + `attributeType`: `alpha` | `num` | `date` | `bool` |
  `list` (`list` needs `options`, others have none). `ATTRIBUTE_KINDS` maps
  kind `position` | `trx` to its API segment; API
  `/api/domains/TYPE_ID/(position|trx)-attributes[/AID]` (GET editors;
  POST, PUT, PATCH {sort}, DELETE admins). UI: «Positionsattr. (n)» and
  «Transaktionsattr. (n)» per type on `/admin`. Deleting a type deletes both;
  deleting a position attribute `$unset`s its values from all positions.
  The collection was called `productServiceTypeAttributes` until 2026-11;
  `init` renames it once (`RENAMED` in `db.ts`).
- **Table attributes** (since 2026-12-03, position attributes only): a position attribute can be a **table** –
  `list: { columns }` on the attribute doc (columns: name + simple type + options, `TableColumn`; `attributeType` stored
  as "alpha", options []), e.g. the securities of a depot. Rows live apart from the values: `customerPositions.tables`
  (attribute id → rows keyed by column name; `PositionTables`), checked by `parseTables` / `parsePositionInput`
  (src/lib/positions.ts, tested: every cell like a value, empty rows dropped, ≤ 500 rows; a position needs a value
  or a row). Input `sourcedAttributeInput.list` (customer / trx attribute routes refuse it – 400); changing a table to a
  simple attribute (or back) `$unset`s what no longer fits, DELETE also `tables.<id>`. Positions API: `tables` in POST /
  PUT (omitted on PUT = kept for the same type); views carry `tables`. UI: Admin «Tabelle (Zeilen mit Spalten)»
  (`AttributesModal` `allowList="table"`, no path), position tables show «n Zeilen» (click opens), the accordion
  shows the rows (`TableView`) above the transactions, the position dialog edits them (`TableEditor`,
  src/app/customers/[id]/TableFields.tsx). Logfile: «Wertschriften: 2 → 3 Zeilen» (`tables` diffed per attribute).
  Upload: Typen row `attributtyp` `tabelle` with the columns in `optionen` («Titel:alpha|Art:list=Kauf/Verkauf»; JSON
  `spalten`), rows in the sheet / CSV «Tabellen» (`positionsnummer`, `tabelle`, columns) or nested in JSON
  `positionen[].tabellen`; new columns of an existing table are added (warning), a type clash is an error; the report
  counts `tableRows`. Placeholders, Selektionen and Kundenanalyse see tables (below); «Service» attributes can't be tables.
- **Customer positions** (`customerPositions`, relation customer 1:n;
  `src/lib/positions.ts`): a `productServiceType` (code, active value needed
  for new / changed types) + `values` of that type's position attributes,
  keyed by attribute id (survives renames). Typed alpha/list/date → string
  (date `YYYY-MM-DD`, list = the option's spelling), num → number (accepts
  `1'250.50` / `12,5`), bool → boolean. `parsePosition` drops keys of other
  attributes and empty values and needs ≥ 1 value. The type may change on
  edit (values re-checked against the new type). Positions count as usage of
  their type (no delete while used). API
  `/api/customers/ID/positions[/POS]` (GET, POST / PUT `{ productServiceType,
  values }`, PATCH {sort}, DELETE); deleted with the customer, independent
  of the customer's products. UI: «Positionen» on `/customers/ID` (anchor
  `#positionen`), one table per type; the list API returns `positionCount` (shown on
  the customer's accordion toggle). Both pages get the
  form data from `attributesByType(types, "position" | "trx")`. After an attribute's type changes, old values are shown as
  stored (`formatValue`) and re-checked on the next edit.
  Until 2026-11 positions belonged to customer products (`productPositions`
  with `productId`); `init` migrates them once (`movePositionsToCustomers`:
  type from the product, same `_id`, orphans dropped, old collection dropped).
- **Position transactions** (`positionTransactions`, relation
  customerPositions 1:n): `values` of the position type's transaction
  attributes (`productServiceTypeTrxAttributes`, by attribute id), same
  value rules as positions (`parsePosition`). `customerId` denormalised for
  the customer delete. API `/api/customers/ID/positions/POS/transactions[/TRX]`
  (GET, POST / PUT `{ values }`, PATCH {sort}, DELETE). Deleted with the
  position / customer; deleting a trx attribute `$unset`s its values. A
  position with transactions can't change its type (409). Position lists
  carry `transactionCount` (`toCustomerPositions`).
- **Customer UI components** (`src/app/customers/[id]/`): `Positions`
  (heading «Positionen n»; tables per type, each position an accordion row → `Transactions` (heading «Transaktionen n» with «+ Transaktion»), loaded
  when opened,; `embedded` for use inside another list), `CustomerPositionsPanel`
  (loads a customer's positions), `PositionModal`, `AttributeFields` (inputs
  per attribute type, shared by position and transaction forms). The Kunden
  list (`/customers`) is an accordion: customer → positions → transactions,
  all manageable there; the detail page shows the same `Positions`.
- **Customer attributes** (relation `customerAttributes`, collection of that
  name): attributes every customer can have, same shape as type attributes
  (`attribute` unique case-insensitive, `attributeType`, `options` for
  `list`, `sort`). Values in `customers.attributes` (attribute id → value),
  checked by `parseAttributeValues` (like positions, but no value needed);
  customer POST / PATCH take `attributes` (omitted = kept, given = replaced).
  **«ID»** (`externalId`, since 2026-11-25) on customers, positions and transactions: the record's own key
  (Kundennummer / Positionsnummer / Transaktionsnummer), optional, ≤ 60 characters, unique per collection
  where set (partial unique index `external_id_unique`, case-sensitive; taken → 409 «Die ID … gibt es schon»).
  Inputs take `externalId` (omitted = kept, "" = removed; `setWithId` / `newExternalId` / `rethrowDuplicateId`
  in server/customers.ts); views carry it ("" = none). UI: field «ID» in the three forms, column «ID» in the
  three tables, customer search includes it, the customer page shows «ID» and «interne ID». The upload
  stores kundennummer / positionsnummer / transaktionsnummer as ID; its test reports numbers doubled in the
  file or already taken by records that stay (not with «Bestehende Kunden löschen»; records of uploads
  chosen under «Upload Daten löschen» don't count). Events: customer numbers match the «ID», else the
  internal id; mock answers use the IDs (else internal ids). Older records have no ID (no backfill).
  Upload origin: `uploadSource` (`csv` | `excel` | `json`, `src/lib/uploads.ts`) and
  `uploadDate` and `uploadName` (the upload's unique name) on customers, positions and transactions – set only by a Data Management upload
  (missing = entered by hand; the forms never send or change them, edits `$set` only their own
  fields), views carry them as `null` otherwise; the customer page shows the customer's
  («aus Upload Excel vom …»); the customer, position and transaction tables have the columns
  «Quelle» (upload name + CSV / Excel / JSON badge, or «Manuell») and «Quelldatum» (`SourceColumns.tsx`).
  Created by hand (customer / position / transaction POST): `uploadName` = `MANUAL_SOURCE_NAME`
  («Manuell», src/lib/uploads.ts) and `uploadDate` = now, no `uploadSource`; the name is reserved for
  uploads (409). Records from before 2026-11-24 have neither (shown as «Manuell», no date).
  API `/api/customer-attributes[/ID]` (GET editors; POST, PUT, PATCH {sort},
  DELETE admins – DELETE `$unset`s the values). Admin card «Kundenattribute»
  uses the generic `AttributesModal` (also behind `TypeAttributesModal`);
  fields in the customer form (`AttributeFields`), values on the detail page.
- **Admin page** (`/admin`): tabs (`AdminTabs`, active tab in `?tab=`) –
  Kundenattribute (with the value list Kommunikationspräferenzen below;
  `?tab=com-prefs` opens it), Produkt- und Dienstleistungstypen, Aktionen, Textbausteine, Branding (see «Branding» below), Services (with the value list Servicetypen below;
  `?tab=service-types` opens it), Events, Benutzer (user
  roles, was the page `/users` – now a redirect to `/admin?tab=users`), Anmeldung, E-Mail, Logfile (see «Logfile» below), Data Management
  (`DataManagementAdmin`, `?tab=data`: two columns «Initial Upload» and «Delta Upload» – Delta not built
  yet).
  **Initial Upload** (`InitialUpload.tsx`; `POST /api/data-management/initial-upload`, multipart
  `files`, `mode` test|upload, `deleteCustomers`, `deleteAttributes`; admins, Origin checked; max 4 MB):
  sources = the CSV files (named Typen / Kunden / Positionen / Transaktionen, «;» «,» or tab), one Excel
  workbook (sheets with those names; exceljs – runtime dependency, `serverExternalPackages`) or one JSON
  file (format of samples/upload). `src/lib/uploadData.ts` (pure, tested) reads them into one structure;
  `src/lib/server/initialUpload.ts`: `planUpload` = «Test» (writes nothing): types (code CODE_RE) and
  their attributes – missing ones created, list options added, a different attribute type is an error
  unless «Bestehende Attribute löschen» (then the position / trx attributes of the types in the file are
  deleted and recreated, their values `$unset` from kept records); customer columns besides kundennummer
  / vorname / nachname / geburtsdatum = customer attributes by name (new ones get a guessed type: list for
  ≤ 20 distinct texts); references (positions → kundennummer, transactions → positionsnummer); every value
  through `normalizeRaw` + `parseValue` (dd.mm.yyyy, ja/nein, Excel dates); errors with table, row and key
  (first 100). `runUpload` refuses with errors, else optionally deletes all customers with their relations
  (incl. KundenJourneys), creates types / attributes, then customers, products (distinct «produkt» per
  customer and type), positions and transactions with `uploadSource` / `uploadDate`. Without «Bestehende
  Kunden löschen» customers are added (no matching – warning). «Upload» runs the test first and asks in a
  dialog (counts, what gets deleted) – «Upload ausführen» (red). The dialog asks for the upload's
  **Quellname** (`sourceName`, 1–60 characters, suggestion `randomSourceName()` «Upload 2026-11-24 K7QX»,
  «Neu» for another): unique case-insensitive – checked first (409 «gibt es schon», shown in the dialog,
  nothing written) and reserved by registering the upload in **`uploads`** (`UploadDoc`: name, source,
  kind, files, options, counts when finished, createdAt / createdBy; unique index with collation) before
  anything is deleted. Every record gets `uploadName`.
  **Progress**: the upload answers as NDJSON stream (`{progress, label}` lines from `runUpload`'s
  `progress` callback – check 2 %, delete 10–15 %, types 25 %, records 30–99 % by chunks of 1000 – then
  `{result}` or `{error, status}`; errors before it starts, e.g. a taken name, stay plain JSON). The dialog
  sends with XMLHttpRequest: file transfer = 0–10 %, server progress = 10–100 %, bar `.upload-progress`.
  **Upload Daten löschen** (third switch, disabled with «Bestehende Kunden löschen»): lists the earlier
  uploads (`GET /api/data-management/uploads` → `UploadView`: name, format, date, who, records still
  carrying the name, `deletedAt`) with checkboxes; the chosen ids go as repeated `deleteUploads`.
  `uploadDeletion` (initialUpload.ts) = the uploads' customers with everything of theirs (also positions
  added by hand) plus their positions / transactions at other customers; counted in the test
  (`uploadDeletes`), shown in the dialog, deleted first by the upload; the uploads get `deletedAt` /
  `deletedBy`, their names stay reserved. The source keys (kundennummer …) are stored as «ID» (`externalId`, see Customer attributes above). Sample sources for it: `samples/upload` (`scripts/upload-samples.mts`,
  seeded; format in `samples/upload/README.md`: sheets / files Typen, Kunden, Positionen,
  Transaktionen, references by `kundennummer` / `positionsnummer`, values per attribute name). All panels stay mounted (unsaved input
  survives a tab switch).
- **Logfile** (Admin tab «Logfile», `?tab=logfile`, like the change log of nexusEAM; since 2026-11-27):
  collection `changeLogs` (`ChangeLogDoc`: at, userId / userName / userEmail as they were – null = System,
  area, entityId, entityName as it was, action, changes `[{ field, from, to }]`, note, link). Written
  **centrally by `route()`** (http.ts, lazy import of `src/lib/server/changeLog.ts`) for every successful
  POST / PUT / PATCH / DELETE: `startLog(req)` reads the record before the handler (by path – `ROUTES`, e.g.
  `customers/:/positions/:` → Position / `customerPositions`; POST to the list = created, id from the answer),
  `finish(res)` reads it after and stores the field differences (`diff`: top-level fields, `values` /
  `attributes` one level deep with attribute ids resolved to names, ObjectIds of actions / journeys /
  services / customers to names, coded values like status to their German labels; German field labels in
  `LABELS`). Operations that aren't record changes (`OPERATIONS`: assign, «Ausführen», «Daten prüfen»,
  service refreshes, event «Service aufrufen» / «Journeys starten», API key created / revoked, password
  changed) get a note from the answer; settings documents (Anmeldung, E-Mail-Versand, Mein Konto) are diffed
  too; the upload logs itself in its stream (`writeLog`, area «Data Management»). Not logged (`SKIP`):
  logins / auth, tests, previews, «API» requests, service «Testen», mail test. Never stored: secrets – fields
  matching pass / secret / hash / token / apikey only as «(geändert)»; API keys and passwords never appear.
  No entry for reorder-only changes (`sort` is ignored) or updates without differences; cascaded deletes
  (e.g. a customer's positions) aren't logged one by one. Logging errors are only reported (the change
  stands). Labels in `src/lib/logfile.ts` (`LOG_ACTIONS`, shared with the page). `GET /api/logfile?area&
  user&action&from&to&q&limit` (admins; user=system) → entries newest first, `more`, filter options.
  `LogfileAdmin`: filters Bereich / Benutzer / Aktion / Von / Bis / Objekt, list with old → new,
  «Mehr anzeigen» (+100). No retention limit yet. A new mutating route only needs a `ROUTES` /
  `OPERATIONS` / `SKIP` entry if its path isn't covered.
- **Branding** (Admin tab «Branding», `?tab=branding`, since 2026-12-01): **one** branding for the app – collection
  `brandingItems`, a single document `_id: "branding"` (`BrandingItemDoc`; `src/lib/branding.ts` shared,
  `src/lib/server/branding.ts` `getBranding` / `saveBranding` upsert): `companyName` (required), `font` (free text with
  suggestions `FONT_SUGGESTIONS`, only letters / digits / space / - so it is safe in CSS – `fontStack`), `header` /
  `footer` (Markdown, ≤ 2'000), `colorPrim` / `colorSec` (#rrggbb, stored lower case). API `/api/settings/branding`
  (GET editors – null while none is saved; PUT admins). `BrandingAdmin`: form with colour pickers and a live preview
  (header on the primary colour, footer on the secondary). Logged like the other settings (`SETTINGS`, area
  «Branding»). The live DB may still have the index `branding_company_unique` from the first version (harmless).
  Used by the **feedback page**: font (`fontStack`), header (Markdown) on the primary colour, buttons / selected
  answer in the primary colour (`--accent` / `--accent-text` overridden on the page), footer on the secondary colour
  with a primary top line; text colour on both picked by contrast (`textOn` in src/lib/branding.ts). Without a branding
  the plain nexusMAUT look. Not used elsewhere yet (e.g. actions, «Ausführen» payload).
- **E-mail settings** (`settings` doc `_id: "mail"`, `src/lib/server/mail.ts`):
  SMTP host, port, user, password (AES-256-GCM via `encrypt` / `decrypt`
  in crypto.ts, key from SECRET_KEY – never sent to the page), sender,
  reply-to. Saved Admin settings override the NODE_MAILER_* env vars;
  `mailConfig()` reports the source (admin | env | none). The pooled
  transport is rebuilt when the settings change. API `/api/settings/mail`
  (GET, PUT – empty password = keep, `clearPassword` – DELETE = back to env),
  `POST /api/settings/mail/test { to }` (verify + send; SMTP errors → 502
  with the reason; no SMTP in dev → printed to the console). Admins only.
- **Journeys** (`journeys`, `src/lib/server/journeys.ts`):
  `name` (unique, case-insensitive) + `description` + `journeyType` (fixed codes, `src/lib/journeyTypes.ts`:
  `campaign` Kampagne | `event` Event; missing = campaign – journeys from before 2026-11-25, no conversion;
  badge + select on `/journeys`). API
  `/api/journeys[/ID]` (GET editors; POST, PUT, DELETE admins);
  Page `/journeys` in the top bar (admins; `JourneysClient`, formerly an
  Admin tab – `/admin?tab=journeys` redirects). Each journey has ordered steps (relation
  `journeySteps`): `actionId` (→ `actions`) and `content` (free text, max
  10'000, multi-line). `feedbackHandlingByNexus` (boolean, since 2026-12-01: the customer's
  feedback to the step is handled by nexus; default false, missing = false, PUT without it keeps it;
  switch «Feedback durch nexus verarbeiten» in the step editor; remark `feedbackHandlingText` (src/lib/feedbackOptions.ts:
  «Feedback wird auf nexusMAUT verarbeitet.» / «… im Zielsystem verarbeitet.») under the feedback options in the
  step list, the Feedback-Optionen dialog, the step tests (options shown as preview buttons in the content, nothing
  stored) and the KundenJourney step list – run step views carry the template step's flag live).
  **Feedback page** (since 2026-12-01, `src/lib/server/feedbackLinks.ts`): with the flag, KundenJourney steps get a
  `feedbackLink` (button «Feedback» + the link in the column «Feedback-Optionen») → public page `/feedback/TOKEN`
  (no login; token = step id + HMAC(SECRET_KEY) – stable, not guessable, nothing stored; changing SECRET_KEY
  invalidates links). Shows the content (done: stored, otherwise rendered now – services may be called), the options
  as buttons (free text when the step has none), comment, rating 1–5 (stars), «Feedback senden» → `POST
  /api/feedback/TOKEN` (public, `customerFeedbackInput`; the answer must be one of the options) → one customer
  feedback per step (`createdBy: "customer:link"`, sending again replaces it) → «Vielen Dank für Ihr Feedback – Sie
  können diese Seite wieder schliessen». Invalid when the flag is off, the step / run is gone or the run is
  cancelled. Logged by the route itself (area «Kundenfeedback», user «Kunde (Feedback-Link)»; `feedback/` in SKIP).
  The page uses «Sie» (customer-facing) and the branding (see «Branding»). Not yet in the action payload of «Ausführen». API `/api/journeys/ID/steps[/SID]` (GET editors;
  POST, PUT, PATCH {sort}, DELETE admins); «Schritte (n)» per journey →
  `JourneyStepsModal` (src/app/journeys/). Steps go with the journey; an action used by a step
  can't be deleted (409). Until 2026-11 steps had `status` (value list
  `actionStatus`, removed) and `feedback` instead of `content`.
  **Feedback options** (relation `journeyStepFeedbackOptions`, collection of
  that name, `src/lib/feedbackOptions.ts`): the answers a customer can give to
  a step – `option` (text, ≤ 200, unique per step, case-insensitive) +
  `meaning` (fixed codes, labels as badges: `LEAD` Lead, `CHANCE` Chance,
  `INTEREST` Interesse, `INDIFFERENT` Indifferent, `NO_INTEREST_NOW` Kein
  Interesse aktuell, `NO_INTEREST` Kein Interesse; until 2026-11-23 OK / WARN /
  NOK – `init` converts them once: OK → INTEREST, WARN → INDIFFERENT, NOK →
  NO_INTEREST, `convertFeedbackMeanings`),
  ordered by `sort`; `journeyId` denormalised. API
  `/api/journeys/ID/steps/SID/feedback-options[/OID]` (GET editors; POST,
  PUT, PATCH {sort}, DELETE admins); the step list carries `feedbackOptions`.
  UI: column «Feedback-Optionen» in `JourneyStepsModal`, «Optionen (n)» →
  `FeedbackOptionsModal`. Deleted with the step / journey. KundenJourney steps
  show the options of their template step (`feedbackOptions` in
  `toStepViews`, read live – not copied at assignment; column
  «Feedback-Optionen» before «Feedback»). Not yet selectable when recording a
  customer feedback. «API» in that column → `FeedbackApiModal`
  (src/app/customer-journeys/), two columns, each as HTTP and curl with copy
  buttons: **1 · Aktion aufrufen** – POST to the action's `url` with the step
  as JSON (`POST …/customer-journeys/ID/steps/SID/action-request`, editors,
  changes and sends nothing: `{ action: { name, url }, contentSource, body }`;
  body = ids, journey, action, customer { id, vorname, nachname }, `contentFormat` (markdown | text),
  `content` (done: stored; otherwise the template rendered now, services called), `contentHtml` (the
  content as HTML for formatted actions, null for «Nur Text»),
  `unfilled`, `feedbackOptions`, `feedbackUrl`); **2 · Feedback setzen** – the
  POST to `…/steps/SID/feedbacks` (an option picked into the example body).
  **Ausführen** (red button next to «Daten prüfen», `ExecuteModal`, editors;
  `src/lib/server/execute.ts`): `GET /api/customer-journeys/execute?journeyId`
  = what would be sent (steps `ready` of the journey's active runs, per action,
  without URL, known data errors) → dialog «n Schritte werden ausgeführt» with
  «Senden» / «Abbrechen»; `POST … { journeyId }` renders each ready step
  (`previewStep`, services once per customer) and POSTs `actionPayload` (the
  same JSON as in «API») to the action's URL – 10 s timeout, no redirects, 4 in
  parallel, new sends stop after 40 s (`remaining` → press again). 2xx → step
  `done` (content kept, like «Erledigt»); error → stays `ready`; both noted in
  `execution { at, ok, url, httpStatus, error, by }` (shown under the status).
  Missing data (placeholder without value, service error) → not sent, marked
  «Datenfehler»; action without URL → not sent. The feedback POST accepts a session
  (editors) or the **API key of the step's action** (`Authorization: Bearer
  nxm_…`; another action's key → 403; `createdBy: "action:<id>"`).
  Customers run through journeys as KundenJourneys (below).
  The template model was called customerJourney (collection
  `customerJourneys`) until 2026-11 and was renamed then; the name now
  belongs to the journeys of customers (KundenJourneys), so that one-time
  rename is no longer in `RENAMED`.
- **Placeholders** in journey step contents (`src/lib/placeholders.ts`, tested):
  **Table attributes** like service lists: `{{Position.<type>.<table>.Anzahl}}`, `.Summe(Spalte)`, `.Erste.Spalte` and the
  block `{{#Position.depot.Wertschriften}} … {{Titel}} … {{/Position.depot.Wertschriften}}` – the rows of all the
  customer's positions of the type (`listOf` in stepPreview.ts); usable in conditions (e.g. `Summe(Wert) > 100000`).
  `{{Kunde.Vorname|Nachname|Geburtsdatum|Alter}}`, `{{Kunde.<customer
  attribute>}}`, `{{Produkt.Name|Typ}}`, `{{Position.<type code>.<attribute>}}`,
  `{{Transaktion.<type code>.<attribute>}}`, `{{Service.<service name>.<GET
  attribute>}}` (only services with GET attributes); service **lists**:
  `{{Service.S.L.Anzahl}}`, `{{Service.S.L.Summe(Spalte)}}` (number columns
  only), `{{Service.S.L.Erste.Spalte}}` and the block
  `{{#Service.S.L}} … {{Spalte}} … {{/Service.S.L}}` (repeated per row, one
  level, global placeholders allowed inside; `parseTemplate` → nodes,
  `unknownPlaceholders` flags unknown columns / unclosed blocks / strays) –
  **conditions** (since 2026-11-27, `src/lib/conditions.ts` pure + tested): `{{#Wenn <Feld> <Vergleich>
  <Wert>}} … {{#Sonst <Bedingung>}} … {{#Sonst}} … {{/Wenn}}` – Feld = any value placeholder without braces
  (`Kunde.Anrede`, `Position.hypothek.Betrag`, `Service.S.A`, list items like `Service.S.L.Anzahl`);
  Vergleich `=` `≠` `>` `≥` `<` `≤` (also `!=` `>=` `<=`), `enthält`, `leer`, `nicht leer`; Wert quoted or bare;
  numbers (1'000, 12.5), dates (dd.mm.yyyy, yyyy-mm-dd, `heute`) and texts (case-insensitive) compare by
  kind. A missing value only matches `leer` – otherwise the next branch (`Sonst`) is taken, no
  «Datenfehler». One level: no condition in a condition or inside a list block (a list block inside a
  condition is fine). A Wenn / Sonst / Wenn-Ende tag alone on its line takes its line break with it.
  Parser nodes `if` with `branches`; `renderPlaceholders(…, trace)` fills `ConditionTrace[]` →
  `StepPreview.conditions`, shown in «Testen» («trifft zu / nicht zu», value). Condition fields count as
  used (`usedGroups` – their services are called). Editor: «+ Bedingung einfügen» (`ConditionForm` in
  Placeholders.tsx: field, comparison, value – list options / Ja-Nein from the catalog's `options` –,
  «mit Sonst-Teil»; the selected text becomes the conditional part); condition tags highlighted purple
  (`ph-cond`).
  **Text building blocks** (Textbausteine, since 2026-11-27; `textBlocks`, `src/lib/textBlocks.ts` pure +
  tested, `src/lib/server/textBlocks.ts`): `code` (lower case, digits, - _, unique case-insensitive, fixed
  after creation), `label`, `category` (free text, suggestions Anrede / Signatur / Fusszeile / Rechtliches /
  Sonstiges), `content` (Markdown with placeholders and conditions, ≤ 10'000; **no other block** – 400).
  Used as `{{Baustein.code}}` (catalog group «Bausteine», category «Bausteine», `kind: "textblock"` – not
  offered as a condition field). **Live**: `previewStep(template, customer, cache, format)` first replaces
  each reference with the block's current text (`expandBlocks`; trailing line breaks dropped; for «Nur
  Text» actions without formatting – `markdownToText`), then placeholders and conditions are evaluated as
  usual – so done steps keep the text they had, open ones get changes. One level (a reference inside a
  block stays and renders «Ein Textbaustein kann keinen anderen enthalten»); unknown → «unbekannter
  Textbaustein». API `/api/text-blocks[/ID]` (GET editors with usage `usedInSteps` / `usedInRuns`; POST, PUT
  – code stays –, DELETE admins; DELETE refused while journey steps or open KundenJourney steps refer to it,
  409), `POST /api/text-blocks/ID/test { customerId }` (admins, like the step test; `StepTestModal` takes
  `testUrl` / `title`). Admin tab «Textbausteine» (`TextBlocksAdmin`, `?tab=text-blocks`): list with
  formatted content and usage, editor with toolbar, preview, placeholder picker (without blocks) and
  «Bedingung einfügen».
  names as defined in Admin,
  type by its fixed code; matching case-insensitive. `GET /api/placeholders`
  builds the catalog from Admin (`placeholderCatalog`), groups carry a
  `category` (Kunde, Produkte, Positionen, Transaktionen, Services – optgroups
  in the picker); the editor
  (`src/components/Placeholders.tsx`: `PlaceholderPicker` inserts at the
  cursor, `WithPlaceholders` highlights) flags unknown ones (renamed /
  deleted attribute, typo) – a warning, saving isn't blocked.
  **Step test** («Testen» per step → `StepTestModal` in src/app/journeys/, `POST
  /api/journeys/ID/steps/SID/test { customerId, content? }`, admins,
  `src/lib/server/stepPreview.ts`): renders a content for one customer
  (`renderPlaceholders` → segments). Rules: Kunde.* = fields / customer
  attributes; Produkt.* = all products comma-separated; Position.T.A = all
  positions of type T comma-separated; Transaktion.T.A = the latest
  transaction of T (by its first date attribute, else the last); Service.S.A
  = S is called once per test (`callService` in serviceCaller.ts, shared with
  Admin «Testen»), its PUT attributes filled from customer fields /
  attributes of the same name; not available or no URL → sample data
  (marked). Steps aren't applied to customers otherwise yet.
- **Services** (`services`, `src/lib/server/services.ts`, kinds in
  `src/lib/services.ts`): `name` (unique, case-insensitive), `url` (optional,
  http(s) only, "" = none) + `serviceType` (code of the value list `serviceType`, Admin tab «Servicetypen»; active
  value needed, a service keeps one deactivated since; a type in use can't
  be deleted). Two attribute relations, same shape as type attributes:
  putAttributes (`servicePutAttributes`) and getAttributes
  (`serviceGetAttributes`), `serviceId`, name unique per service and
  relation. API `/api/services[/ID]` and `/api/services/ID/(put|get)-attributes[/AID]`
  (GET editors; POST, PUT, PATCH {sort}, DELETE admins). Admin tab
  «Services» with «PUT-Attribute (n)» / «GET-Attribute (n)» →
  `AttributesModal`. Deleting a service deletes its attributes.
  **Calling a service** (`src/lib/serviceCall.ts` pure + tested,
  `POST /api/services/ID/call { method, values }`, admins; Admin «Testen» →
  `ServiceCallModal`): PUT attribute values (checked by
  `parseAttributeValues`) go by attribute **name** as JSON body (POST / PUT)
  or query parameters (GET). The JSON response – or its `data` / `result`
  object – is mapped onto the GET attributes by name (case-insensitive) and
  checked per type (`ok` / `missing` / `invalid` with reason). Runs on the
  server (no CORS; admin-configured URL only – mind SSRF if non-admins ever
  get to call), 10 s timeout, response read up to 1 MB; service errors come
  back as 200 with `error` and the raw answer. Not available (no answer,
  timeout, 404, 5xx – `isUnavailable`) → `mock`: the expected answer with
  stable sample values per GET attribute (`mockResponse`), mapped like a real
  one and shown as «Beispiel» in the dialog.
  **List GET attributes** (`list: { path, columns }` on `serviceGetAttributes`,
  `ListSpec` / `listSpecProblem` in serviceCall.ts; `serviceGetAttributeInput`
  – PUT attributes stay simple, a `list` there is dropped): a table with own
  columns (simple types only, one level, ≤ 30 columns), found under the
  attribute name or at a dotted `path` from the response root (each step
  case-insensitive). Rows are checked per column («Zeile 2: «Menge»: Zahl
  erwartet»), max 1000 rows read; sample data = 2 rows at the path. Editor:
  `AttributesModal` with `allowList` (type «Liste (Tabelle mit Spalten)»);
  dialog shows lists as a nested table. Not yet in rules.
  **Mock** (`services.mock`, toggle switch in the Admin form, badge «Mock»):
  the service isn't called at all – `callService(…, { mock: true })` answers
  `random: true` with random values per GET attribute (`randomResponse` in
  serviceCall.ts: text «Name Wort n», number 0–10'000, date ±1 year, any option,
  lists 1–5 rows). Works without URL. «Testen» shows a Mock notice, the step
  test marks the values like sample data; «Service» attributes **store** the
  random values (each record its own – mock calls aren't shared in a run).
- **Actions** (Aktionen, `actions`, `src/lib/server/actions.ts`): `name`
  (unique, case-insensitive), `description`, `url` (optional http(s), shared
  `optionalUrl` schema with services). API `/api/actions[/ID]` (GET
  editors; POST, PUT, DELETE admins); Admin card «Aktionen». Each action has
  attributes (relation `actionAttributes`, `actionId`, same shape as type
  attributes, name unique per action): `/api/actions/ID/attributes[/AID]`
  (GET editors; POST, PUT, PATCH {sort}, DELETE admins), «Attribute (n)» per
  action → `AttributesModal`; deleted with the action. Only definitions so
  far – nothing stores action attribute values, actions aren't linked to
  rules yet. **Content format** (since 2026-11-27, `src/lib/contentFormats.ts`): `contentFormat`
  `markdown` «Formatiert (Markdown)» (default, also for actions without the field) | `text` «Nur Text»
  (e.g. SMS, call scripts), and `maxChars` (optional character limit, e.g. 160 for SMS; null = none)
  – Admin → Aktionen form and column «Inhalt». **Formatting** (`src/lib/markdown.ts`, pure + tested, own
  small converter, no dependency): `**fett**` / `__fett__`, `*kursiv*` / `_kursiv_`, `#`–`###` titles,
  `-` / `*` / `+` and `1.` lists, `[Text](https://…)` (only http(s) / mailto links), `---` lines,
  paragraphs; a single newline stays a line break (plain texts look as before); backslash escapes; all
  HTML in the source is escaped. Step editor (`JourneyStepsModal`, formatted actions only): toolbar
  (`FormatToolbar` in src/components/Formatting.tsx, `applyFormat` wraps the selection / prefixes the
  selected lines) and «Bearbeiten | Vorschau» (`FormattedContent`, placeholders highlighted); `CharCount`
  shows the length against `maxChars` (red when over – a warning, saving isn't blocked). Rendering for a
  customer (`src/lib/server/stepContent.ts`: `rulesOf` / `rendered` / `testResult`, used by «Erledigt»,
  «Ausführen», «API» and both step tests): placeholder values are **escaped** for Markdown
  (`escapeMarkdown`, so «Muster*AG» doesn't format), the HTML via `contentHtml`. The step tests answer
  `rules`, `content`, `html` too (`StepPreviewResult`: «Formatiert | Platzhalter», length vs. limit); done
  KundenJourney steps show their content formatted (step views carry `contentFormat`).
  **API key** per action (`actions.apiKey { hash, hint, createdAt,
  createdBy, lastUsedAt }`, `src/lib/server/apiKeys.ts`): for the system that
  carries out the action, only for the feedback API of KundenJourney steps
  with this action. `nxm_` + 32 random bytes, only sha256 + hint (`nxm_…abcd`)
  stored, shown once; `POST /api/actions/ID/api-key` creates / replaces,
  `DELETE` revokes (admins); Admin → Aktionen column «API-Schlüssel».
- **Events** (Ereignisse, `events`, `src/lib/server/events.ts`, shared constants in `src/lib/events.ts`):
  `name` (unique, case-insensitive), `description`, `serviceId` – a service of the service type
  `triggerservice` (`TRIGGER_SERVICE_TYPE`, a code of the value list «Servicetypen»; other services → 400,
  an event keeps its service if that one's type changed since) – and `updateFrequency` (fixed codes
  `hourly` Stündlich | `daily` Täglich | `weekly` Wöchentlich | `monthly` Monatlich | `manual` Manuell)
  `idRef` «ID-Bezug» (fixed codes `customer` Kunde | `position` Position | `transaction` Transaktion,
  `ID_REFS` in src/lib/events.ts; missing = customer – events from before 2026-11-25): what the IDs in the
  trigger service's answer refer to,
  and `journeyId` (→ `journeys`, required on save; events from before 2026-11-24 have none and show «–»;
  a journey with events can't be deleted – 409).
  API `/api/events[/ID]` (GET editors; POST, PUT, DELETE admins). Admin tab «Events» (`EventsAdmin`,
  `?tab=events`). A service that triggers events can't be deleted or lose the type `triggerservice` (409).
  Events offer only journeys of type Event (UI; the current one stays selectable).
  KundenJourneys page: two panels in the left column (`.side-col`) – «Kampagnen» lists the
  journeys of type Kampagne, «Events» those of type Event (both with run counts); an Event journey shows
  its events (`EventDetail`: trigger service, Aktualisierung, last call) above its runs and **no «Kunden
  zuweisen»** – Event journeys are started from the event: **«Journeys starten»** (`POST /api/events/ID/start`,
  editors, `startEventJourneys`): the IDs in the last call's answer by the event's `idRef` (`idsInAnswer`:
  attributes / list columns named like «Kundennummer», «Positionsnummer» or «Transaktionsnummer», or just
  «ID» (counts for the event's kind) – `isIdAttribute(kind, name)` in serviceCall.ts; distinct) → their customers (`customersOfIds`: a record's «ID»,
  else its internal id; positions / transactions lead to their customer) → `assignJourney` with
  `event` (run `source { kind: "event", eventId, eventName }`, shown as «Event «…»»); customers with an active
  run are skipped, unknown numbers reported; result stored as `events.lastStart` (numbers, created, skipped,
  unknown ≤ 20) and shown in the detail. 409 without journey / call values / numbers. `?journey=ID`
  selects (older `?event=ID` links open the event's journey); default = first campaign.
  **Last service call** (`events.lastCall`, `EventCall` in db.ts): «Service jetzt aufrufen» in the event
  detail → `POST /api/events/ID/call` (editors, `callEventService`): GET to the trigger service without input
  values (`callService`; a «Mock» service answers random values), stored with time, user, URL, HTTP status,
  duration, error, the answer mapped onto the GET attributes (no sample data when unavailable) and the raw
  answer (≤ 20'000 characters); shown with `MappedTable` (exported from ServiceCallModal).
  A missing service / URL is stored as a failed call too (no 409).
  **No periodic calls yet** – the background timer (instrumentation + `eventTimer.ts`, `eventSchedule.ts`) was
  removed again on 2026-11-25 to be redone later; `updateFrequency` is stored but not acted on.
  **Mock IDs**: a «Mock» service's random answer fills text GET attributes (and list columns) named like an
  ID of the event's `idRef` (`isIdAttribute`, a plain «ID» included) with the «ID»s of real records of that
  kind (`sampleIds(kind)`, `$sample` of 25 among records with an ID; internal ids only when none has one;
  different per list row) – for events (by `idRef`) and Admin «Testen» (customer
  numbers), not for per-customer calls (step test, «Service» attributes).
  Only definitions so far – nothing asks the trigger services yet.
- **Table conditions** (level `table` «Tabelle», since 2026-12-03, `TableCondition` in src/lib/rules.ts): rows of a table
  attribute of the positions of a type, optional column filter (`{ column, op, value }`), «Anzahl Zeilen» or «Summe
  <num column>» compared – e.g. «Wertschriften mit ISIN … : Anzahl ≥ 1» (hält), «Summe Wert ≥ 500'000».
  `tableRowsPicked`; `RuleContext.tables` (attribute id → columns) and the positions' `tables` come with
  `loadRuleDataset`; deleted table / column → no rows. Editor: no level «Tabelle» of its own – a **Position** condition on
  a type with a table (only Wertschriftendepot) offers «Bedingung auf: die Positionen | Tabelle «Wertschriften» (Zeilen)»
  (`TargetSelect`; the table choice turns it into a `table` condition, `TableConditionFields`; the list badge says
  «Position»); position / trx filters don't offer tables.
- **Rules** (UI «Kunden Selektionen» / «Selektion», was «Regeln», managed in the Kundenanalyse; code, API
  `/api/rules` and collection `rules` keep the old name; `src/lib/rules.ts` pure + tested,
  `src/lib/server/rules.ts`): customer segments. A rule = `match` all | any
  over conditions on three levels – `customer` (Vorname, Nachname, Alter,
  Geburtsdatum, or `field: "attribute"` + `attrId` for a customer attribute), `position` (count of positions of a type, optional filter
  on a position attribute; `= 0` = «has none») and `trx` (count or sum of a
  num attribute over a type's transactions, optional attribute filter and
  «last N days» on a date attribute). Operators per value type
  (`OPERATORS_BY_TYPE`; dates also «zwischen» = `[from, to]`, inclusive, one end
  may be empty, checked by `rangeProblem`; any date value may be `TODAY`
  ("@heute") = the day the rule is evaluated, editor «Datum | heute»;
  «in den letzten / nächsten … Tagen» compare the date itself, the
  anniversary operators `anniversaryNext` / `anniversaryLast` («Jahrestag …»,
  e.g. birthdays) only day + month, 0–366 days, 29.2. → 28.2. in non-leap years); a missing value only matches «leer» / «ist nicht»;
  a filter on a deleted attribute matches nothing; a rule without conditions
  matches nobody. Evaluated in memory over all customers
  (`loadRuleDataset` once per request). API `/api/rules[/ID]` (list with
  `matchCount`), `/api/rules/ID/matches`, `POST /api/rules/preview` (unsaved
  rule, first 50). Rules only select customers so far – no actions.
  Service values are compared as «Service» attributes (below); the separate
  service conditions (level `service`, 2026-11) were removed again – `init`
  converts old ones once into conditions on «Service» customer attributes
  (`convertServiceConditions`, attribute created with the GET attribute's name).
- **Kundenanalyse und Selektionen** (top bar after «Kunden», page `/analysis`, editors and admins, since 2026-12-03;
  `AnalysisClient`) – **also home of the Kunden Selektionen** (the page `/rules` and its top bar item are gone, `/rules`
  redirects here; Logfile links point here): **left navigation «Kunden Selektionen»** (`SelectionsPanel`, side layout like
  the Kunden Journeys page, 340 px – `.side-layout-wide`): «Alle Kunden / eigene Bedingungen» (resets), then the saved
  Selektionen with their hits (share and description as tooltip), the one in the analysis highlighted; a click takes
  its conditions over into the analysis on the right – the card then shows the Selektion's **name as heading** (and its
  description; else «Kundenselektion»), changes are saved with «Selektion speichern» → «aktualisieren», and
  **«Selektion löschen»** deletes it (confirmation; the conditions stay as own conditions). No Selektion dialog any more (`RuleEditor` removed; RulesClient.tsx only
  holds the condition editor: `ConditionsEditor`, `describe`, `LEVELS`, `defaultCondition`). Right: heading, then below, in two columns, left the card «Kundenselektion» – the same condition editor as the Selektion dialog
  (`ConditionsEditor`, exported from RulesClient.tsx with `Lookup` / `defaultCondition`), optionally taken over from a
  saved Selektion; no conditions = all customers. Right «Ausgewählte Kunden»: count badge (of all, %) and horizontal bar
  charts of the other attributes – Alter (bands bis 24 … 65+), every customer attribute (list options / Ja-Nein /
  5 number ranges / years / top 8 texts + «Andere», «(leer)»), product types held (positions, multiple). Attributes a
  customer condition already filters on (Alter / Geburtsdatum, the attribute) are hidden. For every position type a «Position»
  condition names, a group «Position «Typ»» with that type's position attributes over the positions the selection
  picks – the selected customers' positions of the type that pass the condition's filter (`passes` from rules.ts; any
  of them when several conditions name the type) (shares of those positions, `Distribution.group` / `base`; none when they hold no such position, e.g.
  «hat keine»). Likewise a group «Transaktion «Typ»» per transaction type
  a «Transaktion» condition names: the selected customers' transactions of the type that pass a condition's filter and
  period (`trxPicked` from rules.ts) – and, when a position condition names the same type, only those of the picked
  positions (the dataset carries position `id` / transaction `positionId`). In both groups attributes every condition
  of the type filters on (filter attribute, period date) are hidden. Text attributes with nearly only different values (≥ 80 % distinct, ≥ 5 – IBANs, numbers) get no chart
  (`attributeDistribution` / `mostlyUnique` → `skipped`; the page leaves them out and names them in the footnote). `POST /api/analysis
  { match, conditions }` (`src/lib/server/analysis.ts`, buckets pure in `src/lib/analysis.ts`, tested), recalculated
  400 ms after each change; the analysis reads only (SKIP in changeLog.ts). **«Kunden anzeigen»** (next to «Ausgewählte Kunden»,
  `CustomerListModal`): the selected customers in a big dialog like the Kunden list – search, ID, names, birth date,
  customer attributes, source, «Details» (new tab), each opening to its positions / transactions
  (`CustomerPositionsPanel`, editable as on the Kunden list); `POST /api/analysis/customers { match, conditions }` (≤ 1000,
  `more`; not logged). **«Selektion speichern»** (`SaveSelectionModal`, needs ≥ 1
  condition): name + description → `POST /api/rules`; taken over from a saved Selektion → «aktualisieren» (`PUT
  /api/rules/ID`) or as a new one («(Kopie)»); afterwards it is the selected one in the list. A «Tabelle» condition adds a group
  «Tabelle «Wertschriften» (Typ)» with the table's columns over the rows it picks (selected customers, the picked
  positions when a position condition names the type, the column filter; a column every condition filters on is
  hidden; shares of those rows, `base.unit` «Zeilen»); position groups skip table attributes. Number ranges are
  rounded to the step's size.
- **«Service» attributes** (`service: { serviceId, attrId }` on customer,
  position and trx attributes; `src/lib/server/serviceSources.ts`,
  `serviceAttributes.ts`): the value comes from a simple GET attribute of a
  service (not a list); type and options are copied from it
  (`resolveAttributeSource`, kept in sync when the GET attribute changes; a GET
  attribute / service in use can't be deleted or become a list – 409). Input
  `sourcedAttributeInput`; Admin: attribute type «Service» in `AttributesModal`
  (`allowService`, «Werte aktualisieren» per attribute → `POST
  /api/service-attributes/refresh { kind, attrId }`, admins). Values are
  **stored** like normal values (`customers.attributes`, `values` of positions /
  transactions) plus `serviceFetched[attrId] = { at, error }`; rules,
  placeholders and lists read the stored value. Fetched again when the record
  is saved (customer POST/PATCH, position / transaction POST/PUT) and by
  «Service-Werte aktualisieren» on the customer page (`POST
  /api/customers/ID/refresh-services`, customer + positions + transactions)
  and «Daten aktualisieren» on the Kunden list (`POST
  /api/customers/refresh-services { customerIds? }` → `refreshCustomers`: all
  customers, or the ones shown while searching, with positions and
  transactions, one run; editors).
  PUT values by name: transaction → its position → customer (Vorname,
  Nachname, Geburtsdatum, Alter, customer attributes). Unavailable / no URL /
  error → stored value kept, error noted (never sample data); answer without
  the attribute → value removed. One call per service + PUT values per run,
  8 at a time; after the first unavailable answer the service isn't called
  again in that run. In forms the field is read-only (`AttributeFields`
  `fetched`); the form sends it back, the refresh after saving overwrites it.
  Tables (Kunden list: one column per customer attribute; position and
  transaction tables) use `AttrHeader` / `AttrCell` (AttributeFields.tsx):
  service attributes marked ⚡, source / fetch time / error as tooltip, each
  value tagged «echt» or «Mock» (`serviceFetched[attrId].mock` – set when a
  value is fetched; a failed fetch keeps the stored value and its flag, as the
  metadata is written field by field).
- **Homepage** (`/`, `src/app/page.tsx`): logged out the public landing page
  (`src/components/home/Landing.tsx`, German, «Du»: hero with an animated
  customers → Selektion → Journey graphic, `StatsStrip` with live counts from
  `homeStats()` counting up, the areas (since 2026-12-03) Kunden & Daten / Kundenanalyse & Selektionen /
  Journey-Definition / Kunden Journeys / Customizing (Administration, incl. Services) with illustrated mini views – **fictional example data
  only, never real customers** –, steps, benefits, FAQ, security); logged in the
  start page (`AppHome`): greeting, the «Heute» panel (`today()` in
  `src/lib/server/home.ts`: active KundenJourneys, open steps, steps with a data
  error, records whose last service fetch failed, the five most urgent runs –
  data errors first – linking to `/customer-journeys?journey=…`) and tiles
  (Journeys / Services / Administration for admins). Pending users go to
  `/pending`. Landing texts on login / security follow the login mode
  (`authMode` prop). Styles: `.hp-*` in globals.css; icons `HomeIcon` (nexusEAM style).
  **Impressum / Datenschutz** (`/impressum`, `#datenschutz`, public, German):
  publisher as in nexusEAM / nexusAd; `PROCESSORS` must match the hosting
  (Vercel fra1, Atlas Frankfurt, Brevo for SMTP). `SiteFooter` (root layout)
  links both on every page.
  Keep the landing texts in step with what the app really does (e.g. nothing is
  mailed automatically yet).
- **DB cache**: only the connection is cached on `globalThis`; collections and
  indexes are rebuilt after a hot reload (no dev server restart for new ones).

- **KundenJourneys** (UI label «Kunden Journeys» in the top bar, start page tile and page title (the first side panel is headed «Kampagnen») – «KundenJourneys (Kampagnen)» 2026-11-24/25; running text keeps «KundenJourneys»; journeys of customers; `customerJourneys` +
  `customerJourneySteps`, `src/lib/server/customerJourneys.ts`, page
  `/customer-journeys` in the top bar, editors and admins): assigning a journey
  (to chosen customers, or all customers matching a Kunden Selektion –
  `source` keeps which) creates a run per customer and **copies** the
  template steps (`template` = content at assignment; later template edits
  don't change running journeys). One **active** run per customer and journey
  (partial unique index); others are skipped. Step status
  (`src/lib/stepStatus.ts`, dropdown per step): unfinished `proposal`
  Vorschlag (new steps) | `ready` Bereit zur Ausführung | `suspended` Ausgesetzt,
  finished `done` Erledigt | `skipped` Übersprungen (until 2026-11-23 «open» –
  `init` converts it to `proposal` once, `convertOpenSteps`); «done» renders
  the content for the customer via `previewStep` (placeholders, services) and
  keeps it with `unfilled` placeholders, any other status drops it. Run
  status follows the steps: all finished → done, reopened → active; cancelled
  runs are locked until reactivated. API `/api/customer-journeys[/ID]`
  (GET ?journeyId&status&customerId&q, POST assign, PATCH {status}, DELETE)
  and `/api/customer-journeys/ID/steps/SID` (PATCH {status, note?});
  `POST …/steps/SID/test` renders the step for the run's customer without
  changing it («Testen», result view `StepPreviewResult` shared with the
  journey step test); `GET /api/customer-journeys/summary` = runs per journey
  and status. Page: journeys as a left navigation (`.side-nav`, counts
  active / total), the selected one (`?journey=ID`) on the right with
  «Kunden zuweisen» and its runs.
  **Data check** («Daten prüfen» on the page, `POST /api/customer-journeys/check
  { journeyId | customerJourneyId }`, `checkData`): renders the **unfinished** steps (Vorschlag, bereit, ausgesetzt)
  of the active runs for their customer and sets the step's `dataStatus`
  (unchecked | ok | error = «Datenfehler») with `dataProblems` (placeholders
  without a value, service errors; sample data counts as ok). Services are
  called once per customer (`ServiceCache` in stepPreview.ts). Marking a step
  done sets it the same way. Runs carry `dataErrors` (shown in the list).
  **Customer feedback** (relation `customerFeedbacks`, per step):
  `feedback` (required, ≤ 200), `feedbackComment` (≤ 2000), `feedbackRating`
  (1–5 or null). API `…/steps/SID/feedbacks[/FID]` (GET, POST, PUT, DELETE;
  editors); step views carry `feedbacks`, shown in the step overview
  (column «Feedback», «+ Feedback»).
  **Feedback Mgt** (first side panel on the KundenJourneys page, above Kampagnen / Events, since 2026-12-02, `?feedback=positive|negative`):
  «Positiv» / «Negativ» (counts) → `FeedbackMgt.tsx`: all given feedbacks, newest first (by `updatedAt`), with
  rating, comment, customer, who gave it (user / «Kunde (Feedback-Link)» / «Aktion «…»») and the KundenJourney
  (journey name → opens the journey with all statuses, the run expanded and highlighted; step «Schritt n · Aktion»,
  run status). `GET /api/customer-journeys/feedbacks?polarity&limit` (editors, `src/lib/server/feedbackMgt.ts`).
  Positive / negative by `feedbackPolarity` (src/lib/feedbackOptions.ts, tested): the meaning of the template step's
  option the feedback names (case-insensitive; Lead / Chance / Interesse positive, Kein Interesse (aktuell) negative,
  Indifferent neither), else the rating (4–5 positive, 1–2 negative); the rest is listed nowhere (count shown).
  Classified in memory over all feedbacks. Run list column **«Feedbacks»**: badges ▲ positive / ▼ negative = the
  customer's feedbacks over **all** of their KundenJourneys (`feedbackCounts` on `CustomerJourneyView`,
  `feedbackCountsByCustomer`; refreshed when a feedback is saved / deleted in the run) → `CustomerFeedbacksModal`
  (two columns Positiv / Negativ, `GET /api/customer-journeys/feedbacks?customerId=ID` → `customerFeedbackLists`;
  the journey name opens that run). Deleted with the run / customer. A journey
  template in use can't be deleted (409); deleting a customer deletes its runs.

## Not yet

List results in rules, actions linked to rules, automatic step execution
(KundenJourney steps are marked done by hand), KundenJourneys on the
customer detail page, choosing a feedback option when recording a customer
feedback, Kunden Selektion as a condition, blocks inside blocks, blocking too long contents, sending without a click (scheduled «Ausführen»), signing the
requests to action URLs, API keys for anything but setting feedback, periodic calls of the events' trigger services (by `updateFrequency`) and starting event journeys automatically.
