# nexusMAUT

Marketing-Automation für die nexus-Anwendungen – live auf <https://nexus-maut.vercel.app>.

- **Kunden** mit Produkten, Positionen, Transaktionen und eigenen Attributen; jeder Datensatz
  kann eine eindeutige **ID** haben (z.B. Kundennummer, aus dem Upload übernommen);
  «Service»-Attribute holen Werte aus anderen Systemen (mit Mock-Schalter).
- **Tabellen in Positionen:** ein Positionsattribut kann eine Tabelle mit eigenen Spalten sein –
  z.B. die **Wertschriften eines Depots** (Titel, ISIN, Anzahl, Kurs, Wert); Kauf und Verkauf sind
  die Transaktionen des Depots. Erfassen im Positionsdialog, Upload als Blatt «Tabellen»,
  Platzhalter `{{#Position.depot.Wertschriften}} … {{/…}}`, `Summe(Wert)`.
- **Kundenanalyse und Selektionen:** links die Kunden Selektionen (anklicken lädt sie), rechts die
  Bedingungen und die Analyse – Anzahl und Balkengrafiken zu Alter, Kundenattributen, Produkten
  und den gewählten Positionen, Transaktionen oder Wertschriften; «Kunden anzeigen» listet die
  Kunden mit Positionen und Transaktionen, «Selektion speichern» / «Selektion löschen».
  Bedingungen über Kunde, Positionen, Transaktionen und Tabellenzeilen (z.B. «hält ISIN …»,
  «Summe Wert ≥ 500'000»; bei Depots unter «Bedingung auf»).
- **Journeys** sind Folgen von Schritten: Aktion, Inhalt mit Platzhaltern und
  **Feedback-Optionen** (Lead, Chance, Interesse, Indifferent, Kein Interesse aktuell,
  Kein Interesse).
- **Inhalte formatieren:** Fett, Kursiv, Titel, Listen, Links und Trennlinien (Markdown) mit
  Werkzeugleiste und Vorschau – pro Aktion «Formatiert» oder «Nur Text», optional mit
  Zeichengrenze (z.B. 160 für SMS).
- **Bedingungen im Inhalt:** `{{#Wenn Kunde.Anrede = "Frau"}} … {{#Sonst}} … {{/Wenn}}` –
  z.B. Anrede nach Geschlecht oder ein Absatz nur für Hypothekarkunden; per Dialog einfügbar,
  «Testen» zeigt, welche Bedingung zutraf.
- **Textbausteine** (Administration): wiederverwendbare Teile wie Anrede, Signatur oder
  rechtlicher Hinweis, im Schritt als `{{Baustein.code}}` – mit Platzhaltern, Bedingungen
  und Formatierung; Änderungen gelten sofort für alle offenen Schritte, für «Nur Text»-Aktionen
  ohne Formatierung.
- **Journeys** sind vom Typ **Kampagne** (Kunden werden per Selektion oder einzeln zugewiesen)
  oder **Event** (gestartet von einem Event).
- **Kunden Journeys** begleiten jeden Kunden: Status pro Schritt (Vorschlag, Bereit zur
  Ausführung, Ausgesetzt, Erledigt, Übersprungen), «Daten prüfen», Kundenfeedback,
  **«Ausführen»** sendet die bereiten Schritte an das System der Aktion.
- **Feedback direkt vom Kunden:** pro Journey-Schritt «Feedback durch nexus verarbeiten» – sonst
  verarbeitet das Zielsystem das Feedback. Ist es an, hat jeder Schritt einer Kunden Journey einen
  signierten Link auf eine öffentliche Seite (ohne Anmeldung): Inhalt, Antwortmöglichkeiten als
  Knöpfe, Kommentar, Bewertung 1–5 und «Feedback senden». «Schritt testen» zeigt die
  Antwortmöglichkeiten als Vorschau.
- **Feedback Mgt – Kundenpotenziale ausschöpfen** (Kunden Journeys, erstes Feld links): «Positiv»
  (Lead, Chance, Interesse) und «Negativ» (Kein Interesse (aktuell)) – alle Feedbacks, das neueste
  zuerst, mit Kunde, Kommentar, Sternen und Link zur KundenJourney; ohne passende Option zählt die
  Bewertung (4–5 / 1–2). Spalte «Feedbacks» (▲ / ▼) pro Kunde über alle seine KundenJourneys, ein
  Klick zeigt alle Antworten in zwei Spalten.
- **Branding** (Administration): Firmenname, Schrift, Kopf- und Fusszeile, Primär- und
  Sekundärfarbe – mit Live-Vorschau; die Feedback-Seite erscheint in diesem Branding.
- **Events**: Ereignisse mit Trigger-Service, Aktualisierung, ID-Bezug (Kunde, Position
  oder Transaktion) und Event-Journey; «Service jetzt aufrufen» zeigt den letzten Aufruf,
  «Journeys starten» startet die Journey für die genannten Kunden. Im Mock-Modus liefert der
  Trigger-Service echte IDs. Regelmässiges automatisches Abfragen folgt später.
- **Logfile** (Administration): jede Änderung mit wer, wann, was – angelegt, geändert
  (Feld: vorher → nachher) oder gelöscht, dazu «Ausführen», «Daten prüfen», Uploads;
  Passwörter und Schlüssel nie im Klartext. Filter nach Bereich, Benutzer, Aktion, Zeitraum.
- **Data Management:** Initial Upload von Kunden, Positionen und Transaktionen aus CSV,
  Excel oder JSON (Test, Quellname, Fortschritt, frühere Uploads löschen); jeder Datensatz
  zeigt seine Quelle (Upload oder «Manuell»).
- **Anmeldung** mit E-Mail und Passwort (Standard) oder über **nexusIdentity**
  (OpenID Connect) – umschaltbar unter Administration → Anmeldung.

UI auf Deutsch, Code auf Englisch. Details zu Architektur und Entscheidungen: [CLAUDE.md](CLAUDE.md).

## Entwicklung

```bash
npm install
cp .env.example .env.local   # Werte eintragen, siehe unten
npm run dev -- -p 3006       # http://localhost:3006
npm run lint && npm run typecheck && npm test
```

**Achtung:** `.env.local` zeigt derzeit auf die **produktive** Datenbank (MongoDB Atlas,
`nexus-maut`). Alles, was lokal gespeichert wird, ist sofort live. Für Tests eine eigene
Datenbank verwenden (z.B. die lokale MongoDB auf Port 27019).

Die erste Person, die sich registriert bzw. anmeldet, wird Admin; alle weiteren warten,
bis ein Admin ihnen unter **Administration → Benutzer** eine Rolle gibt.

Nützliche Skripte:

| Befehl | Zweck |
|---|---|
| `npm run sample:create` / `sample:remove` | 100 Beispielkunden anlegen / wieder entfernen |
| `npm run admin:grant -- name@example.ch` | eine angemeldete Person zum Admin machen |
| `npm run auth:mode -- local\|nexusIdentity` | Anmeldeart im Notfall umstellen |
| `npm run attributes:age` | Alter jedes Kunden ins Kundenattribut «Alter» kopieren |
| `npm run samples:upload` | 250 fiktive Kunden als Upload-Quellen (CSV, Excel, JSON) in `samples/upload` |

## Umgebungsvariablen

| Variable | Bedeutung |
|---|---|
| `MONGODB_URI`, `MONGODB_DB` | Datenbank (`nexus-maut`) |
| `APP_URL` | öffentliche URL ohne `/` am Ende – in Produktion Pflicht |
| `SECRET_KEY` | `openssl rand -base64 32`; verschlüsselt das in der Administration gespeicherte SMTP-Passwort – nicht mehr ändern |
| `AUTH_MODE` | `local` (Standard) oder `nexusIdentity`, solange in der Administration nichts gespeichert ist |
| `NEXUS_ISSUER`, `NEXUS_CLIENT_ID`, `NEXUS_CLIENT_SECRET` | nur für die Anmeldung über nexusIdentity |
| `NEXUS_POST_LOGOUT_URI` | optional, falls die in nexusIdentity registrierte Post-Logout-URI von `APP_URL` abweicht |
| `NODE_MAILER_*` | SMTP (z.B. Brevo) für «Passwort vergessen» und die Testmail; ohne SMTP erscheinen Mails in der Entwicklung in der Konsole |

Für nexusIdentity dort eine *vertrauliche* Anwendung anlegen mit Redirect-URI
`APP_URL/auth/callback` und Post-Logout-URI `APP_URL` (genau so, ohne `/`).

## Schnittstellen für andere Systeme

- **Aktion ausführen:** «Ausführen» sendet pro Schritt ein `POST` mit JSON (Inhalt für den
  Kunden als `content`, bei formatierten Aktionen zusätzlich als HTML in `contentHtml`,
  `contentFormat`, Kunde, Feedback-Optionen, `feedbackUrl`) an die URL der Aktion. Antwort 2xx →
  Schritt erledigt. Das genaue Format zeigt «API» bei jedem Schritt.
- **Feedback zurückmelden:** `POST {feedbackUrl}` mit
  `{ "feedback": "…", "feedbackComment": "", "feedbackRating": null }` und
  `Authorization: Bearer nxm_…` – den API-Schlüssel der Aktion erzeugt ein Admin unter
  **Administration → Aktionen** (wird nur einmal angezeigt). Ein Schlüssel gilt nur für
  Schritte seiner Aktion.
- **Feedback-Seite für Kunden:** bei Schritten mit «Feedback durch nexus verarbeiten»
  `/feedback/<token>` (Link in den Kunden Journeys); das Formular sendet `POST /api/feedback/<token>`
  ohne Anmeldung. Ein Feedback pro Schritt, erneutes Senden ersetzt es.

## Verkaufspräsentation

[`nexusMAUT-Uebersicht.pptx`](nexusMAUT-Uebersicht.pptx) – 27 Folien auf Deutsch, erzeugt mit
`node scripts/deck/build-deck.cjs`. Die Screenshots stammen aus einer Demo-Datenbank mit
fiktiven Kunden, nie aus den produktiven Daten (Ablauf in [CLAUDE.md](CLAUDE.md)).

## Produktion

Vercel-Projekt `nexus-maut` (Region `fra1`), Deployment bei jedem Push auf `main`.
Impressum und Datenschutz: `/impressum` (Link im Fuss jeder Seite).
Datenbank: MongoDB Atlas (Network Access `0.0.0.0/0`). Umgebungsvariablen wie oben.
