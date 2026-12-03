import Link from "next/link";
import type { HomeStats } from "@/lib/server/home";
import { HomeIcon, type HomeIconName } from "./HomeIcon";
import { StatsStrip } from "./StatsStrip";

// Public homepage (logged out). Keep the texts in step with what the app really
// does (CLAUDE.md describes it) – no promises of features that don't exist yet
// (e.g. steps are marked done by hand, nothing is mailed automatically).
// The illustrations are drawn here with fictional example data – never real customers.

type Feature = { icon: HomeIconName; text: string };
type Area = { id: string; label: string; title: string; lead: string; features: Feature[]; visual: React.ReactNode };

const AREAS: Area[] = [
  {
    id: "kunden",
    label: "Kunden & Daten",
    title: "Jeder Kunde mit allem, was zählt",
    lead: "Stammdaten, Produkte, Positionen und Transaktionen an einem Ort – im Datenmodell, das Du selbst festlegst, und mit Werten direkt aus Deinen Systemen.",
    features: [
      { icon: "users", text: "Kundenübersicht als Akkordeon: Kunde → Positionen → Transaktionen, alles direkt bearbeitbar – mit Suche nach Name oder Kundennummer" },
      { icon: "layers", text: "Positionen und Transaktionen pro Produkttyp mit eigenen Attributen: Text, Zahl, Datum, Ja/Nein, Auswahlliste" },
      { icon: "coins", text: "Tabellen in Positionen – z.B. die Wertschriften eines Depots mit Titel, ISIN, Anzahl, Kurs und Wert; Kauf und Verkauf sind die Transaktionen des Depots" },
      { icon: "bolt", text: "Service-Attribute: Werte wie die Bonität kommen aus einem anderen System – gespeichert, als «echt» oder «Mock» markiert, auf Knopfdruck aktualisiert" },
      { icon: "key", text: "Eindeutige IDs: Kunden-, Positions- und Transaktionsnummern aus dem Kernsystem" },
      { icon: "server", text: "Upload als CSV, Excel oder JSON – «Test» zeigt jeden Fehler mit Tabelle und Zeile, bevor etwas gespeichert wird; jeder Datensatz zeigt seine Quelle" },
    ],
    visual: <CustomerVisual />,
  },
  {
    id: "analyse",
    label: "Kundenanalyse & Selektionen",
    title: "Die richtige Zielgruppe – und wer dahintersteckt",
    lead: "Lege Bedingungen fest und sieh sofort, wie viele Kunden es trifft und wie sie sich auf Alter, Merkmale, Produkte und Wertschriften verteilen. Passt die Auswahl, speicherst Du sie als Kunden Selektion.",
    features: [
      { icon: "filter", text: "Bedingungen auf Kunde, Positionen, Transaktionen und die Wertschriften im Depot – alle oder mindestens eine erfüllt" },
      { icon: "calendar", text: "Zeiträume, «heute» und Jahrestage – z.B. Geburtstag in den nächsten 14 Tagen oder Hypothek läuft im nächsten halben Jahr ab" },
      { icon: "coins", text: "Anzahl und Summen: Kartenumsatz der letzten 90 Tage ≥ 1'000, «hält Nestlé-Aktien», Summe Wert im Depot ≥ 500'000" },
      { icon: "eye", text: "Balkengrafiken zu jeder Auswahl – auch für die gewählten Positionen, Transaktionen und Wertschriften; Merkmale, nach denen gefiltert wird, bleiben ausgeblendet" },
      { icon: "users", text: "«Kunden anzeigen»: die Kunden der Auswahl mit ihren Positionen und Transaktionen" },
      { icon: "check", text: "Links alle gespeicherten Selektionen: anklicken, anpassen, «Selektion speichern» oder «Selektion löschen»" },
    ],
    visual: <AnalysisVisual />,
  },
  {
    id: "journeys",
    label: "Journey-Definition",
    title: "Abläufe mit persönlichem Inhalt",
    lead: "Eine Journey ist eine Folge von Schritten – jeder mit einer Aktion, einem Inhalt voller Platzhalter und den Antworten, die ein Kunde geben kann.",
    features: [
      { icon: "route", text: "Zwei Arten: Kampagnen (einer Selektion oder einzelnen Kunden zugewiesen) und Event-Journeys (von einem Ereignis gestartet)" },
      { icon: "steps", text: "Schritte in fester Reihenfolge, jeder mit einer Aktion – Brief, Anruf, Termin, SMS" },
      { icon: "braces", text: "Platzhalter für Kunde, Produkte, Positionen, Transaktionen und Services – Listen und Wertschriften mit Anzahl, Summe und Wiederholblock pro Zeile" },
      { icon: "filter", text: "Bedingungen im Inhalt: «Sehr geehrte Frau» oder «Herr», ein Absatz nur für grosse Depots – per Dialog eingefügt" },
      { icon: "layers", text: "Textbausteine für Anrede, Signatur oder Rechtliches – einmal pflegen, in allen offenen Schritten aktuell" },
      { icon: "sliders", text: "Formatieren mit Werkzeugleiste und Vorschau – pro Aktion auch «Nur Text», z.B. SMS mit 160 Zeichen" },
      { icon: "message", text: "Feedback-Optionen pro Schritt, eingestuft von Lead und Chance über Interesse bis Kein Interesse – auf Wunsch beantwortet der Kunde selbst" },
      { icon: "check", text: "«Testen»: der Inhalt, aufbereitet für einen echten Kunden – welche Bedingung zutraf, welche Werte fehlen" },
    ],
    visual: <JourneyVisual />,
  },
  {
    id: "kundenjourneys",
    label: "Kunden Journeys",
    title: "Jeden Kunden begleiten – und Potenziale ausschöpfen",
    lead: "Weise eine Journey einer Selektion oder einzelnen Kunden zu, führe die Schritte aus und sieh, wer geantwortet hat – und wo das nächste Geschäft wartet.",
    features: [
      { icon: "route", text: "Zuweisen per Selektion oder einzeln – wer die Journey schon aktiv hat, wird übersprungen; Events starten ihre Journey für die gemeldeten Kunden" },
      { icon: "checklist", text: "Status pro Schritt: Vorschlag, Bereit zur Ausführung, Ausgesetzt, Erledigt, Übersprungen – mit Fortschritt pro Kunde" },
      { icon: "alert", text: "«Daten prüfen» findet Schritte, denen Daten fehlen – markiert als «Datenfehler» mit der genauen Ursache" },
      { icon: "send", text: "«Ausführen» übergibt alle bereiten Schritte nach Bestätigung an das System ihrer Aktion – Druckerei, Kundencenter, Versand" },
      { icon: "message", text: "Feedback vom Zielsystem (API-Schlüssel pro Aktion) oder direkt vom Kunden über einen signierten Link – auf einer Seite in Deinem Branding" },
      { icon: "star", text: "Feedback Mgt: alle positiven Antworten (Lead, Chance, Interesse) und alle Absagen auf einen Blick, das Neueste zuerst" },
      { icon: "users", text: "▲ / ▼ bei jedem Kunden: seine Antworten über alle Journeys – ein Klick zeigt sie in zwei Spalten" },
    ],
    visual: <RunVisual />,
  },
  {
    id: "customizing",
    label: "Customizing",
    title: "Dein Modell, Deine Systeme – ohne Programmierung",
    lead: "In der Administration richtest Du alles ein, was nexusMAUT kennt: Datenmodell, Schnittstellen, Aktionen, Texte und Erscheinungsbild.",
    features: [
      { icon: "sliders", text: "Kundenattribute, Produkt- und Dienstleistungstypen mit Positions-, Transaktions- und Tabellenattributen, Wertelisten" },
      { icon: "server", text: "Services mit PUT- und GET-Attributen, Antworten auch als Liste – testen direkt in der Administration, Mock-Schalter bis die Schnittstelle steht" },
      { icon: "send", text: "Aktionen mit Adresse, Inhaltsformat (formatiert oder Nur Text), Zeichengrenze und API-Schlüssel für das Feedback" },
      { icon: "bolt", text: "Events mit Trigger-Service, Aktualisierung und ID-Bezug (Kunde, Position, Transaktion)" },
      { icon: "layers", text: "Textbausteine und Branding: Schrift, Farben, Kopf- und Fusszeile für die Feedback-Seite" },
      { icon: "users", text: "Benutzer und Rollen, Anmeldung (eigene oder nexusIdentity), E-Mail-Versand" },
      { icon: "checklist", text: "Data Management für Uploads und das Logfile: jede Änderung mit wer, wann, vorher und nachher" },
    ],
    visual: <CustomizingVisual />,
  },
];

