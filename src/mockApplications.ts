// Mock data types and generator for Rickover admin dashboard

export type ApplicationStage =
  | "Incomplete"
  | "Reviewing"
  | "Offered"
  | "Loan docs requested"
  | "Complete"
  | "Need more info"
  | "Lender declined"
  | "Buyer rejected"
  | "Expired";

export type ApplicationStep =
  | "application"
  | "matching lender"
  | "generating offer"
  | "post-offer documents"
  | "complete";

export interface ApplicationRecord {
  application: Application;
  buyer: Buyer;
  vendor: Vendor;
  machineUnits: MachineUnit[];
  applicationResponse: ApplicationResponse;
  stips: Stipulation[];
  offers: FinancingOffer[];
}

export interface Application {
  id: string;
  stage: ApplicationStage;
  step: ApplicationStep;
  statusLabel: string;
  requestedAmount: number;
  currency: "USD";
  priority: "Not set" | "Low" | "Medium" | "High" | "Urgent";
  createdAt: string;
  updatedAt: string;
  salesOwner: {
    label: string;
    email: string;
  };
  lenderApplicationId: string | null;
  buyerStandardCreditStipsCompleted: "Submitted" | "Not Submitted";
  vendorStandardCreditStipsCompleted: "Submitted" | "Not Submitted";
  metadata: {
    createdBy: "buyer" | "vendor" | "ops";
    sourceChannel: "Buyer-direct" | "marketing vendor link" | "custom vendor link" | "API";
    equipmentSelectionMethod: "Manual Input" | "Catalog" | "Assisted";
    actionOwner?: "substrate" | "buyer" | "vendor" | "lender" | "none";
    actionLabel?: string;
    [key: string]: unknown;
  };
  risk: {
    level: "Low" | "Medium" | "High";
    reasons: string[];
  };
  urgency: {
    level: "Normal" | "Soon" | "Overdue";
    ageSinceUpdateHours: number;
  };
  nextAction: {
    key:
      | "Assign vendor"
      | "Request buyer credit stips"
      | "Request vendor credit stips"
      | "Add offer"
      | "Send loan docs request"
      | "Follow up"
      | "Resolve exceptions"
      | "None";
    label: string;
  };
  exceptionTags: string[];
}

export interface Buyer {
  id: string;
  legalName: string;
  email: string;
  federalTaxId: string;
  status: "Active" | "Inactive";
  businessDetails: {
    type: "S_Corp" | "C_Corp" | "LLC" | "SoleProp" | "Partnership" | "Other";
  };
  financialMetrics: Record<string, unknown>;
  ownersFromApplication: Owner[];
}

export interface Vendor {
  id: string;
  name: string | "Not provided";
  email: string | null;
  description: string | "Not provided";
  status: "Active" | "Inactive";
  industryCodes: string[] | "Not specified";
}

export interface Owner {
  email: string;
  phone: string;
  title: string;
  lastName: string;
  firstName: string;
  dateOfBirth: string;
  currentAddress: string;
  ownershipPercentage: number;
  socialSecurityNumber: string;
  driversLicenseBackS3Key: string;
  driversLicenseFrontS3Key: string;
}

export interface MachineUnit {
  id: string;
  condition: "Used" | "New";
  currency: "USD";
  price: number;
  vendorUnitId: string | "Not provided";
  machineModel: {
    modelName: string;
    modelYear: number;
    msrp: number;
    manufacturerName: string;
  };
  unitMetadata: {
    hasTitleOnHand: boolean;
  };
  usedUnitMetadata: {
    hasServiceRecords: boolean;
  };
}

export interface ApplicationResponse {
  id: string;
  submittedAt: string;
  businessName: string;
  preferredName: string;
  federalTaxId: string;
  incorporationType: string;
  incorporationState: string;
  incorporationDate: string;
  repaymentMin: string;
  repaymentMax: string;
  downPaymentMin: string;
  downPaymentMax: string;
  equipmentUse: string;
  structurePreference: string;
  ownerInformation: {
    owners: Owner[];
  };
  equipment: {
    year: number;
    brand: string;
    model: string;
    price: number;
    quantity: number;
    condition: "used" | "new";
    manufacturer: string;
    selectedModelId: string;
    selectedManufacturerId: string;
    isEquipmentTitled: "titled" | "untitled";
    equipmentCondition: "used" | "new";
    productListingLink: string;
  };
  fundingInformation: {
    orderInvoiceS3Key: string | null;
    voidedCheckOrLetterS3Key: string | null;
    buyerConditionReportSignature: string | null;
    buyerConditionReportSigneeTitle: string | null;
  };
  vendorInformation: {
    email: string | null;
    phone: string | null;
    companyName: string | null;
  };
}

