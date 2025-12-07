// Simple className joiner - using tailwind-merge for shadcn/ui compatibility
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: Array<string | undefined | false | null>) =>
  twMerge(clsx(inputs));

// Step order constant
import { ApplicationRecord } from "../mockApplications";

export const stepOrder: Array<ApplicationRecord["application"]["step"]> = [
  "application",
  "matching lender",
  "generating offer",
  "post-offer documents",
  "complete",
];

// Step background colors for consistency - using subtle neutral variations
export const getStepBackgroundColor = (step: string) => {
  const colors: Record<string, string> = {
    application: "bg-slate-50/40",
    "matching lender": "bg-neutral-50/40",
    "generating offer": "bg-stone-50/40",
    "post-offer documents": "bg-zinc-50/40",
    complete: "bg-neutral-50/20",
  };
  return colors[step] || "bg-neutral-50/20";
};

// Capitalize step names for display
export const capitalizeStepName = (step: string): string => {
  const stepMap: Record<string, string> = {
    application: "Application",
    "matching lender": "Matching Lender",
    "generating offer": "Generating Offer",
    "post-offer documents": "Post-Offer Documents",
    complete: "Complete",
  };
  return stepMap[step] || step.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

// Capitalize action owner names for display
export const capitalizeOwnerName = (owner: string): string => {
  const ownerMap: Record<string, string> = {
    substrate: "Substrate",
    buyer: "Buyer",
    vendor: "Vendor",
    lender: "Lender",
    none: "None",
  };
  return ownerMap[owner] || owner.charAt(0).toUpperCase() + owner.slice(1);
};

// Capitalize stage names for display
export const capitalizeStageName = (stage: string): string => {
  const stageMap: Record<string, string> = {
    "Incomplete": "Incomplete",
    "Reviewing": "Reviewing",
    "Offered": "Offered",
    "Loan docs requested": "Loan Docs Requested",
    "Complete": "Complete",
    "Need more info": "Need More Info",
    "Lender declined": "Lender Declined",
    "Buyer rejected": "Buyer Rejected",
    "Expired": "Expired",
  };
  return stageMap[stage] || stage.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

