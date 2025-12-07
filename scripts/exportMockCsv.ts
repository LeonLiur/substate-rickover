import { createWriteStream } from "fs";
import { createMockApplications } from "../src/mockApplications.ts";

const records = createMockApplications();

const headers = [
  "application_id",
  "stage",
  "action_owner",
  "action_label",
  "buyer",
  "vendor",
  "equipment",
  "requested_amount",
  "status_label",
  "next_action",
  "has_active_offer",
  "has_expired_offer",
  "buyer_credit_stips",
  "vendor_credit_stips",
];

const escape = (val: string | number | boolean | null | undefined) => {
  const s = val === null || val === undefined ? "" : String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
};

const rows = records.map((r) => {
  const firstUnit = r.machineUnits[0];
  const equipment = firstUnit
    ? `${firstUnit.machineModel.manufacturerName} ${firstUnit.machineModel.modelName} (${firstUnit.condition})`
    : "N/A";

  const actionOwner = (r.application.metadata as any).actionOwner || "";
  const actionLabel = (r.application.metadata as any).actionLabel || r.application.nextAction.label;

  return [
    r.application.id,
    r.application.stage,
    actionOwner,
    actionLabel,
    r.buyer.legalName,
    r.vendor.name,
    equipment,
    r.application.requestedAmount,
    r.application.statusLabel,
    r.application.nextAction.label,
    r.offers.some((o) => o.status === "Active"),
    r.offers.some((o) => o.status === "Expired"),
    r.application.buyerStandardCreditStipsCompleted,
    r.application.vendorStandardCreditStipsCompleted,
  ]
    .map(escape)
    .join(",");
});

const outPath = "mockApplications.csv";
const stream = createWriteStream(outPath);
stream.write(`${headers.join(",")}\n`);
rows.forEach((row) => stream.write(`${row}\n`));
stream.end(() => {
  // eslint-disable-next-line no-console
  console.log(`Wrote ${records.length} records to ${outPath}`);
});