type AuthMode = "nexusIdentity" | "local";

const STEPS = (mode: AuthMode): { title: string; text: string }[] => [
  mode === "local"
    ? { title: "Anmelden", text: "Mit E-Mail und Passwort. Eine Administratorin oder ein Administrator gibt Dir eine Rolle." }
    : { title: "Anmelden", text: "Mit Deinem nexusIdentity-Konto. Eine Administratorin oder ein Administrator gibt Dir eine Rolle." },
  { title: "Einrichten und Daten laden", text: "Im Customizing Attribute, Produkttypen, Services und Aktionen festlegen; Kunden mit Positionen und Transaktionen hochladen." },
  { title: "Zielgruppe analysieren", text: "Bedingungen festlegen, die Verteilung prüfen und als Kunden Selektion speichern." },
  { title: "Journey definieren", text: "Schritte mit Aktion, Inhalt und Feedback-Optionen anlegen – und für einen echten Kunden testen." },
  { title: "Begleiten und nachfassen", text: "Die Journey zuweisen, ausführen und im Feedback Mgt sehen, wo das nächste Geschäft wartet." },
];

const BENEFITS: { icon: HomeIconName; title: string; text: string }[] = [
  { icon: "layers", title: "Schlank", text: "Keine monatelange Einführung: Kunden, Selektionen und Journeys – und Du legst los." },
  { icon: "eye", title: "Zielgruppen verstehen", text: "Jede Auswahl mit Grafiken: wer gehört dazu, wie verteilen sich Alter, Produkte und Wertschriften." },
  { icon: "star", title: "Potenziale ausschöpfen", text: "Jede Antwort wird zur Chance: Leads und Chancen auf einer Liste, Absagen respektiert." },
  { icon: "sliders", title: "Dein Datenmodell", text: "Attribute, Wertelisten, Produkt- und Servicetypen – alles in der Administration anpassbar, ohne Code." },
  { icon: "bolt", title: "Daten, wo sie entstehen", text: "Services holen Werte aus Deinen Systemen statt sie abzutippen – mit Mock, bis die Schnittstelle bereit ist." },
  { icon: "users", title: "Klare Rollen", text: "Editoren arbeiten mit Kunden und Journeys, Administratoren richten das Modell ein." },
];

