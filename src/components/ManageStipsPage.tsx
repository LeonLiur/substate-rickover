import React, { useState } from "react";
import { ApplicationRecord, Stipulation } from "../mockApplications";
import { Badge, Button } from "./ui/index";
import { cn } from "./utils";

interface ManageStipsPageProps {
  record: ApplicationRecord;
  onClose: () => void;
}

type StipState = "parse" | "submit" | "submitted";

const determineStipState = (
  actionLabel: string,
  stips: Stipulation[]
): StipState => {
  // Parse states: substrate received stips from lender, needs to select which to send to buyer
  if (
    actionLabel === "parse approval stips" ||
    actionLabel === "enrich credit stips" ||
    actionLabel === "enrich funding stips"
  ) {
    return "parse";
  }
  
  // Submit states: substrate is waiting on stips from lender/buyer
  if (
    actionLabel === "submit approval stips" ||
    actionLabel === "submit buyer credit stips" ||
    actionLabel === "submit vendor credit stips" ||
    actionLabel === "submit buyer funding stips" ||
    actionLabel === "submit vendor funding stips"
  ) {
    return "submit";
  }
  
  // Default: check if all relevant stips are submitted
  const hasNotSubmitted = stips.some((s) => s.status === "Not Submitted");
  return hasNotSubmitted ? "submit" : "submitted";
};