export type StipCategory = "Credit" | "Approval" | "Funding";
export type StipParty = "Buyer" | "Vendor";

export interface Stipulation {
  id: string;
  category: StipCategory;
  party: StipParty;
  title: string;
  description: string;
  data: {
    fileS3Keys: string[];
    textAnswer: string;
  };
  status: "Not Submitted" | "Submitted";
}

export interface FinancingOffer {
  id: string;
  lenderInternalAppId: string;
  approvedAmount: number;
  currency: "USD";
  createdAt: string;
  updatedAt: string;
  structureType: string;
  advancePaymentsQuantity: number;
  maxBrokerPointsMarkup: string;
  substratePointsMarkup: string;
  expirationDate: string;
  approvalDate: string;
  totalFees: number;
  status: "Active" | "Expired";
  termOptions: {
    options: Array<{
      aprPercent: number;
      rateFactor: number;
      termMonths: number;
      totalPayment: number;
      buyRatePercent: number;
      dueUponSigning: number;
      monthlyPayment: number;
      totalAdvanceDue: number;
    }>;
  };
  feeDetails: {
    docFee: number;
    preFundFee: number;
  };
}

const priorities: Application["priority"][] = [
  "Not set",
  "Low",
  "Medium",
  "High",
  "Urgent",
];
const salesOwners = [
  { label: "Owner - engineers@joinsubstrate.com", email: "engineers@joinsubstrate.com" },
  { label: "Owner - ops@joinsubstrate.com", email: "ops@joinsubstrate.com" },
  { label: "Owner - sales@joinsubstrate.com", email: "sales@joinsubstrate.com" },
];
const industries = [
  "333120",
  "423810",
  "423830",
  "326122",
  "Not specified",
];
const vendors = [
  "Precision Machinery Co.",
  "Heavy Duty Supply",
  "Atlas Equipment",
  "Summit Industrial",
  "Highline Trucks",
  "Not provided",
];
const manufacturerModels = [
  { manufacturer: "Haas Automation", model: "VF-2SS" },
  { manufacturer: "Caterpillar", model: "320 GC" },
  { manufacturer: "John Deere", model: "650K" },
  { manufacturer: "Komatsu", model: "PC210LC" },
  { manufacturer: "Doosan", model: "DX140LCR" },
  { manufacturer: "Kubota", model: "KX080-4" },
];
const riskBadges = [
  "New business",
  "Thin file",
  "High leverage",
  "Vendor incomplete",
  "Used equipment",
  "High utilization",
];
const states = ["CA", "TX", "PA", "AZ", "NC", "WA", "FL", "OH", "IL", "GA"];
const structureTypes = ["EFA", "Lease", "Loan"];

// Use a fixed seed for deterministic random generation
let seedCounter = 1000;
let randomSeed = 12345; // Fixed seed for consistent data generation

// Simple seeded random number generator
const seededRandom = () => {
  randomSeed = (randomSeed * 9301 + 49297) % 233280;
  return randomSeed / 233280;
};

const seeded = () => {
  seedCounter += 1;
  return seedCounter;
};

const pick = <T,>(items: T[]): T => items[Math.floor(seededRandom() * items.length)];

const randomDate = (daysAgo: number) => {
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(seededRandom() * daysAgo));
  return date.toISOString();
};

const createOwner = (index: number): Owner => {
  const firstNames = ["Jordan", "Casey", "Riley", "Skyler", "Avery", "Quinn"];
  const lastNames = ["Lopez", "Patel", "Nguyen", "Smith", "Baker", "Diaz"];
  const firstName = firstNames[index % firstNames.length];
  const lastName = lastNames[(index + 2) % lastNames.length];
  return {
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
    phone: `555-01${index.toString().padStart(2, "0")}`,
    title: "Owner",
    lastName,
    firstName,
    dateOfBirth: "1986-02-14",
    currentAddress: "123 Main St, Springfield, USA",
    ownershipPercentage: 100,
    socialSecurityNumber: `XXX-XX-${(7000 + index).toString()}`,
    driversLicenseBackS3Key: `s3://licenses/back-${index}`,
    driversLicenseFrontS3Key: `s3://licenses/front-${index}`,
  };
};