const FAQ = (mode: AuthMode): { q: string; a: string }[] => [
  {
    q: "Wie melde ich mich an?",
    a:
      mode === "local"
        ? "Mit E-Mail und Passwort direkt bei nexusMAUT; Passwörter werden nur als scrypt-Hash gespeichert, ein vergessenes setzt Du per E-Mail-Link neu. Alternativ kann die Administration auf nexusIdentity umstellen, den gemeinsamen Login der nexus-Apps. Die erste Person wird Administrator; alle weiteren warten, bis ein Administrator ihnen eine Rolle gibt."
        : "Über nexusIdentity, den gemeinsamen Login der nexus-Apps (Single Sign-on). Alternativ kann die Administration die eigene Anmeldung mit E-Mail und Passwort einschalten. Die erste Person, die sich anmeldet, wird Administrator; alle weiteren warten, bis ein Administrator ihnen eine Rolle gibt.",
  },
  {
    q: "Wer darf was?",
    a: "Editoren verwalten Kunden, Positionen, Transaktionen, Kunden Selektionen und KundenJourneys und nutzen die Kundenanalyse. Administratoren richten zusätzlich das Customizing ein – Attribute, Wertelisten, Aktionen, Services, Events, Textbausteine, Branding, Journeys und E-Mail –, laden Daten hoch und vergeben die Rollen. Die Rechte werden bei jeder Anfrage auf dem Server geprüft.",
  },
  {
    q: "Verschickt nexusMAUT selbst E-Mails an Kunden?",
    a: "Nicht selbst. «Ausführen» übergibt die Schritte «Bereit zur Ausführung» – mit dem für den Kunden aufbereiteten Inhalt – an das System der jeweiligen Aktion (z.B. Versand, Druck, Callcenter), das sich darum kümmert und das Feedback zurückmeldet. Schritte lassen sich auch von Hand als erledigt markieren. Die E-Mail-Einstellungen in der Administration dienen bisher dem Test-Versand und den Passwort-Links.",
  },
  {
    q: "Was sind Platzhalter?",
    a: "Stellen im Inhalt eines Schritts wie {{Kunde.Vorname}}, {{Position.konto.Saldo}} oder {{Service.Saldo.Betrag}}, die für jeden Kunden mit seinen Daten gefüllt werden. Listen aus Services und Tabellen wie die Wertschriften eines Depots lassen sich zählen, summieren oder als Block pro Zeile wiederholen – z.B. {{#Position.depot.Wertschriften}} … {{/Position.depot.Wertschriften}}.",
  },
  {
    q: "Wie bildet nexusMAUT Depots ab?",
    a: "Als Position vom Typ Wertschriftendepot mit einer Tabelle «Wertschriften» (Titel, ISIN, Anzahl, Kurs, Wert); Käufe und Verkäufe sind die Transaktionen des Depots. Selektionen können auf die Wertschriften zugreifen – z.B. «hält ISIN …» oder «Summe Wert ≥ 500'000» – und Inhalte listen sie Zeile für Zeile auf. Tabellen lassen sich im Customizing für jeden Produkttyp definieren.",
  },
  {
    q: "Was kann ich im Customizing anpassen?",
    a: "Fast alles, was nexusMAUT kennt: Kundenattribute, Produkt- und Dienstleistungstypen mit ihren Positions-, Transaktions- und Tabellenattributen, Wertelisten, Aktionen, Services, Events, Textbausteine, das Branding der Feedback-Seite, Benutzer und Rollen, die Anmeldung und den E-Mail-Versand – ohne Programmierung. Jede Änderung landet im Logfile.",
  },
  {
    q: "Was passiert, wenn ein Service nicht erreichbar ist?",
    a: "Gespeicherte Werte bleiben, der Fehler wird beim Datensatz vermerkt und in den Listen angezeigt. Beim Testen siehst Du stattdessen Beispieldaten – klar als solche markiert.",
  },
  {
    q: "Was ist der Mock-Schalter?",
    a: "Ein Schalter pro Service: Ist er an, wird der Service nicht aufgerufen, sondern liefert Zufallswerte passend zu seinen GET-Attributen. So kannst Du Selektionen und Journeys schon ausprobieren, bevor die Schnittstelle steht. Mock-Werte sind überall als «Mock» markiert.",
  },
  {
    q: "Was sind Feedback-Optionen?",
    a: "Die Antworten, die ein Kunde auf einen Schritt geben kann, z.B. «Termin vereinbart» (Lead), «Bitte Offerte senden» (Chance), «Rückruf in einem halben Jahr» (Kein Interesse aktuell) oder «Nein danke» (Kein Interesse). Du legst sie pro Journey-Schritt fest; in den KundenJourneys stehen sie neben dem erfassten Feedback, und «API» zeigt die Anfrage, mit der ein Feedback gesetzt wird.",
  },
  {
    q: "Kann der Kunde sein Feedback selbst geben?",
    a: "Ja. Ist bei einem Journey-Schritt «Feedback durch nexus verarbeiten» eingeschaltet, hat jeder Schritt einer KundenJourney einen eigenen Feedback-Link. Die Seite zeigt den Inhalt für den Kunden, seine Antwortmöglichkeiten, ein Kommentarfeld und eine Bewertung von 1 bis 5 – im Erscheinungsbild aus Administration → Branding (Schrift, Farben, Kopf- und Fusszeile). Eine Anmeldung braucht der Kunde nicht; der Link ist nicht erratbar.",
  },
  {
    q: "Was zeigt die Kundenanalyse?",
    a: "Unter «Kundenanalyse und Selektionen» wählst Du Kunden wie in einer Selektion aus – oder klickst links eine gespeicherte Selektion an. Rechts siehst Du die Anzahl und Balkengrafiken: Alter, Kundenattribute, Produkte und – je nach Bedingung – die Werte der gewählten Positionen, Transaktionen oder Wertschriften. «Kunden anzeigen» listet die Kunden mit ihren Positionen und Transaktionen; «Selektion speichern» legt die Auswahl als Kunden Selektion ab.",
  },
  {
    q: "Wie sehe ich, bei welchen Kunden Potenzial liegt?",
    a: "Im Bereich Kunden Journeys unter «Feedback Mgt»: «Positiv» zeigt alle Antworten mit der Bedeutung Lead, Chance oder Interesse, «Negativ» die Absagen – jeweils das Neueste zuerst, mit Kunde, Kommentar, Sternen und der KundenJourney, zu der ein Klick führt. Nennt ein Feedback keine Antwortmöglichkeit des Schritts, zählt die Bewertung (4–5 Sterne positiv, 1–2 negativ). In jeder Liste der KundenJourneys zeigen ▲ und ▼, wie ein Kunde über alle seine Journeys geantwortet hat – ein Klick öffnet alle Antworten in zwei Spalten.",
  },
  {
    q: "Wie kommen meine Daten in nexusMAUT?",
    a: "Von Hand erfassen oder unter Administration → Data Management als CSV, Excel oder JSON hochladen. «Test» zeigt vorher alle Fehler mit Tabelle und Zeile; Kunden-, Positions- und Transaktionsnummern werden zur eindeutigen ID. Jeder Upload trägt einen Namen, seine Daten lassen sich später gezielt wieder löschen.",
  },
  {
    q: "Was sind Events?",
    a: "Ereignisse, die ein anderes System meldet – etwa auslaufende Hypotheken. Ein Trigger-Service liefert die IDs der betroffenen Kunden, Positionen oder Transaktionen; «Journeys starten» weist den zugehörigen Kunden die Journey des Events zu. Noch geschieht das auf Knopfdruck, nicht automatisch.",
  },
  {
    q: "Was prüft «Daten prüfen»?",
    a: "Ob für die offenen Schritte aller aktiven KundenJourneys einer Journey alle Daten vorhanden sind: Platzhalter ohne Wert oder Service-Fehler machen den Schritt zum «Datenfehler», mit der genauen Ursache.",
  },
];