export const ManageStipsPage = ({ record, onClose }: ManageStipsPageProps) => {
  const { application, stips } = record;
  const actionLabel = application.metadata.actionLabel || application.nextAction.label;
  const state = determineStipState(actionLabel, stips);
  
  const [selectedStips, setSelectedStips] = useState<Set<string>>(new Set());
  
  // Get stips relevant to the current action
  const getRelevantStips = (): Stipulation[] => {
    if (state === "parse") {
      // In parse state, show stips that were received from lender (status: Submitted)
      // These are stips that substrate needs to review and select which to forward to buyer
      if (actionLabel === "parse approval stips") {
        return stips.filter((s) => s.category === "Approval" && s.status === "Submitted");
      } else if (actionLabel === "enrich credit stips") {
        return stips.filter((s) => s.category === "Credit" && s.status === "Submitted");
      } else if (actionLabel === "enrich funding stips") {
        return stips.filter((s) => s.category === "Funding" && s.status === "Submitted");
      }
    } else if (state === "submit") {
      // In submit state, show stips that are needed but not yet submitted
      if (actionLabel === "submit approval stips") {
        return stips.filter((s) => s.category === "Approval" && s.status === "Not Submitted");
      } else if (actionLabel === "submit buyer credit stips") {
        return stips.filter((s) => s.category === "Credit" && s.party === "Buyer" && s.status === "Not Submitted");
      } else if (actionLabel === "submit vendor credit stips") {
        return stips.filter((s) => s.category === "Credit" && s.party === "Vendor" && s.status === "Not Submitted");
      } else if (actionLabel === "submit buyer funding stips") {
        return stips.filter((s) => s.category === "Funding" && s.party === "Buyer" && s.status === "Not Submitted");
      } else if (actionLabel === "submit vendor funding stips") {
        return stips.filter((s) => s.category === "Funding" && s.party === "Vendor" && s.status === "Not Submitted");
      }
    } else {
      // Submitted state: show all submitted stips
      return stips.filter((s) => s.status === "Submitted");
    }
    return [];
  };
  
  const relevantStips = getRelevantStips();
  
  const handleToggleStip = (stipId: string) => {
    setSelectedStips((prev) => {
      const next = new Set(prev);
      if (next.has(stipId)) {
        next.delete(stipId);
      } else {
        next.add(stipId);
      }
      return next;
    });
  };
  
  const handleSendToBuyer = () => {
    // In a real app, this would send the selected stips to the buyer
    alert(`Sending ${selectedStips.size} stips to buyer...`);
  };
  
  const handleRemind = () => {
    // In a real app, this would send a reminder
    alert("Sending reminder...");
  };
  
  const getCategoryFromAction = (): string => {
    if (actionLabel.includes("approval")) return "Approval";
    if (actionLabel.includes("credit")) return "Credit";
    if (actionLabel.includes("funding")) return "Funding";
    return "All";
  };
  
  const category = getCategoryFromAction();
  
  return (
    <div className="fixed inset-0 z-50 flex h-screen flex-col bg-neutral-50">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-neutral-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={onClose}>
              ← Back
            </Button>
            <div>
              <div className="text-lg font-semibold text-neutral-900">Manage Stips</div>
              <div className="text-xs text-neutral-500">{application.id}</div>
            </div>
          </div>
          <Badge
            className={cn(
              state === "parse" && "border-blue-200 bg-blue-50 text-blue-800",
              state === "submit" && "border-amber-200 bg-amber-50 text-amber-800",
              state === "submitted" && "border-green-200 bg-green-50 text-green-800"
            )}
          >
            {state === "parse" && "Parse Stips"}
            {state === "submit" && "Waiting on Stips"}
            {state === "submitted" && "Stips Submitted"}
          </Badge>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl">
          {/* State Description */}
          <div className="mb-6 rounded-lg border border-neutral-200 bg-white p-4">
            <div className="text-sm font-medium text-neutral-900">
              {state === "parse" && (
                <>
                  Substrate received stips from lender. Review and select which stips are needed, then send the request to the buyer.
                </>
              )}
              {state === "submit" && (
                <>
                  Substrate is waiting on stips from {actionLabel.includes("buyer") ? "buyer" : actionLabel.includes("vendor") ? "vendor" : "lender/buyer"}. 
                  Review the status of requested stips and send reminders if needed.
                </>
              )}
              {state === "submitted" && (
                <>
                  All stips have been submitted and are ready for review.
                </>
              )}
            </div>
            <div className="mt-2 text-xs text-neutral-500">
              Category: {category} • Action: {actionLabel}
            </div>
          </div>
          
          {/* Stips List */}
          {relevantStips.length === 0 ? (
            <div className="rounded-lg border border-neutral-200 bg-white p-8 text-center text-neutral-500">
              No stips found for this state.
            </div>
          ) : (
            <div className="space-y-4">
              {relevantStips.map((stip) => (
                <div
                  key={stip.id}
                  className={cn(
                    "rounded-lg border p-4 transition-colors",
                    state === "parse" && selectedStips.has(stip.id)
                      ? "border-blue-500 bg-blue-50"
                      : "border-neutral-200 bg-white",
                    state === "submit" && "border-neutral-200 bg-white",
                    state === "submitted" && "border-green-200 bg-green-50"
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {state === "parse" && (
                          <input
                            type="checkbox"
                            checked={selectedStips.has(stip.id)}
                            onChange={() => handleToggleStip(stip.id)}
                            className="h-4 w-4 rounded border-neutral-300 text-blue-600 focus:ring-blue-500"
                          />
                        )}
                        <div className="font-medium text-neutral-900">{stip.title}</div>
                      </div>
                      <div className="mt-1 text-sm text-neutral-600">{stip.description}</div>
                      <div className="mt-2 flex items-center gap-3 text-xs text-neutral-500">
                        <span>Party: {stip.party}</span>
                        <span>•</span>
                        <span>Category: {stip.category}</span>
                        {stip.data.fileS3Keys.length > 0 && (
                          <>
                            <span>•</span>
                            <span>Files: {stip.data.fileS3Keys.length}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="ml-4">
                      <Badge
                        className={cn(
                          stip.status === "Submitted"
                            ? "border-green-200 bg-green-50 text-green-800"
                            : "border-red-200 bg-red-50 text-red-800"
                        )}
                      >
                        {stip.status}
                      </Badge>
                    </div>
                  </div>
                  
                  {/* Show received status in submit state */}
                  {state === "submit" && (
                    <div className="mt-3 rounded border border-neutral-200 bg-neutral-50 p-2 text-xs">
                      <div className="font-medium text-neutral-700">Status:</div>
                      <div className="mt-1 text-neutral-600">
                        {stip.status === "Not Submitted" ? (
                          <span className="text-red-600">Not yet received</span>
                        ) : (
                          <span className="text-green-600">Received</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Footer Actions */}
      <div className="sticky bottom-0 border-t bg-white p-4 shadow-lg">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div className="text-sm text-neutral-600">
            {state === "parse" && (
              <>
                {selectedStips.size} of {relevantStips.length} stips selected
              </>
            )}
            {state === "submit" && (
              <>
                {relevantStips.filter((s) => s.status === "Submitted").length} of {relevantStips.length} stips received
              </>
            )}
            {state === "submitted" && (
              <>
                All {relevantStips.length} stips submitted
              </>
            )}
          </div>
          <div className="flex gap-2">
            {state === "parse" && (
              <Button
                onClick={handleSendToBuyer}
                disabled={selectedStips.size === 0}
                className={selectedStips.size === 0 ? "opacity-50 cursor-not-allowed" : ""}
              >
                Send to Buyer ({selectedStips.size})
              </Button>
            )}
            {state === "submit" && (
              <Button onClick={handleRemind} variant="outline">
                Send Reminder
              </Button>
            )}
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