const createMachineUnit = (index: number, forceUsed = false): MachineUnit => {
  const isUsed = forceUsed ? true : seededRandom() > 0.4;
  const model = pick(manufacturerModels);
  const modelYear = isUsed ? 2018 + (index % 5) : 2021 + (index % 3);
  const price = isUsed ? 45000 + index * 500 : 95000 + index * 1500;
  return {
    id: `mu-${seeded()}`,
    condition: isUsed ? "Used" : "New",
    currency: "USD",
    price,
    vendorUnitId: seededRandom() > 0.3 ? `VN-${seeded()}` : "Not provided",
    machineModel: {
      modelName: model.model,
      modelYear,
      msrp: price + 15000,
      manufacturerName: model.manufacturer,
    },
    unitMetadata: {
      hasTitleOnHand: isUsed ? seededRandom() > 0.4 : true,
    },
    usedUnitMetadata: {
      hasServiceRecords: isUsed ? seededRandom() > 0.4 : true,
    },
  };
};

const createApplicationResponse = (
  owner: Owner,
  unit: MachineUnit,
  vendorName: string | "Not provided",
  stage: ApplicationStage,
  idx: number,
): ApplicationResponse => {
  const condition = unit.condition === "Used" ? "used" : "new";
  return {
    id: `far-${seeded()}`,
    submittedAt: randomDate(30),
    businessName: `${owner.lastName} Fabrication`,
    preferredName: owner.firstName,
    federalTaxId: `12-34${(5500 + idx).toString().slice(-4)}`,
    incorporationType: "S_Corp",
    incorporationState: pick(states),
    incorporationDate: "2015-04-01",
    repaymentMin: "12 months",
    repaymentMax: "72 months",
    downPaymentMin: "5%",
    downPaymentMax: "30%",
    equipmentUse: "Production expansion",
    structurePreference: pick(structureTypes),
    ownerInformation: {
      owners: [owner],
    },
    equipment: {
      year: unit.machineModel.modelYear,
      brand: unit.machineModel.manufacturerName,
      model: unit.machineModel.modelName,
      price: unit.price,
      quantity: 1,
      condition,
      manufacturer: unit.machineModel.manufacturerName,
      selectedModelId: `model-${seeded()}`,
      selectedManufacturerId: `manu-${seeded()}`,
      isEquipmentTitled: unit.condition === "Used" ? "titled" : "untitled",
      equipmentCondition: condition,
      productListingLink:
        stage === "Incomplete" ? "https://example.com/listing-placeholder" : "https://example.com/listing",
    },
    fundingInformation: {
      orderInvoiceS3Key: seededRandom() > 0.6 ? `s3://docs/invoice-${idx}` : null,
      voidedCheckOrLetterS3Key: null,
      buyerConditionReportSignature: stage === "Complete" ? "dGVzdC1zaWduYXR1cmU=" : null,
      buyerConditionReportSigneeTitle: stage === "Complete" ? "Owner" : null,
    },
    vendorInformation: {
      email: vendorName === "Not provided" ? null : `sales@${(vendorName as string).replace(/\s+/g, "").toLowerCase()}.com`,
      phone: vendorName === "Not provided" ? null : "555-123-4567",
      companyName: vendorName === "Not provided" ? null : (vendorName as string),
    },
  };
};

const createStipulation = (
  category: StipCategory,
  status: Stipulation["status"],
  party: StipParty,
  index: number,
): Stipulation => ({
  id: `st-${seeded()}`,
  category,
  party,
  title: `${category} Stip ${index + 1}`,
  description: `Provide ${category.toLowerCase()} documentation for review.`,
  data: {
    fileS3Keys: status === "Submitted" ? [`s3://stips/${category.toLowerCase()}-${index}`] : [],
    textAnswer: status === "Submitted" ? "Uploaded for review" : "",
  },
  status,
});

const createOffer = (status: FinancingOffer["status"], idx: number): FinancingOffer => {
  const amount = 60000 + idx * 3500;
  return {
    id: `fo-${seeded()}`,
    lenderInternalAppId: `LD-${1000 + idx}`,
    approvedAmount: amount,
    currency: "USD",
    createdAt: randomDate(25),
    updatedAt: randomDate(10),
    structureType: pick(structureTypes),
    advancePaymentsQuantity: seededRandom() > 0.5 ? 2 : 1,
    maxBrokerPointsMarkup: "10%",
    substratePointsMarkup: "5%",
    expirationDate: randomDate(5),
    approvalDate: randomDate(20),
    totalFees: 895,
    status,
    termOptions: {
      options: [
        {
          aprPercent: 7.5,
          rateFactor: 0.033,
          termMonths: 60,
          totalPayment: amount * 1.1,
          buyRatePercent: 5.5,
          dueUponSigning: 1500,
          monthlyPayment: parseFloat((amount * 0.033).toFixed(2)),
          totalAdvanceDue: 1500,
        },
        {
          aprPercent: 8.3,
          rateFactor: 0.029,
          termMonths: 48,
          totalPayment: amount * 1.08,
          buyRatePercent: 6.2,
          dueUponSigning: 1800,
          monthlyPayment: parseFloat((amount * 0.029).toFixed(2)),
          totalAdvanceDue: 1800,
        },
      ],
    },
    feeDetails: {
      docFee: 295,
      preFundFee: 600,
    },
  };
};