const SECURITY = (mode: AuthMode): { icon: HomeIconName; title: string; text: string }[] => [
  mode === "local"
    ? { icon: "key", title: "Eigene Anmeldung", text: "Passwörter nur als scrypt-Hash, Links zum Zurücksetzen einmalig und 60 Minuten gültig, nach 10 Fehlversuchen 15 Minuten Pause." }
    : { icon: "key", title: "Single Sign-on", text: "Anmeldung über nexusIdentity mit OpenID Connect (Authorization Code + PKCE) – hier werden keine Passwörter gespeichert." },
  {
    icon: "user",
    title: "Sichere Sitzungen",
    text:
      mode === "local"
        ? "Ein Cookie, das Skripte nicht lesen können; gespeichert wird nur sein Hash. Ein neues Passwort meldet alle anderen Geräte ab."
        : "Ein Cookie, das Skripte nicht lesen können; gespeichert wird nur sein Hash. Abmelden beendet auch die Sitzung bei nexusIdentity.",
  },
  { icon: "shield", title: "Rechte auf dem Server", text: "Jede Anfrage wird gegen die Rolle geprüft – ein ausgeblendeter Knopf ist nie der einzige Schutz." },
  { icon: "lock", title: "Verschlüsselte Geheimnisse", text: "Das SMTP-Passwort wird mit AES-256-GCM verschlüsselt gespeichert und nie an die Seite geschickt." },
  { icon: "server", title: "Services auf dem Server", text: "Services werden serverseitig aufgerufen; ihre Adressen legen nur Administratoren fest." },
  { icon: "key", title: "API-Schlüssel pro Aktion", text: "Externe Systeme melden Feedback nur für Schritte ihrer eigenen Aktion; gespeichert wird nur ein Hash, Widerrufen geht mit einem Klick." },
  { icon: "lock", title: "Feedback-Links", text: "Jeder Link ist mit einem geheimen Schlüssel signiert und nicht erratbar; er gilt nur für seinen Schritt und erlischt, wenn die Journey abgebrochen oder das Kunden-Feedback abgeschaltet wird." },
  { icon: "checklist", title: "Logfile", text: "Jede Änderung mit wer, wann und was – vorher und nachher, für Administratoren nachvollziehbar. Passwörter und Schlüssel erscheinen nie." },
  { icon: "eye", title: "Kein Tracking", text: "Keine Analyse-, Werbe- oder Tracking-Cookies – nur das Anmelde-Cookie." },
];

