import { ApplicationRecord } from "../mockApplications";

// Mapping of action states to substrate actions
const ACTION_MAP: Record<string, string | string[]> = {
  "complete application": "ping buyer",
  "parse approval stips": "process approval stips",
  "submit approval stips": "ping buyer",
  "make lending decision": "ping lender",
  "lender declined": "search backups",
  "offer expired": "search backups",
  "send credit stips list": "ping lender",
  "enrich credit stips": "manage stips",
  "make offer decision": "ping buyer",
  "buyer rejected": ["renegotiate with lender", "search backups", "contact buyer"],
  "submit buyer credit stips": "ping buyer",
  "submit vendor credit stips": "ping vendor",
  "sign loan document": "ping buyer",
  "enrich funding stips": "manage stips",
  "submit buyer funding stips": "ping buyer",
  "submit vendor funding stips": "ping vendor",
  "complete workflow": "",
};

export const getSubstrateActions = (record: ApplicationRecord): string[] => {
  const actionLabel = record.application.metadata.actionLabel || record.application.nextAction.label;
  const actions = ACTION_MAP[actionLabel];
  
  if (!actions) return [];
  if (actions === "") return []; // Empty string means no action
  if (Array.isArray(actions)) return actions;
  return [actions];
};