// Stage plan with specified counts per step
const stagePlan: Array<{ stage: ApplicationStage; count: number }> = [
  // Application step - 5 rows
  { stage: "Incomplete", count: 5 },
  
  // Matching lender step - 10 rows total
  { stage: "Reviewing", count: 5 }, // substrate parsing approval stips
  { stage: "Need more info", count: 5 }, // buyer submitting approval stips, lender making decision
  
  // Generating offer step - 20 rows total
  { stage: "Offered", count: 12 }, // buyer making offer decision, lender sending credit stips, substrate enriching
  { stage: "Lender declined", count: 3 }, // substrate handling lender decline
  { stage: "Buyer rejected", count: 3 }, // substrate handling buyer rejection
  { stage: "Expired", count: 2 }, // expired offers
  
  // Post-offer documents step - 10 rows
  { stage: "Loan docs requested", count: 10 },
  
  // Complete step - 5 rows
  { stage: "Complete", count: 5 },
];

const riskLevels: Application["risk"]["level"][] = ["Low", "Medium", "High"];

const hasBuyerCreditPending = (stips: Stipulation[]) =>
  stips.some((s) => s.category === "Credit" && s.party === "Buyer" && s.status === "Not Submitted");
const hasVendorCreditPending = (stips: Stipulation[]) =>
  stips.some((s) => s.category === "Credit" && s.party === "Vendor" && s.status === "Not Submitted");
const hasApprovalFundingPending = (stips: Stipulation[]) =>
  stips.some(
    (s) =>
      (s.category === "Approval" || s.category === "Funding") &&
      s.status === "Not Submitted",
  );
const hasActiveOffer = (offers: FinancingOffer[]) => offers.some((o) => o.status === "Active");

// Source of truth for all possible states and steps
const STEP_STATE_TEMPLATES: Record<ApplicationStep, Array<{ name: string; actor: "substrate" | "buyer" | "vendor" | "lender" | "none" }>> = {
  application: [
    { name: "complete application", actor: "buyer" },
  ],
  "matching lender": [
    { name: "parse approval stips", actor: "substrate" },
    { name: "submit approval stips", actor: "buyer" },
    { name: "make lending decision", actor: "lender" },
  ],
  "generating offer": [
    { name: "lender declined", actor: "substrate" },
    { name: "send credit stips list", actor: "lender" },
    { name: "enrich credit stips", actor: "substrate" },
    { name: "make offer decision", actor: "buyer" },
    { name: "buyer rejected", actor: "substrate" },
    { name: "offer expired", actor: "substrate" },
    { name: "submit buyer credit stips", actor: "buyer" },
    { name: "submit vendor credit stips", actor: "vendor" },
    { name: "sign loan document", actor: "buyer" },
  ],
  "post-offer documents": [
    { name: "enrich funding stips", actor: "substrate" },
    { name: "submit buyer funding stips", actor: "buyer" },
    { name: "submit vendor funding stips", actor: "vendor" },
  ],
  complete: [
    { name: "complete workflow", actor: "substrate" },
  ],
};

const determineStep = (stage: ApplicationStage, actionOwner: string): ApplicationStep => {
  switch (stage) {
    case "Incomplete":
      return "application";
    case "Reviewing":
    case "Need more info":
      return "matching lender";
    case "Offered":
    case "Lender declined":
    case "Buyer rejected":
    case "Expired":
      return "generating offer";
    case "Loan docs requested":
      return "post-offer documents";
    case "Complete":
      return "complete";
    default:
      return "application";
  }
};

const hasBuyerFundingPending = (stips: Stipulation[]) =>
  stips.some((s) => s.category === "Funding" && s.party === "Buyer" && s.status === "Not Submitted");
const hasVendorFundingPending = (stips: Stipulation[]) =>
  stips.some((s) => s.category === "Funding" && s.party === "Vendor" && s.status === "Not Submitted");