/** Public homepage for visitors who are not logged in. */
export function Landing({ stats, authMode }: { stats: HomeStats; authMode: AuthMode }) {
  const loginLabel = authMode === "local" ? "Anmelden" : "Anmelden mit nexusIdentity";
  return (
    <div className="hp">
      <header className="hp-top">
        <Link href="/" className="brand">
          <span className="brand-mark">m</span>
          <span>nexusMAUT</span>
        </Link>
        <Link href="/login?return=%2F" className="btn btn-sm">
          Anmelden
        </Link>
      </header>

      <section className="hp-hero hp-wrap">
        <div className="hp-hero-text">
          <p className="hp-eyebrow">nexusMAUT · Marketing Automation</p>
          <h1 className="hp-title hp-title-xl">
            Die richtigen Kunden.
            <br />
            <span className="hp-accent">Im richtigen Moment.</span>
          </h1>
          <p className="hp-lead">
            Finde und verstehe Zielgruppen über Kundendaten, Positionen, Transaktionen und Wertschriften, begleite jeden Kunden mit persönlichen
            Journeys – und mach aus jeder Antwort das nächste Geschäft.
          </p>
          <div className="hp-actions">
            <Link href="/login?return=%2F" className="btn btn-primary hp-btn">
              {loginLabel}
            </Link>
            <a href="#kunden" className="btn hp-btn">
              Mehr erfahren
            </a>
          </div>
          <nav aria-label="Bereiche" className="hp-anchors">
            {AREAS.map((a, i) => (
              <a key={a.id} href={`#${a.id}`}>
                <span className="hp-tabnum">0{i + 1}</span> {a.label}
              </a>
            ))}
            <a href="#sicherheit">Sicherheit</a>
          </nav>
        </div>
        <HeroVisual />
      </section>

      <div className="hp-wrap">
        <StatsStrip stats={stats} />
      </div>

      {AREAS.map((a, i) => (
        <section key={a.id} id={a.id} aria-labelledby={`${a.id}-title`} className={`hp-area${i % 2 === 0 ? " hp-band" : ""}`}>
          <div className="hp-wrap hp-area-grid">
            <div className="hp-area-text">
              <p className="hp-eyebrow hp-numbered">
                <span className="hp-tabnum">0{i + 1}</span>
                <span className="hp-rule" aria-hidden />
                {a.label}
              </p>
              <h2 id={`${a.id}-title`} className="hp-title hp-title-l">
                {a.title}
              </h2>
              <p className="hp-lead">{a.lead}</p>
              <ul className="hp-features">
                {a.features.map((f) => (
                  <li key={f.text}>
                    <span className="hp-icon">
                      <HomeIcon name={f.icon} />
                    </span>
                    <span>{f.text}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="hp-visual" aria-hidden>
              {a.visual}
            </div>
          </div>
        </section>
      ))}

      <section aria-labelledby="steps-title" className="hp-wrap hp-section">
        <h2 id="steps-title" className="hp-title hp-title-l">
          So funktioniert&apos;s
        </h2>
        <ol className="hp-steps">
          {STEPS(authMode).map((s, i) => (
            <li key={s.title}>
              <span className="hp-title hp-step-num">{i + 1}</span>
              <strong>{s.title}</strong>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="benefits-title" className="hp-dark">
        <div className="hp-wrap hp-section">
          <h2 id="benefits-title" className="hp-title hp-title-l">
            Warum nexusMAUT
          </h2>
          <ul className="hp-benefits">
            {BENEFITS.map((b) => (
              <li key={b.title}>
                <HomeIcon name={b.icon} size={26} />
                <strong>{b.title}</strong>
                <p>{b.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="hp-wrap hp-section hp-faq">
        <h2 id="faq-title" className="hp-title hp-title-l">
          Häufige Fragen
        </h2>
        <div>
          {FAQ(authMode).map((f) => (
            <details key={f.q}>
              <summary>
                {f.q}
                <span className="hp-plus" aria-hidden>
                  <HomeIcon name="plus" size={18} />
                </span>
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="sicherheit" aria-labelledby="security-title" className="hp-band">
        <div className="hp-wrap hp-section">
          <h2 id="security-title" className="hp-title hp-title-l">
            Sicherheit und Daten
          </h2>
          <p className="hp-lead" style={{ maxWidth: 720 }}>
            Kundendaten sind vertraulich. Der Zugang läuft {authMode === "local" ? "über die eigene Anmeldung" : "über nexusIdentity"}, Rechte werden auf dem Server geprüft, und die App läuft bei Vercel in
            Frankfurt (EU).
          </p>
          <ul className="hp-security">
            {SECURITY(authMode).map((s) => (
              <li key={s.title}>
                <span className="hp-icon">
                  <HomeIcon name={s.icon} />
                </span>
                <span>
                  <strong>{s.title}</strong>
                  <span className="hp-muted">{s.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="hp-wrap hp-cta">
        <p className="hp-title hp-title-m">Bereit, Deine Kundenpotenziale auszuschöpfen?</p>
        <Link href="/login?return=%2F" className="btn btn-primary hp-btn">
          {loginLabel}
        </Link>
      </section>

    </div>
  );
}

// --- illustrations (fictional example data) -------------------------------------------------

/** Eye-catcher: customers → a Kunden Selektion → a journey with steps (decorative). */
function HeroVisual() {
  // a 8×6 grid of customers, the selected ones highlighted
  const picked = new Set([3, 9, 12, 20, 26, 31, 37, 44]);
  const steps = [
    { label: "Begrüssung", done: true },
    { label: "Beratung", done: true },
    { label: "Angebot", done: false },
    { label: "Feedback", done: false },
  ];
  return (
    <figure aria-hidden className="hp-hero-visual">
      <svg viewBox="0 0 560 360" className="hp-svg">
        <defs>
          <linearGradient id="hpflow" x1="0" x2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity="0.05" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        {/* customers */}
        <text x="20" y="28" className="hp-svg-label">KUNDEN</text>
        {Array.from({ length: 48 }, (_, i) => {
          const x = 30 + (i % 8) * 22;
          const y = 52 + Math.floor(i / 8) * 22;
          const on = picked.has(i);
          return <circle key={i} cx={x} cy={y} r={on ? 7 : 6} fill={on ? "var(--accent)" : "var(--border)"} className={on ? "hp-pulse" : undefined} style={on ? { animationDelay: `${(i % 5) * 0.4}s` } : undefined} />;
        })}
        {/* selection funnel */}
        <path d="M200 50 L262 92 L262 148 L200 190 Z" fill="url(#hpflow)" />
        <rect x="262" y="96" width="86" height="48" rx="10" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.5" />
        <text x="305" y="116" textAnchor="middle" className="hp-svg-strong">Selektion</text>
        <text x="305" y="133" textAnchor="middle" className="hp-svg-small">8 Treffer</text>
        {/* journey */}
        <path d="M348 120 C 390 120, 380 230, 420 230" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="4 4" className="hp-dash" />
        <text x="20" y="232" className="hp-svg-label">JOURNEY</text>
        {steps.map((s, i) => {
          const x = 30 + i * 128;
          return (
            <g key={s.label}>
              {i > 0 && <line x1={x - 68} y1="275" x2={x} y2="275" stroke={steps[i - 1].done && s.done ? "var(--accent)" : "var(--border)"} strokeWidth="2" />}
              <rect x={x} y="252" width="60" height="46" rx="10" fill={s.done ? "var(--accent)" : "var(--surface)"} stroke={s.done ? "var(--accent)" : "var(--border)"} strokeWidth="1.5" />
              {s.done ? (
                <path d={`M${x + 21} ${275} l6 6 l12 -12`} fill="none" stroke="var(--accent-text)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <text x={x + 30} y="280" textAnchor="middle" className="hp-svg-strong">{i + 1}</text>
              )}
              <text x={x + 30} y="320" textAnchor="middle" className="hp-svg-small">{s.label}</text>
            </g>
          );
        })}
        {/* service */}
        <rect x="430" y="40" width="110" height="44" rx="10" fill="var(--surface)" stroke="var(--border)" />
        <text x="452" y="67" className="hp-svg-strong">⚡ Service</text>
        <path d="M485 84 C 485 110, 380 100, 348 112" fill="none" stroke="var(--muted)" strokeOpacity="0.6" strokeDasharray="3 4" />
      </svg>
    </figure>
  );
}

function Window({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="hp-window">
      <div className="hp-window-bar">
        <span />
        <span />
        <span />
        <em>{title}</em>
      </div>
      <div className="hp-window-body">{children}</div>
    </div>
  );
}

function CustomerVisual() {
  const rows = [
    { name: "Meier", first: "Lea", anrede: "Frau", saldo: "84'250.00", vip: "Ja", mock: false, pos: 3 },
    { name: "Keller", first: "Marco", anrede: "Herr", saldo: "12'900.50", vip: "Nein", mock: false, pos: 2 },
    { name: "Studer", first: "Anna", anrede: "Frau", saldo: "3'120.00", vip: "Ja", mock: true, pos: 1 },
  ];
  return (
    <Window title="Kunden">
      <table className="hp-mini">
        <thead>
          <tr>
            <th />
            <th>Nachname</th>
            <th>Vorname</th>
            <th>Anrede</th>
            <th className="num">Saldo ⚡</th>
            <th>VIP ⚡</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td className="muted">▸ {r.pos}</td>
              <td>
                <strong>{r.name}</strong>
              </td>
              <td>{r.first}</td>
              <td>{r.anrede}</td>
              <td className="num svc-cell">
                {r.saldo}
                <span className="svc-tag svc-tag-real">echt</span>
              </td>
              <td className={`svc-cell${r.mock ? " svc-mock" : ""}`}>
                {r.vip}
                <span className={`svc-tag ${r.mock ? "svc-tag-mock" : "svc-tag-real"}`}>{r.mock ? "Mock" : "echt"}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Window>
  );
}

function AnalysisVisual() {
  const selections = [
    { name: "Hält Nestlé", n: 29, on: true },
    { name: "Sparer ohne Depot", n: 80, on: false },
    { name: "Geburtstag in 30 Tagen", n: 14, on: false },
  ];
  const bars = [
    { label: "bis 34", n: 8 },
    { label: "35–54", n: 10 },
    { label: "55+", n: 11 },
  ];
  return (
    <Window title="Kundenanalyse und Selektionen">
      <div className="hp-analysis">
        <ul className="hp-analysis-nav">
          <li className="muted">Kunden Selektionen</li>
          {selections.map((s) => (
            <li key={s.name} className={s.on ? "on" : undefined}>
              <span>{s.name}</span>
              <span className="muted">{s.n}</span>
            </li>
          ))}
        </ul>
        <div>
          <p className="hp-mini-head">
            Ausgewählte Kunden <span className="badge badge-accent">29</span> von 250
          </p>
          <p className="hp-mini-head" style={{ marginBottom: 4 }}>
            <b>Alter</b>
          </p>
          {bars.map((b) => (
            <div key={b.label} className="analysis-bar-row">
              <span className="analysis-bar-label">{b.label}</span>
              <span className="analysis-bar-track">
                <span style={{ width: `${(b.n / 11) * 100}%` }} />
              </span>
              <span className="analysis-bar-value">{b.n}</span>
            </div>
          ))}
          <p className="hp-mini-head" style={{ margin: "10px 0 4px" }}>
            <b>Wertschriften</b> · Summe Wert
          </p>
          <div className="analysis-bar-row">
            <span className="analysis-bar-label">Nestlé N</span>
            <span className="analysis-bar-track">
              <span style={{ width: "100%" }} />
            </span>
            <span className="analysis-bar-value">31</span>
          </div>
        </div>
      </div>
    </Window>
  );
}

function CustomizingVisual() {
  const attrs = [
    { name: "Depotnummer", type: "Text" },
    { name: "Depotwert", type: "Zahl" },
    { name: "Strategie", type: "Auswahlliste" },
    { name: "Wertschriften", type: "Tabelle", cols: "Titel, ISIN, Anzahl, Kurs, Wert" },
  ];
  return (
    <Window title="Administration · Positionsattribute von «Wertschriftendepot»">
      <div className="hp-admin-tabs">
        {["Kundenattribute", "Produkttypen", "Aktionen", "Textbausteine", "Branding", "Services", "Events", "Logfile"].map((t, i) => (
          <span key={t} className={i === 1 ? "on" : undefined}>
            {t}
          </span>
        ))}
      </div>
      <table className="hp-mini">
        <thead>
          <tr>
            <th>Attribut</th>
            <th>Typ</th>
            <th>Spalten / Optionen</th>
          </tr>
        </thead>
        <tbody>
          {attrs.map((a) => (
            <tr key={a.name}>
              <td>
                <strong>{a.name}</strong>
              </td>
              <td>
                <span className={`badge ${a.cols ? "badge-accent" : ""}`}>{a.type}</span>
              </td>
              <td className="muted">{a.cols ?? (a.type === "Auswahlliste" ? "Einkommen, Ausgewogen, Wachstum" : "–")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Window>
  );
}

function JourneyVisual() {
  return (
    <Window title="Journey · Schritt 1 – Brief">
      <div className="hp-code">
        Grüezi <mark className="ph-filled">{"{{Kunde.Anrede}}"}</mark> <mark className="ph-filled">{"{{Kunde.Nachname}}"}</mark>
        <br />
        <br />
        Ihr Sparkonto weist einen Saldo von <mark className="ph-filled">{"{{Position.sparkonto.Saldo}}"}</mark> aus.
        <br />
        {"{{#Position.depot.Wertschriften}}"}
        <br />
        &nbsp;&nbsp;– <mark className="ph-filled">{"{{Titel}}"}</mark>: <mark className="ph-filled">{"{{Anzahl}}"}</mark> Stück
        <br />
        {"{{/Position.depot.Wertschriften}}"}
      </div>
      <p className="hp-mini-head" style={{ marginTop: 10 }}>
        Test für Lea Meier:
      </p>
      <div className="hp-preview">
        Grüezi <mark className="ph-filled">Frau</mark> <mark className="ph-filled">Meier</mark> – Ihr Sparkonto weist einen Saldo von{" "}
        <mark className="ph-filled">84&apos;250.00</mark> aus.
      </div>
    </Window>
  );
}

function RunVisual() {
  const runs = [
    { name: "Lea Meier", done: 3, total: 4, status: "aktiv", error: false, pos: 2, neg: 0 },
    { name: "Marco Keller", done: 1, total: 4, status: "aktiv", error: true, pos: 0, neg: 1 },
    { name: "Anna Studer", done: 4, total: 4, status: "abgeschlossen", error: false, pos: 1, neg: 1 },
  ];
  return (
    <Window title="KundenJourneys · Onboarding">
      <table className="hp-mini">
        <thead>
          <tr>
            <th>Kunde</th>
            <th>Fortschritt</th>
            <th>Feedbacks</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((r) => (
            <tr key={r.name}>
              <td>
                <strong>{r.name}</strong>
              </td>
              <td style={{ minWidth: 120 }}>
                <div className="small">
                  {r.done} / {r.total}
                </div>
                <div className="progress">
                  <div style={{ width: `${(r.done / r.total) * 100}%` }} />
                </div>
              </td>
              <td style={{ whiteSpace: "nowrap" }}>
                <span className={`badge ${r.pos ? "badge-ok" : ""}`}>▲ {r.pos}</span> <span className={`badge ${r.neg ? "badge-danger" : ""}`}>▼ {r.neg}</span>
              </td>
              <td>
                <span className={`badge ${r.status === "aktiv" ? "badge-accent" : "badge-ok"}`}>{r.status}</span>
                {r.error && <span className="badge badge-danger" style={{ marginLeft: 4 }}>Datenfehler 1</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="hp-feedback">
        <span className="badge badge-ok">Lead</span> «Termin vereinbart» <span className="rating">★★★★★</span> – Lea Meier
      </div>
    </Window>
  );
}
