import { writeFileSync } from "fs";
import { createMockApplications } from "../src/mockApplications.ts";

const records = createMockApplications();
const outPath = "mockApplications.json";

writeFileSync(outPath, JSON.stringify(records, null, 2));

// eslint-disable-next-line no-console
console.log(`Wrote ${records.length} records to ${outPath}`);
