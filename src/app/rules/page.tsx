import { redirect } from "next/navigation";

// The Kunden Selektionen live in the Kundenanalyse since 2026-12-03 (panel «Kunden Selektionen») – old links land there.
export default function RulesPage() {
  redirect("/analysis");
}