const hasBuyerApprovalPending = (stips: Stipulation[]) =>
  stips.some((s) => s.category === "Approval" && s.party === "Buyer" && s.status === "Not Submitted");
const hasVendorApprovalPending = (stips: Stipulation[]) =>
  stips.some((s) => s.category === "Approval" && s.party === "Vendor" && s.status === "Not Submitted");

const determineState = (stage: ApplicationStage, step: ApplicationStep, stips: Stipulation[], offers: FinancingOffer[]) => {
  const templates = STEP_STATE_TEMPLATES[step];
  const activeOffer = hasActiveOffer(offers);
  const buyerCreditPending = hasBuyerCreditPending(stips);
  const vendorCreditPending = hasVendorCreditPending(stips);
  const buyerFundingPending = hasBuyerFundingPending(stips);
  const vendorFundingPending = hasVendorFundingPending(stips);
  const buyerApprovalPending = hasBuyerApprovalPending(stips);
  const vendorApprovalPending = hasVendorApprovalPending(stips);
  const approvalFundingPending = hasApprovalFundingPending(stips);

  // Matching lender logic
  if (step === "matching lender") {
    if (buyerApprovalPending || vendorApprovalPending) {
      // Buyer needs to submit approval stips
      return { name: "submit approval stips", actor: "buyer" as const };
    }
    // Check if approval stips are submitted but need parsing (substrate action)
    const hasSubmittedApprovalStips = stips.some(
      (s) => s.category === "Approval" && s.status === "Submitted"
    );
    if (hasSubmittedApprovalStips && !buyerApprovalPending && !vendorApprovalPending) {
      // Substrate parsing approval stips (they're submitted but need parsing)
      return { name: "parse approval stips", actor: "substrate" as const };
    }
    // Lender making lending decision (all stips parsed)
    return { name: "make lending decision", actor: "lender" as const };
  }

  // Generating offer logic
  if (step === "generating offer") {
    if (stage === "Lender declined") return { name: "lender declined", actor: "substrate" as const };
    if (stage === "Buyer rejected") return { name: "buyer rejected", actor: "substrate" as const };
    if (stage === "Expired") return { name: "offer expired", actor: "substrate" as const };
    if (!activeOffer) return { name: "send credit stips list", actor: "lender" as const };
    // Edge case: waiting on BOTH buyer AND vendor credit stips
    if (buyerCreditPending && vendorCreditPending) {
      return seededRandom() > 0.5
        ? { name: "submit buyer credit stips", actor: "buyer" as const }
        : { name: "submit vendor credit stips", actor: "vendor" as const };
    }
    if (buyerCreditPending) return { name: "submit buyer credit stips", actor: "buyer" as const };
    if (vendorCreditPending) return { name: "submit vendor credit stips", actor: "vendor" as const };
    // Check if credit stips are submitted but need enrichment (substrate action)
    const hasSubmittedCreditStips = stips.some(
      (s) => s.category === "Credit" && s.status === "Submitted"
    );
    if (hasSubmittedCreditStips && !buyerCreditPending && !vendorCreditPending) {
      // Substrate enriching credit stips (they're submitted but need enrichment)
      return { name: "enrich credit stips", actor: "substrate" as const };
    }
    if (stage === "Offered") return { name: "make offer decision", actor: "buyer" as const };
    return { name: "enrich credit stips", actor: "substrate" as const };
  }

  // Post-offer documents logic
  if (step === "post-offer documents") {
    if (buyerFundingPending || vendorFundingPending) {
      // Edge case: waiting on BOTH buyer AND vendor funding stips
      if (buyerFundingPending && vendorFundingPending) {
        return seededRandom() > 0.5
          ? { name: "submit buyer funding stips", actor: "buyer" as const }
          : { name: "submit vendor funding stips", actor: "vendor" as const };
      }
      if (buyerFundingPending) return { name: "submit buyer funding stips", actor: "buyer" as const };
      if (vendorFundingPending) return { name: "submit vendor funding stips", actor: "vendor" as const };
    }
    // Check if funding stips are submitted but need enrichment (substrate action)
    const hasSubmittedFundingStips = stips.some(
      (s) => s.category === "Funding" && s.status === "Submitted"
    );
    if (hasSubmittedFundingStips && !buyerFundingPending && !vendorFundingPending) {
      // Substrate enriching funding stips (they're submitted but need enrichment)
      return { name: "enrich funding stips", actor: "substrate" as const };
    }
    // Default to substrate enriching funding stips
    return { name: "enrich funding stips", actor: "substrate" as const };
  }

  if (step === "complete") return templates[0];
  return templates[0];
};

