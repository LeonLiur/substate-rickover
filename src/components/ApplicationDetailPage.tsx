import React, { useState, useEffect } from "react";
import { ApplicationRecord, Stipulation } from "../mockApplications";
import { Badge, Button } from "./ui/index";
import { cn, capitalizeStepName, capitalizeOwnerName, capitalizeStageName } from "./utils";
import { getSubstrateActions } from "./actionHelpers";

interface ApplicationDetailPageProps {
  record: ApplicationRecord;
  onClose: () => void;
  onOpenManageStips?: () => void;
  initialTab?: TabType;
}

type TabType = "buyer" | "vendor" | "metadata" | "equipment" | "offers" | "stipulations";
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

export const ApplicationDetailPage = ({ record, onClose, onOpenManageStips, initialTab }: ApplicationDetailPageProps) => {
  const { application, buyer, vendor, machineUnits, applicationResponse, stips, offers } = record;
  const activeOffer = offers.find((o) => o.status === "Active");
  const actionOwner = application.metadata.actionOwner || "none";
  const substrateActions = getSubstrateActions(record);
  const actionOwnerColors: Record<string, string> = {
    substrate: "bg-red-500",
    buyer: "bg-sky-500",
    vendor: "bg-amber-500",
    lender: "bg-pink-500",
    none: "bg-neutral-400",
  };

  const [activeTab, setActiveTab] = useState<TabType>(initialTab || "buyer");
  
  // Update tab when initialTab changes
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  
  const actionLabel = application.metadata.actionLabel || application.nextAction.label;
  const stipState = determineStipState(actionLabel, stips);
  const [selectedStips, setSelectedStips] = useState<Set<string>>(new Set());

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStipsByCategory = (category: string) => {
    return stips.filter((s) => s.category === category);
  };

  // Helper to determine if a step has been reached
  const hasReachedStep = (targetStep: string): boolean => {
    const stepOrder = ["application", "matching lender", "generating offer", "post-offer documents", "complete"];
    const currentStepIndex = stepOrder.indexOf(application.step);
    const targetStepIndex = stepOrder.indexOf(targetStep);
    return currentStepIndex >= targetStepIndex;
  };

  // Get display value for stips based on step
  // Approval: needed for "matching lender" step
  // Credit: needed for "generating offer" step
  // Funding: needed for "post-offer documents" step
  const getApprovalStipsStatus = (): string => {
    if (application.step === "application") return "N/A";
    const approvalStips = stips.filter((s) => s.category === "Approval");
    if (approvalStips.length === 0) return "N/A";
    const allSubmitted = approvalStips.every((s) => s.status === "Submitted");
    return allSubmitted ? "Submitted" : "Not Submitted";
  };

  const getCreditStipsStatus = (): string => {
    if (application.step === "application" || application.step === "matching lender") return "N/A";
    const creditStips = stips.filter((s) => s.category === "Credit");
    if (creditStips.length === 0) return "N/A";
    const allSubmitted = creditStips.every((s) => s.status === "Submitted");
    return allSubmitted ? "Submitted" : "Not Submitted";
  };

  const getFundingStipsStatus = (): string => {
    if (application.step === "application" || application.step === "matching lender" || application.step === "generating offer") return "N/A";
    const fundingStips = stips.filter((s) => s.category === "Funding");
    if (fundingStips.length === 0) return "N/A";
    const allSubmitted = fundingStips.every((s) => s.status === "Submitted");
    return allSubmitted ? "Submitted" : "Not Submitted";
  };

  // Get source channel display (already in correct format)
  const getSourceChannelDisplay = (): string => {
    return application.metadata.sourceChannel;
  };

  // Get stips relevant to the current action for manage stips functionality
  const getRelevantStips = (): Stipulation[] => {
    if (stipState === "parse") {
      if (actionLabel === "parse approval stips") {
        return stips.filter((s) => s.category === "Approval" && s.status === "Submitted");
      } else if (actionLabel === "enrich credit stips") {
        return stips.filter((s) => s.category === "Credit" && s.status === "Submitted");
      } else if (actionLabel === "enrich funding stips") {
        return stips.filter((s) => s.category === "Funding" && s.status === "Submitted");
      }
    } else if (stipState === "submit") {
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
    alert(`Sending ${selectedStips.size} stips to buyer...`);
  };

  const handleRemind = () => {
    alert("Sending reminder...");
  };

  const getCategoryFromAction = (): string => {
    if (actionLabel.includes("approval")) return "Approval";
    if (actionLabel.includes("credit")) return "Credit";
    if (actionLabel.includes("funding")) return "Funding";
    return "All";
  };

  return (
    <div className="fixed inset-0 z-50 flex h-screen flex-col bg-neutral-50">
      {/* Header with Next Action */}
      <div className="sticky top-0 z-10 border-b bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-neutral-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={onClose}>
              ← Back
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <div className="text-lg font-semibold text-neutral-900">{buyer.legalName}</div>
              </div>
              <div className="text-xs text-neutral-500">{application.id}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="border-neutral-200 bg-neutral-50 text-neutral-800">
              {capitalizeStageName(application.stage)}
            </Badge>
            <Badge className="border-neutral-200 bg-neutral-50 text-neutral-800">
              {capitalizeStepName(application.step)}
            </Badge>
          </div>
        </div>

        {/* Prominent Next Action Section - Only show if not complete */}
        {application.step !== "complete" && (
          <div
            className={cn(
              "p-6",
              actionOwner === "substrate" && "bg-red-50 border-red-200",
              actionOwner === "buyer" && "bg-sky-50 border-sky-200",
              actionOwner === "vendor" && "bg-amber-50 border-amber-200",
              actionOwner === "lender" && "bg-pink-50 border-pink-200",
              actionOwner === "none" && "bg-neutral-50 border-neutral-200"
            )}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="mb-2 flex items-center gap-2">
                  <span
                    className={cn(
                      "h-3 w-3 rounded-full",
                      actionOwnerColors[actionOwner] || "bg-neutral-400"
                    )}
                  />
                  <span className="text-xs font-medium uppercase tracking-wide text-neutral-600">
                    {actionOwner === "none" ? "No Action Required" : `Action Required: ${capitalizeOwnerName(actionOwner)}`}
                  </span>
                </div>
                <div className="text-xl font-bold text-neutral-900">{application.nextAction.label}</div>
                {application.metadata.actionLabel && (
                  <div className="mt-1 text-sm text-neutral-600">{application.metadata.actionLabel}</div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
              {actionOwner === "substrate" && substrateActions.length > 0 ? (
                substrateActions.map((action, idx) => (
                  <Button
                    key={idx}
                    onClick={
                      action === "manage stips" || action === "process approval stips"
                        ? () => setActiveTab("stipulations")
                        : undefined
                    }
                    className={cn(
                      "min-w-[140px] whitespace-nowrap border-0 rounded-sm px-4 py-2 text-sm font-medium",
                      "bg-red-500 hover:bg-red-600 text-white"
                    )}
                  >
                    {action}
                  </Button>
                ))
              ) : actionOwner !== "none" ? (
                <Button
                  className={cn(
                    "min-w-[120px] border-0 rounded-sm px-4 py-2 text-sm font-medium",
                    actionOwner === "buyer" && "bg-sky-600 hover:bg-sky-700",
                    actionOwner === "vendor" && "bg-amber-600 hover:bg-amber-700",
                    actionOwner === "lender" && "bg-pink-600 hover:bg-pink-700"
                  )}
                >
                  {actionOwner === "buyer" ? "Ping Buyer" : actionOwner === "vendor" ? "Ping Vendor" : "Ping Lender"}
                </Button>
              ) : null}
              </div>
            </div>
            {application.exceptionTags.length > 0 && (
              <div className="mt-3">
                <Badge className="border-red-200 bg-red-100 text-red-800">
                  {application.exceptionTags[0]}
                </Badge>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Two Column Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Column - Overview */}
        <div className="w-80 border-r border-neutral-200 bg-white overflow-y-auto">
          <div className="p-6">
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-neutral-900 mb-4">Overview</h2>
              <div className="space-y-4 text-sm">
                <div>
                  <div className="text-xs font-medium text-neutral-500">Requested Amount</div>
                  <div className="text-lg font-semibold text-neutral-900">
                    ${application.requestedAmount.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Active Offer</div>
                  <div className="text-lg font-semibold text-neutral-900">
                    {activeOffer ? `$${activeOffer.approvedAmount.toLocaleString()}` : "—"}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Urgency</div>
                  <div className="font-medium text-neutral-900">{application.urgency.level}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Age</div>
                  <div className="font-medium text-neutral-900">
                    {Math.floor(application.urgency.ageSinceUpdateHours / 24)}d{" "}
                    {application.urgency.ageSinceUpdateHours % 24}h
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Created</div>
                  <div className="font-medium text-neutral-900">{formatDate(application.createdAt)}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Last Updated At</div>
                  <div className="font-medium text-neutral-900">{formatDateTime(application.updatedAt)}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Sales Owner</div>
                  <div className="font-medium text-neutral-900">{application.salesOwner.label}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Lender App ID</div>
                  <div className="font-medium text-neutral-900">
                    {application.lenderApplicationId || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Source Channel</div>
                  <div className="font-medium text-neutral-900">{getSourceChannelDisplay()}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Approval Stips</div>
                  <div className="font-medium text-neutral-900">{getApprovalStipsStatus()}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Credit Stips</div>
                  <div className="font-medium text-neutral-900">{getCreditStipsStatus()}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-neutral-500">Funding Stips</div>
                  <div className="font-medium text-neutral-900">{getFundingStipsStatus()}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Tabbed Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tab Header */}
          <div className="border-b border-neutral-200 bg-white">
            <div className="flex gap-1 px-4">
              <button
                onClick={() => setActiveTab("buyer")}
                className={cn(
                  "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                  activeTab === "buyer"
                    ? "border-black text-neutral-900"
                    : "border-transparent text-neutral-500 hover:text-neutral-700"
                )}
              >
                Buyer
              </button>
              <button
                onClick={() => setActiveTab("vendor")}
                className={cn(
                  "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                  activeTab === "vendor"
                    ? "border-black text-neutral-900"
                    : "border-transparent text-neutral-500 hover:text-neutral-700"
                )}
              >
                Vendor
              </button>
              <button
                onClick={() => setActiveTab("metadata")}
                className={cn(
                  "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                  activeTab === "metadata"
                    ? "border-black text-neutral-900"
                    : "border-transparent text-neutral-500 hover:text-neutral-700"
                )}
              >
                Metadata
              </button>
              <button
                onClick={() => setActiveTab("equipment")}
                className={cn(
                  "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                  activeTab === "equipment"
                    ? "border-black text-neutral-900"
                    : "border-transparent text-neutral-500 hover:text-neutral-700"
                )}
              >
                Equipment
              </button>
              {offers.length > 0 && (
                <button
                  onClick={() => setActiveTab("offers")}
                  className={cn(
                    "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                    activeTab === "offers"
                      ? "border-black text-neutral-900"
                      : "border-transparent text-neutral-500 hover:text-neutral-700"
                  )}
                >
                  Offers
                </button>
              )}
              <button
                onClick={() => setActiveTab("stipulations")}
                className={cn(
                  "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                  activeTab === "stipulations"
                    ? "border-black text-neutral-900"
                    : "border-transparent text-neutral-500 hover:text-neutral-700"
                )}
              >
                Stipulations
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto bg-neutral-50">
            <div className="p-6">
              {/* Buyer Tab */}
              {activeTab === "buyer" && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-900 mb-4">Buyer Information</h3>
                    <div className="space-y-4 text-sm">
                      <div>
                        <div className="text-xs font-medium text-neutral-500">Legal Name</div>
                        <div className="font-medium text-neutral-900">{buyer.legalName}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-neutral-500">Email</div>
                        <div className="font-medium text-neutral-900">{buyer.email}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-neutral-500">Federal Tax ID</div>
                        <div className="font-medium text-neutral-900">{buyer.federalTaxId}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-neutral-500">Business Type</div>
                        <div className="font-medium text-neutral-900">{buyer.businessDetails.type}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-neutral-500">Status</div>
                        <div className="font-medium text-neutral-900">{buyer.status}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-neutral-500">Credit Stips Status</div>
                        <div className="font-medium text-neutral-900">
                          {application.buyerStandardCreditStipsCompleted}
                        </div>
                      </div>
                      {buyer.ownersFromApplication.length > 0 && (
                        <div>
                          <div className="mb-2 text-xs font-medium text-neutral-500">Owners</div>
                          {buyer.ownersFromApplication.map((owner, idx) => (
                            <div key={idx} className="mb-2 rounded border border-neutral-200 p-3">
                              <div className="font-medium text-neutral-900">
                                {owner.firstName} {owner.lastName}
                              </div>
                              <div className="text-xs text-neutral-600">{owner.email}</div>
                              <div className="text-xs text-neutral-600">{owner.phone}</div>
                              <div className="text-xs text-neutral-600">
                                {owner.ownershipPercentage}% ownership
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Application Response Details */}
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-900 mb-4">Application Response</h3>
                    <div className="space-y-4 text-sm">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Business Name</div>
                          <div className="font-medium text-neutral-900">{applicationResponse.businessName}</div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Preferred Name</div>
                          <div className="font-medium text-neutral-900">{applicationResponse.preferredName}</div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Federal Tax ID</div>
                          <div className="font-medium text-neutral-900">{applicationResponse.federalTaxId}</div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Incorporation Type</div>
                          <div className="font-medium text-neutral-900">
                            {applicationResponse.incorporationType}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Incorporation State</div>
                          <div className="font-medium text-neutral-900">
                            {applicationResponse.incorporationState}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Incorporation Date</div>
                          <div className="font-medium text-neutral-900">
                            {formatDate(applicationResponse.incorporationDate)}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Repayment Range</div>
                          <div className="font-medium text-neutral-900">
                            {applicationResponse.repaymentMin} - {applicationResponse.repaymentMax}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Down Payment Range</div>
                          <div className="font-medium text-neutral-900">
                            {applicationResponse.downPaymentMin} - {applicationResponse.downPaymentMax}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Equipment Use</div>
                          <div className="font-medium text-neutral-900">{applicationResponse.equipmentUse}</div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Structure Preference</div>
                          <div className="font-medium text-neutral-900">
                            {applicationResponse.structurePreference}
                          </div>
                        </div>
                      </div>
                      {applicationResponse.fundingInformation.orderInvoiceS3Key && (
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Order Invoice</div>
                          <div className="font-medium text-neutral-900">
                            {applicationResponse.fundingInformation.orderInvoiceS3Key}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Vendor Tab */}
              {activeTab === "vendor" && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-900 mb-4">Vendor Information</h3>
                    <div className="space-y-4 text-sm">
                      <div>
                        <div className="text-xs font-medium text-neutral-500">Name</div>
                        <div className="font-medium text-neutral-900">{vendor.name}</div>
                      </div>
                      {vendor.email && (
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Email</div>
                          <div className="font-medium text-neutral-900">{vendor.email}</div>
                        </div>
                      )}
                      {vendor.description !== "Not provided" && (
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Description</div>
                          <div className="font-medium text-neutral-900">{vendor.description}</div>
                        </div>
                      )}
                      <div>
                        <div className="text-xs font-medium text-neutral-500">Status</div>
                        <div className="font-medium text-neutral-900">{vendor.status}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-neutral-500">Credit Stips Status</div>
                        <div className="font-medium text-neutral-900">
                          {application.vendorStandardCreditStipsCompleted}
                        </div>
                      </div>
                      {Array.isArray(vendor.industryCodes) && vendor.industryCodes.length > 0 && (
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Industry Codes</div>
                          <div className="font-medium text-neutral-900">{vendor.industryCodes.join(", ")}</div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Metadata Tab */}
              {activeTab === "metadata" && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-900 mb-4">Metadata</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-xs font-medium text-neutral-500">Created By</div>
                        <div className="font-medium text-neutral-900">{application.metadata.createdBy}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-neutral-500">Source Channel</div>
                        <div className="font-medium text-neutral-900">{application.metadata.sourceChannel}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-neutral-500">Equipment Selection</div>
                        <div className="font-medium text-neutral-900">
                          {application.metadata.equipmentSelectionMethod}
                        </div>
                      </div>
                      {application.metadata.sourceCampaign && (
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Source Campaign</div>
                          <div className="font-medium text-neutral-900">
                            {application.metadata.sourceCampaign as string}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Equipment Tab */}
              {activeTab === "equipment" && (
                <div className="space-y-4">
                  {machineUnits.map((unit, idx) => (
                    <div key={idx} className="rounded border border-neutral-200 bg-white p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-neutral-900">
                            {unit.machineModel.manufacturerName} {unit.machineModel.modelName}
                          </div>
                          <div className="text-xs text-neutral-500">Model Year: {unit.machineModel.modelYear}</div>
                        </div>
                        <Badge className="border-neutral-200 bg-neutral-50 text-neutral-800">
                          {unit.condition}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Price</div>
                          <div className="font-medium text-neutral-900">${unit.price.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">MSRP</div>
                          <div className="font-medium text-neutral-900">
                            ${unit.machineModel.msrp.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Vendor Unit ID</div>
                          <div className="font-medium text-neutral-900">{unit.vendorUnitId}</div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Title on Hand</div>
                          <div className="font-medium text-neutral-900">
                            {unit.unitMetadata.hasTitleOnHand ? "Yes" : "No"}
                          </div>
                        </div>
                        {unit.condition === "Used" && (
                          <div>
                            <div className="text-xs font-medium text-neutral-500">Service Records</div>
                            <div className="font-medium text-neutral-900">
                              {unit.usedUnitMetadata.hasServiceRecords ? "Yes" : "No"}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Offers Tab */}
              {activeTab === "offers" && offers.length > 0 && (
                <div className="space-y-4">
                  {offers.map((offer, idx) => (
                    <div
                      key={offer.id}
                      className={cn(
                        "rounded border p-4",
                        offer.status === "Active"
                          ? "border-green-200 bg-green-50"
                          : "border-neutral-200 bg-neutral-50"
                      )}
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-neutral-900">
                            ${offer.approvedAmount.toLocaleString()}
                          </div>
                          <div className="text-xs text-neutral-500">
                            {offer.structureType} • Expires: {formatDate(offer.expirationDate)}
                          </div>
                        </div>
                        <Badge
                          className={cn(
                            offer.status === "Active"
                              ? "border-green-200 bg-green-100 text-green-800"
                              : "border-neutral-200 bg-neutral-100 text-neutral-800"
                          )}
                        >
                          {offer.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Lender App ID</div>
                          <div className="font-medium text-neutral-900">{offer.lenderInternalAppId}</div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Total Fees</div>
                          <div className="font-medium text-neutral-900">${offer.totalFees.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Approval Date</div>
                          <div className="font-medium text-neutral-900">{formatDate(offer.approvalDate)}</div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-neutral-500">Created</div>
                          <div className="font-medium text-neutral-900">{formatDate(offer.createdAt)}</div>
                        </div>
                      </div>
                      {offer.termOptions.options.length > 0 && (
                        <div className="mt-4">
                          <div className="mb-2 text-xs font-medium text-neutral-500">Term Options</div>
                          {offer.termOptions.options.map((term, termIdx) => (
                            <div
                              key={termIdx}
                              className="mb-2 rounded border border-neutral-200 bg-white p-3 text-sm"
                            >
                              <div className="grid grid-cols-3 gap-4">
                                <div>
                                  <div className="text-xs text-neutral-500">Term</div>
                                  <div className="font-medium">{term.termMonths} months</div>
                                </div>
                                <div>
                                  <div className="text-xs text-neutral-500">APR</div>
                                  <div className="font-medium">{term.aprPercent}%</div>
                                </div>
                                <div>
                                  <div className="text-xs text-neutral-500">Monthly Payment</div>
                                  <div className="font-medium">${term.monthlyPayment.toLocaleString()}</div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Stipulations Tab with Manage Stips Logic */}
              {activeTab === "stipulations" && (
                <div className="space-y-6">
                  {/* State Description for Manage Stips */}
                  {(stipState === "parse" || stipState === "submit") && relevantStips.length > 0 && (
                    <div className="rounded-lg border border-neutral-200 bg-white p-4">
                      <div className="text-sm font-medium text-neutral-900">
                        {stipState === "parse" && (
                          <>
                            Substrate received stips from lender. Review and select which stips are needed, then send the request to the buyer.
                          </>
                        )}
                        {stipState === "submit" && (
                          <>
                            Substrate is waiting on stips from {actionLabel.includes("buyer") ? "buyer" : actionLabel.includes("vendor") ? "vendor" : "lender/buyer"}. 
                            Review the status of requested stips and send reminders if needed.
                          </>
                        )}
                      </div>
                      <div className="mt-2 text-xs text-neutral-500">
                        Category: {getCategoryFromAction()} • Action: {actionLabel}
                      </div>
                    </div>
                  )}

                  {/* Stips by Category */}
                  {["Credit", "Approval", "Funding"].map((category) => {
                    const categoryStips = getStipsByCategory(category);
                    if (categoryStips.length === 0) return null;
                    return (
                      <div key={category}>
                        <div className="mb-3 flex items-center justify-between">
                          <div className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
                            {category}
                          </div>
                          {stipState === "parse" && categoryStips.some((s) => relevantStips.includes(s)) && (
                            <Badge className="border-blue-200 bg-blue-50 text-blue-800 text-xs">
                              Select to forward
                            </Badge>
                          )}
                        </div>
                        <div className="space-y-3">
                          {categoryStips.map((stip) => {
                            const isRelevant = relevantStips.includes(stip);
                            const isSelected = selectedStips.has(stip.id);
                            return (
                              <div
                                key={stip.id}
                                className={cn(
                                  "rounded-lg border p-4 transition-colors",
                                  stipState === "parse" && isRelevant && isSelected
                                    ? "border-blue-500 bg-blue-50"
                                    : stipState === "parse" && isRelevant
                                    ? "border-blue-200 bg-blue-50/50"
                                    : stipState === "submitted" && stip.status === "Submitted"
                                    ? "border-green-200 bg-green-50"
                                    : "border-neutral-200 bg-white"
                                )}
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      {stipState === "parse" && isRelevant && (
                                        <input
                                          type="checkbox"
                                          checked={isSelected}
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
                                    {stipState === "submit" && isRelevant && (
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
                                {stip.data.fileS3Keys.length > 0 && (
                                  <div className="mt-2 text-xs text-neutral-500">
                                    Files: {stip.data.fileS3Keys.length}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {/* Action Buttons for Manage Stips */}
                  {(stipState === "parse" || stipState === "submit") && relevantStips.length > 0 && (
                    <div className="sticky bottom-0 border-t border-neutral-200 bg-white p-4 -mx-6 -mb-6 mt-6">
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-neutral-600">
                          {stipState === "parse" && (
                            <>
                              {selectedStips.size} of {relevantStips.length} stips selected
                            </>
                          )}
                          {stipState === "submit" && (
                            <>
                              {relevantStips.filter((s) => s.status === "Submitted").length} of {relevantStips.length} stips received
                            </>
                          )}
                        </div>
                        <div className="flex gap-2">
                          {stipState === "parse" && (
                            <Button
                              onClick={handleSendToBuyer}
                              disabled={selectedStips.size === 0}
                              className={selectedStips.size === 0 ? "opacity-50 cursor-not-allowed" : ""}
                            >
                              Send to Buyer ({selectedStips.size})
                            </Button>
                          )}
                          {stipState === "submit" && (
                            <Button onClick={handleRemind} variant="outline">
                              Send Reminder
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
