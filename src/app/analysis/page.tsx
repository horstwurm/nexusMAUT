import type { Metadata } from "next";
import { connection } from "next/server";
import { TopBar } from "@/components/TopBar";
import { requirePageUser, toMe } from "@/lib/server/auth";
import { collections } from "@/lib/server/db";
import { customerAttributeDefs } from "@/lib/server/customers";
import { attributesByType, domainValues, toDomainValue } from "@/lib/server/domains";
import { loadRuleDataset, matchingCustomers, toRuleView } from "@/lib/server/rules";
import { AnalysisClient } from "./AnalysisClient";

export const metadata: Metadata = { title: "Kundenanalyse und Selektionen" };

// «Kundenanalyse und Selektionen»: the Kunden Selektionen (panel on top) and the analysis – /rules redirects here

// Kundenanalyse (editors and admins): a selection built like a Kunden Selektion (left) and how its
// customers are spread over the other attributes (right) – nothing is saved.
export default async function AnalysisPage() {
  await connection();
  const user = await requirePageUser("/analysis");
  const { rules } = await collections();
  const types = await domainValues("productServiceType");
  const [list, positionAttrs, trxAttrs, customerAttrs, ds] = await Promise.all([
    rules.find({}, { collation: { locale: "de" } }).sort({ name: 1 }).toArray(),
    attributesByType(types, "position"),
    attributesByType(types, "trx"),
    customerAttributeDefs(),
    loadRuleDataset(),
  ]);
  return (
    <>
      <TopBar me={toMe(user)} active="analysis" />
      <main className="page page-full">
        <AnalysisClient
          rules={list.map((r) => toRuleView(r, matchingCustomers(r, ds).length))}
          customerTotal={ds.customers.length}
          types={types.map((t) => toDomainValue(t))}
          positionAttributes={positionAttrs}
          trxAttributes={trxAttrs}
          customerAttributes={customerAttrs}
          isAdmin={user.role === "admin"}
        />
      </main>
    </>
  );
}