const createRecordForStage = (stage: ApplicationStage, idx: number): ApplicationRecord => {
  const owner = createOwner(idx);
  const forceUsed = idx === 0; // ensure the used unit example with title on hand, missing service records
  const unit = createMachineUnit(idx, forceUsed);

  if (forceUsed) {
    unit.unitMetadata.hasTitleOnHand = true;
    unit.usedUnitMetadata.hasServiceRecords = false;
  }

  const vendorName = stage === "Incomplete" || seededRandom() > 0.75 ? "Not provided" : pick(vendors);
  const stips: Stipulation[] = [];
  
  // Use idx modulo to create deterministic edge cases with more variety
  const caseType = idx % 30;
  
  // Step-based stips generation:
  // - Approval stips: only for "matching lender" step and beyond
  // - Credit stips: only for "generating offer" step and beyond
  // - Funding stips: only for "post-offer documents" step and beyond
  // When at a later step, previous step stips should be completed (Submitted)
  
  if (stage === "Incomplete") {
    // Application step - no stips needed yet
    // No stips created
  } else if (stage === "Reviewing" || stage === "Need more info") {
    // Matching lender step - ONLY Approval stips
    if (caseType % 5 === 0) {
      // Substrate action - parse approval stips (multiple stips received from lender, need parsing and selection)
      stips.push(createStipulation("Approval", "Submitted", "Buyer", idx));
      stips.push(createStipulation("Approval", "Submitted", "Buyer", idx + 10));
      stips.push(createStipulation("Approval", "Submitted", "Vendor", idx + 20));
    } else if (caseType % 5 === 1) {
      // Substrate action - parse approval stips (approval stips submitted, need parsing)
      stips.push(createStipulation("Approval", "Submitted", "Buyer", idx));
      stips.push(createStipulation("Approval", "Submitted", "Buyer", idx + 10));
    } else if (caseType % 5 === 2) {
      // Buyer action - approval stips not submitted yet
      stips.push(createStipulation("Approval", "Not Submitted", "Buyer", idx));
    } else if (caseType % 5 === 3) {
      // Substrate action - parse approval stips (both buyer and vendor submitted)
      stips.push(createStipulation("Approval", "Submitted", "Buyer", idx));
      stips.push(createStipulation("Approval", "Submitted", "Vendor", idx + 1));
    } else {
      // Lender action - all approval stips parsed, lender making decision
      stips.push(createStipulation("Approval", "Submitted", "Buyer", idx));
    }
  } else if (stage === "Offered" || stage === "Lender declined" || stage === "Buyer rejected" || stage === "Expired") {
    // Generating offer step - Approval (completed) + Credit stips
    // Approval stips are completed from previous step
    stips.push(createStipulation("Approval", "Submitted", "Buyer", idx));
    
    // Credit stips for current step
    if (caseType % 8 === 0) {
      // Lender action - no active offer yet, lender needs to send credit stips list
      // No credit stips yet
    } else if (caseType % 8 === 1) {
      // Substrate action - enrich credit stips (multiple stips received from lender, need selection)
      stips.push(createStipulation("Credit", "Submitted", "Buyer", idx + 10));
      stips.push(createStipulation("Credit", "Submitted", "Buyer", idx + 20));
      stips.push(createStipulation("Credit", "Submitted", "Vendor", idx + 30));
    } else if (caseType % 8 === 2) {
      // Substrate action - enrich credit stips (both submitted, need enrichment)
      stips.push(createStipulation("Credit", "Submitted", "Buyer", idx + 10));
      stips.push(createStipulation("Credit", "Submitted", "Vendor", idx + 11));
    } else if (caseType % 8 === 3) {
      // Substrate action - enrich credit stips (buyer submitted, vendor not needed)
      stips.push(createStipulation("Credit", "Submitted", "Buyer", idx + 10));
    } else if (caseType % 8 === 4) {
      // Substrate action - enrich credit stips (vendor submitted, buyer not needed)
      stips.push(createStipulation("Credit", "Submitted", "Vendor", idx + 10));
    } else if (caseType % 8 === 5) {
      // Buyer action - buyer credit stips pending
      stips.push(createStipulation("Credit", "Not Submitted", "Buyer", idx + 10));
      stips.push(createStipulation("Credit", "Submitted", "Vendor", idx + 11));
    } else if (caseType % 8 === 6) {
      // Vendor action - vendor credit stips pending
      stips.push(createStipulation("Credit", "Submitted", "Buyer", idx + 10));
      stips.push(createStipulation("Credit", "Not Submitted", "Vendor", idx + 11));
    } else {
      // EDGE CASE: Both buyer AND vendor credit stips pending
      stips.push(createStipulation("Credit", "Not Submitted", "Buyer", idx + 10));
      stips.push(createStipulation("Credit", "Not Submitted", "Vendor", idx + 11));
    }
  } else if (stage === "Loan docs requested") {
    // Post-offer documents step - Approval (completed) + Credit (completed) + Funding stips
    // Approval and Credit stips are completed from previous steps
    stips.push(createStipulation("Approval", "Submitted", "Buyer", idx));
    stips.push(createStipulation("Credit", "Submitted", "Buyer", idx + 10));
    
    // Funding stips for current step
    if (caseType % 7 === 0) {
      // Substrate action - enrich funding stips (multiple stips received from lender, need selection)
      stips.push(createStipulation("Funding", "Submitted", "Buyer", idx + 20));
      stips.push(createStipulation("Funding", "Submitted", "Buyer", idx + 30));
      stips.push(createStipulation("Funding", "Submitted", "Vendor", idx + 40));
    } else if (caseType % 7 === 1) {
      // Substrate action - enrich funding stips (both submitted, need enrichment)
      stips.push(createStipulation("Funding", "Submitted", "Buyer", idx + 20));
      stips.push(createStipulation("Funding", "Submitted", "Vendor", idx + 21));
    } else if (caseType % 7 === 2) {
      // Substrate action - enrich funding stips (buyer submitted, vendor not needed)
      stips.push(createStipulation("Funding", "Submitted", "Buyer", idx + 20));
    } else if (caseType % 7 === 3) {
      // Substrate action - enrich funding stips (vendor submitted, buyer not needed)
      stips.push(createStipulation("Funding", "Submitted", "Vendor", idx + 20));
    } else if (caseType % 7 === 4) {
      // Buyer action - buyer funding stips pending
      stips.push(createStipulation("Funding", "Not Submitted", "Buyer", idx + 20));
      stips.push(createStipulation("Funding", "Submitted", "Vendor", idx + 21));
    } else if (caseType % 7 === 5) {
      // Vendor action - vendor funding stips pending
      stips.push(createStipulation("Funding", "Submitted", "Buyer", idx + 20));
      stips.push(createStipulation("Funding", "Not Submitted", "Vendor", idx + 21));
    } else {
      // EDGE CASE: Both buyer AND vendor funding stips pending
      stips.push(createStipulation("Funding", "Not Submitted", "Buyer", idx + 20));
      stips.push(createStipulation("Funding", "Not Submitted", "Vendor", idx + 21));
    }
  } else if (stage === "Complete") {
    // Complete step - all stips are completed
    stips.push(createStipulation("Approval", "Submitted", "Buyer", idx));
    stips.push(createStipulation("Credit", "Submitted", "Buyer", idx + 10));
    stips.push(createStipulation("Funding", "Submitted", "Buyer", idx + 20));
  }

  const application: Application = {
    id: `fa-${seeded()}`,
    stage,
    step: "application",
    statusLabel: stage === "Reviewing" && seededRandom() > 0.5 ? "Reviewing - Credit Pull Pending" : stage,
    requestedAmount: idx === 0 ? 89500 : Math.round(40000 + seededRandom() * 150000),
    currency: "USD",
    priority: pick(priorities),
    createdAt: randomDate(45),
    updatedAt: randomDate(5),
    salesOwner: pick(salesOwners),
    lenderApplicationId: seededRandom() > 0.5 ? `LA-${seeded()}` : null,
    buyerStandardCreditStipsCompleted: hasBuyerCreditPending(stips) ? "Not Submitted" : "Submitted",
    vendorStandardCreditStipsCompleted: hasVendorCreditPending(stips) ? "Not Submitted" : "Submitted",
    metadata: {
      createdBy: pick(["buyer", "vendor", "ops"]),
      sourceChannel: pick(["Buyer-direct", "marketing vendor link", "custom vendor link", "API"]),
      equipmentSelectionMethod: pick(["Manual Input", "Catalog", "Assisted"]),
      sourceCampaign: "Spring push",
      actionOwner: "substrate",
      actionLabel: "",
    },
    risk: {
      level: pick(riskLevels),
      reasons: [pick(riskBadges), pick(riskBadges)],
    },
    urgency: {
      level: seededRandom() > 0.7 ? "Overdue" : seededRandom() > 0.5 ? "Soon" : "Normal",
      ageSinceUpdateHours: Math.floor(seededRandom() * 72),
    },
    nextAction: { key: "None", label: "No next action" },
    exceptionTags:
      stage === "Incomplete" && vendorName === "Not provided"
        ? ["Missing vendor"]
        : [],
  };

  const offers: FinancingOffer[] = [];
  
  if (stage === "Offered") {
    // Generating offer step - create cases for different actors
    if (caseType % 5 === 0) {
      // Lender action - no active offer, lender needs to send credit stips list
      // No offers or only expired offers
      if (caseType % 2 === 0) {
        offers.push(createOffer("Expired", idx + 20));
      }
    } else {
      // Other cases have active offers
      offers.push(createOffer("Active", idx));
      if (caseType % 3 === 0) {
        offers.push(createOffer("Expired", idx + 10));
      }
    }
  } else if (stage === "Loan docs requested") {
    // Post-offer documents - should have active offer
    offers.push(createOffer("Active", idx));
  } else if (stage === "Complete") {
    offers.push(createOffer("Active", idx));
  } else if (stage === "Buyer rejected") {
    // Substrate handling buyer rejection
    offers.push(createOffer("Expired", idx));
    offers.push(createOffer("Active", idx + 5));
  } else if (stage === "Expired") {
    offers.push(createOffer("Expired", idx));
  } else if (stage === "Reviewing") {
    // Matching lender step - lender might be making decision
    // Some cases have expired offers from previous attempts
    if (caseType % 4 === 0) {
      offers.push(createOffer("Expired", idx));
    }
  }

  const step = determineStep(stage, "substrate");
  const state = determineState(stage, step, stips, offers);
  const actionKey =
    state.actor === "buyer"
      ? "Request buyer credit stips"
      : state.actor === "vendor"
      ? "Request vendor credit stips"
      : state.actor === "lender"
      ? "Add offer"
      : state.actor === "substrate"
      ? "Resolve exceptions"
      : "None";
  application.nextAction = { key: actionKey, label: state.name };
  application.metadata.actionOwner = state.actor;
  application.metadata.actionLabel = state.name;
  application.step = step;
  if (application.exceptionTags.includes("Missing vendor")) {
    application.exceptionTags = application.exceptionTags.filter((t) => t !== "Missing vendor");
  }

  const response = createApplicationResponse(owner, unit, vendorName, stage, idx);
  const buyer: Buyer = {
    id: `by-${seeded()}`,
    legalName: `${owner.lastName} Fabrication LLC`,
    email: owner.email,
    federalTaxId: response.federalTaxId,
    status: "Active",
    businessDetails: {
      type: "LLC",
    },
    financialMetrics: {},
    ownersFromApplication: [owner],
  };

  const vendor: Vendor = {
    id: `vn-${seeded()}`,
    name: vendorName,
    email: vendorName === "Not provided" ? null : `contact@${(vendorName as string).replace(/\s+/g, "").toLowerCase()}.com`,
    description: vendorName === "Not provided" ? "Not provided" : `${vendorName} - heavy equipment dealer`,
    status: "Active",
    industryCodes: vendorName === "Not provided" ? "Not specified" : [pick(industries)],
  };

  return {
    application,
    buyer,
    vendor,
    machineUnits: [unit],
    applicationResponse: response,
    stips,
    offers,
  };
};

export function createMockApplications(): ApplicationRecord[] {
  // Reset seed for consistent generation - this ensures the same data every time
  seedCounter = 1000;
  randomSeed = 12345;
  
  const records: ApplicationRecord[] = [];
  let idx = 0;
  stagePlan.forEach(({ stage, count }) => {
    for (let i = 0; i < count; i += 1) {
      records.push(createRecordForStage(stage, idx));
      idx += 1;
    }
  });
  return records;
}

// Generate mock applications with a fixed seed to ensure consistent ordering on refresh
// The seed is reset in createMockApplications() to guarantee the same data every time
export const MOCK_APPLICATIONS: ApplicationRecord[] = createMockApplications();
function mapStageToStep(stage: ApplicationStage, actionOwner: string): ApplicationStep {
  switch (stage) {
    case "Incomplete":
    case "Reviewing":
      return "application";
    case "Need more info":
      return actionOwner === "substrate" ? "matching lender" : "generating offer";
    case "Offered":
    case "Lender declined":
    case "Buyer rejected":
    case "Expired":
      return "generating offer";
    case "Loan docs requested":
      return "post-offer documents";
    case "Complete":
      return "complete";
    default:
      return "application";
  }
}
