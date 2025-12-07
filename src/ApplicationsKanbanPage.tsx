import React, { useMemo, useState } from "react";
import {
  MOCK_APPLICATIONS,
  ApplicationRecord,
  ApplicationStage,
  Stipulation,
  FinancingOffer,
} from "./mockApplications";
import { PipelineGlance } from "./components/PipelineGlance";
import { TablePane } from "./components/TablePane";
import { ApplicationDetailPage } from "./components/ApplicationDetailPage";
import { ManageStipsPage } from "./components/ManageStipsPage";
import { getSubstrateActions } from "./components/actionHelpers";
import { cn, stepOrder } from "./components/utils";
import { Badge, Button } from "./components/ui/index";

// Minimal shadcn-style primitives (lightweight placeholders for this take-home)
const Card = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("rounded-lg border bg-white shadow-sm", className)} {...props} />
);
const CardHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-4 pb-2", className)} {...props} />
);
const CardContent = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-4 pt-0", className)} {...props} />
);
const CardTitle = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn("text-base font-semibold", className)} {...props} />
);

const Input = ({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    className={cn(
      "w-full rounded-md border border-neutral-200 px-3 py-2 text-sm focus:border-black focus:outline-none",
      className,
    )}
    {...props}
  />
);

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children?: React.ReactNode;
}

const Sheet: React.FC<SheetProps> = ({
  open,
  onOpenChange,
  children,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex">
      <div className="flex-1" onClick={() => onOpenChange(false)} />
      <div className="h-full w-full max-w-xl overflow-y-auto border-l bg-white shadow-2xl">
        {children}
      </div>
    </div>
  );
};

// Helper logic

const hasActiveOffer = (offers: FinancingOffer[]) => offers.some((o) => o.status === "Active");
const hasExpiredOffer = (offers: FinancingOffer[]) => offers.some((o) => o.status === "Expired");
const topActiveOfferAmount = (offers: FinancingOffer[]) =>
  offers.filter((o) => o.status === "Active").sort((a, b) => b.approvedAmount - a.approvedAmount)[0]
    ?.approvedAmount;
const offerExpiresSoon = (offers: FinancingOffer[]) => {
  const now = Date.now();
  const sevenDays = 1000 * 60 * 60 * 24 * 7;
  return offers.some((o) => new Date(o.expirationDate).getTime() - now <= sevenDays && o.status === "Active");
};

const buyerCreditStipsNotSubmitted = (stips: Stipulation[]) =>
  stips.some((s) => s.category === "Credit" && s.party === "Buyer" && s.status === "Not Submitted");
const vendorCreditStipsNotSubmitted = (stips: Stipulation[]) =>
  stips.some((s) => s.category === "Credit" && s.party === "Vendor" && s.status === "Not Submitted");
const approvalOrFundingOutstanding = (stips: Stipulation[]) =>
  stips.some(
    (s) =>
      (s.category === "Approval" || s.category === "Funding") &&
      s.status === "Not Submitted",
  );

const equipmentSummary = (record: ApplicationRecord) => {
  const first = record.machineUnits[0];
  if (!first) return "Equipment not specified";
  const counts = record.machineUnits.length;
  const conditions = new Set(record.machineUnits.map((u) => u.condition));
  const conditionSummary =
    conditions.size === 1 ? `${[...conditions][0]}` : `${record.machineUnits.length} units mixed`;
  return `${first.machineModel.manufacturerName} ${first.machineModel.modelName} • ${counts} unit${counts > 1 ? "s" : ""} • ${conditionSummary}`;
};

const ageLabel = (hours: number) => {
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  if (days === 0) return `${hours}h`;
  if (remainingHours === 0) return `${days}d`;
  return `${days}d ${remainingHours}h`;
};

const getAgeColor = (hours: number) => {
  if (hours < 24) return "text-green-600"; // Less than 1 day - green (not urgent)
  if (hours < 48) return "text-neutral-600"; // 1-2 days - neutral
  if (hours < 72) return "text-amber-600"; // 2-3 days - amber (getting urgent)
  return "text-red-600"; // 3+ days - red (urgent)
};

const sortRecords = (records: ApplicationRecord[], _sort?: string) => {
  const sorted = [...records];
  sorted.sort((a, b) => {
    // Sort by urgency (age since last update) - most urgent (highest age) first
    return b.application.urgency.ageSinceUpdateHours - a.application.urgency.ageSinceUpdateHours;
  });
  return sorted;
};

// Components
export default function RickoverPage() {
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"substrate" | "all" | "starred">("substrate");
  const [starredIds, setStarredIds] = useState<Set<string>>(
    new Set(["fa-1003", "fa-1012", "fa-1022", "fa-1030", "fa-1060", "fa-1090"])
  );

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    let records = [...MOCK_APPLICATIONS];

    if (viewMode === "substrate") {
      records = records.filter((r) => {
        // Filter out completed applications from inbox
        if (r.application.step === "complete") return false;
        return r.application.metadata.actionOwner === "substrate";
      });
    } else if (viewMode === "starred") {
      records = records.filter((r) => starredIds.has(r.application.id));
    }

    if (query) {
      records = records.filter((r) => {
        const target = [
          r.buyer.legalName,
          r.vendor.name || "",
          r.application.id,
          ...r.machineUnits.map((u) => `${u.machineModel.manufacturerName} ${u.machineModel.modelName}`),
        ]
          .join(" ")
          .toLowerCase();
        return target.includes(query);
      });
    }

    return records;
  }, [search, viewMode, starredIds]);

  const groupedForTable = useMemo(() => {
    const buckets: Record<string, ApplicationRecord[]> = {
      application: [],
      "matching lender": [],
      "generating offer": [],
      "post-offer documents": [],
      complete: [],
    };
    filteredRecords.forEach((r) => buckets[r.application.step].push(r));
    stepOrder.forEach((step) => {
      buckets[step] = sortRecords(buckets[step], "updatedAt");
    });
    return buckets;
  }, [filteredRecords]);

  const flatSorted = useMemo(() => sortRecords([...filteredRecords], "updatedAt"), [filteredRecords]);

  const pipelineSummary = useMemo(() => {
    const owners: Array<"substrate" | "buyer" | "vendor" | "lender"> = ["substrate", "buyer", "vendor", "lender"];
    return stepOrder.map((step) => {
      const records = MOCK_APPLICATIONS.filter((r) => r.application.step === step);
      const byOwner = owners.reduce<Record<string, number>>((acc, owner) => {
        acc[owner] = records.filter((r) => (r.application.metadata.actionOwner ?? "substrate") === owner).length;
        return acc;
      }, {});
      const total = records.length;
      return { step, total, byOwner };
    });
  }, []);

  const [openStages, setOpenStages] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    stepOrder.forEach((s) => {
      initial[s] = true;
    });
    return initial;
  });

  const [previewRecordId, setPreviewRecordId] = useState<string | null>(null);
  const [detailRecordId, setDetailRecordId] = useState<string | null>(null);
  const [detailInitialTab, setDetailInitialTab] = useState<"buyer" | "vendor" | "metadata" | "equipment" | "offers" | "stipulations" | undefined>(undefined);
  const [manageStipsRecordId, setManageStipsRecordId] = useState<string | null>(null);

  const previewRecord = previewRecordId 
    ? MOCK_APPLICATIONS.find(r => r.application.id === previewRecordId) || null
    : null;

  const detailRecord = detailRecordId 
    ? MOCK_APPLICATIONS.find(r => r.application.id === detailRecordId) || null
    : null;
  
  const manageStipsRecord = manageStipsRecordId
    ? MOCK_APPLICATIONS.find(r => r.application.id === manageStipsRecordId) || null
    : null;

  return (
    <div className="flex h-screen flex-col gap-4 bg-neutral-50 p-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="text-2xl font-bold text-neutral-900">Rickover</div>
          <AuthButton />
        </div>
        <Card className="border-neutral-200">
          <CardHeader className="pb-4">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by buyer, vendor, application ID, manufacturer/model..."
            />
          </CardHeader>
        </Card>
      </div>
      <div className="grid flex-1 grid-cols-1 items-start gap-4 lg:grid-cols-[2fr,1fr] min-h-0">
        <div className="h-full min-h-0">
          <TablePane
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            groupedForTable={groupedForTable}
            flatSorted={flatSorted}
            openStages={openStages}
            setOpenStages={setOpenStages}
            ApplicationRow={ApplicationRow}
            starredIds={starredIds}
            onToggleStar={(id) => {
              setStarredIds((prev) => {
                const next = new Set(prev);
                if (next.has(id)) {
                  next.delete(id);
                } else {
                  next.add(id);
                }
                return next;
              });
            }}
            onOpenPreview={(id) => setPreviewRecordId(id)}
          />
        </div>
        <div className="h-full min-h-0">
          <PipelineGlance summary={pipelineSummary} />
        </div>
      </div>
      {previewRecord && (
        <ApplicationPreviewSheet
          open={previewRecordId !== null}
          onOpenChange={(open) => {
            if (!open) {
              setPreviewRecordId(null);
            }
          }}
          record={previewRecord}
          onOpenDetail={(initialTab) => {
            setDetailRecordId(previewRecord.application.id);
            setDetailInitialTab(initialTab);
            setPreviewRecordId(null);
          }}
        />
      )}
      {detailRecord && !manageStipsRecord && (
        <ApplicationDetailPage
          record={detailRecord}
          onClose={() => {
            setDetailRecordId(null);
            setDetailInitialTab(undefined);
          }}
          onOpenManageStips={() => setManageStipsRecordId(detailRecord.application.id)}
          initialTab={detailInitialTab}
        />
      )}
      {manageStipsRecord && (
        <ManageStipsPage
          record={manageStipsRecord}
          onClose={() => setManageStipsRecordId(null)}
        />
      )}
    </div>
  );
}

const AuthButton = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-2 py-1 hover:opacity-70 transition-opacity"
      >
        <div className="h-8 w-8 rounded-full bg-neutral-200 flex items-center justify-center">
          <svg className="h-5 w-5 text-neutral-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <span className="text-sm font-medium text-neutral-700">Account</span>
        <svg className="h-4 w-4 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 z-20 w-56 rounded-lg border border-neutral-200 bg-white shadow-lg">
            <div className="p-4 border-b border-neutral-200">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-neutral-200 flex items-center justify-center">
                  <svg className="h-6 w-6 text-neutral-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div>
                  <div className="text-sm font-medium text-neutral-900">Account</div>
                  <div className="text-xs text-neutral-500">user@example.com</div>
                </div>
              </div>
            </div>
            <div className="p-2">
              <button className="w-full text-left px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-md transition-colors">
                Settings
              </button>
              <button className="w-full text-left px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-md transition-colors">
                Sign out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};


const ApplicationRow = ({ 
  record, 
  isStarred, 
  onToggleStar,
  onOpenPreview
}: { 
  record: ApplicationRecord;
  isStarred: boolean;
  onToggleStar: () => void;
  onOpenPreview: (id: string) => void;
}) => {

  const { application } = record;
  const offerAmount = topActiveOfferAmount(record.offers);
  const statusLabel = computeStatusLabel(record);
  const statusColor = statusBadgeClass(record);
  const ownerLabel = actionOwnerLabel(record);

  return (
    <>
      <div
        className="group grid cursor-pointer grid-cols-[1.8fr,1fr,1fr,0.8fr] items-center gap-2 border-b border-neutral-200 px-3 py-2 transition hover:bg-neutral-50 text-sm"
        onClick={() => onOpenPreview(record.application.id)}
      >
        <div className="min-w-0 flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleStar();
            }}
            className="flex-shrink-0 text-yellow-400 hover:text-yellow-500 transition-colors"
            aria-label={isStarred ? "Unstar" : "Star"}
          >
            {isStarred ? (
              <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
              </svg>
            ) : (
              <svg className="w-4 h-4 stroke-current fill-none" viewBox="0 0 20 20" strokeWidth="1.5">
                <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
              </svg>
            )}
          </button>
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-neutral-900 truncate">
              {record.buyer.legalName}
              <span className="ml-1 text-[11px] text-neutral-500">{application.id}</span>
            </div>
            <div className="text-xs text-neutral-600 truncate">{equipmentSummary(record)}</div>
          </div>
        </div>
        <div className="text-neutral-800">
          ${application.requestedAmount.toLocaleString()}
          {offerAmount ? (
            <span className="ml-2 text-xs text-emerald-700">Offer ${offerAmount.toLocaleString()}</span>
          ) : null}
        </div>
        <div className="flex items-center gap-1 text-xs text-neutral-800 overflow-hidden">
          <Badge className={cn("flex items-center gap-1 px-2 py-0.5 flex-shrink-0", statusColor)}>
            <span className={cn("h-2 w-2 rounded-full", statusDotClass(record))} />
            <span className="capitalize whitespace-nowrap">{ownerLabel}</span>
            <span className="text-neutral-700">•</span>
            <span className="whitespace-nowrap">{statusLabel}</span>
          </Badge>
          {record.application.exceptionTags.slice(0, 1).map((tag) => (
            <Badge key={tag} className="border-red-200 bg-red-50 text-red-800 px-2 py-0.5 flex-shrink-0 whitespace-nowrap">
              {tag}
            </Badge>
          ))}
        </div>
        <div className={cn("text-xs font-medium text-right", getAgeColor(application.urgency.ageSinceUpdateHours))}>
          {ageLabel(application.urgency.ageSinceUpdateHours)}
        </div>
      </div>
    </>
  );
};

const computeStatusLabel = (record: ApplicationRecord) => {
  const owner = record.application.metadata.actionOwner as string | undefined;
  const label = (record.application.metadata.actionLabel as string | undefined) || record.application.nextAction.label;
  return label || "Ready";
};

const statusBadgeClass = (record: ApplicationRecord) => {
  const owner = record.application.metadata.actionOwner as string | undefined;
  if (owner === "substrate") return "border-red-200 bg-red-50 text-red-800";
  if (owner === "buyer") return "border-sky-200 bg-sky-50 text-sky-800";
  if (owner === "vendor") return "border-amber-200 bg-amber-50 text-amber-800";
  if (owner === "lender") return "border-pink-200 bg-pink-50 text-pink-800";
  return "border-neutral-200 bg-neutral-50 text-neutral-800";
};

const statusDotClass = (record: ApplicationRecord) => {
  const owner = record.application.metadata.actionOwner as string | undefined;
  if (owner === "substrate") return "bg-red-500";
  if (owner === "buyer") return "bg-sky-500";
  if (owner === "vendor") return "bg-amber-500";
  if (owner === "lender") return "bg-pink-500";
  return "bg-neutral-400";
};

const actionOwnerLabel = (record: ApplicationRecord) => {
  const owner = record.application.metadata.actionOwner as string | undefined;
  if (owner === "substrate") return "substrate";
  if (owner === "buyer") return "buyer";
  if (owner === "vendor") return "vendor";
  if (owner === "lender") return "lender";
  if (owner === "none") return "none";
  return "unknown";
};


const ApplicationPreviewSheet = ({
  open,
  onOpenChange,
  record,
  onOpenDetail,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  record: ApplicationRecord;
  onOpenDetail: (initialTab?: "buyer" | "vendor" | "metadata" | "equipment" | "offers" | "stipulations") => void;
}) => {
  const { application, stips } = record;
  const offerAmount = topActiveOfferAmount(record.offers);
  const actionOwner = application.metadata.actionOwner || "none";
  const substrateActions = getSubstrateActions(record);
  const actionOwnerColors: Record<string, string> = {
    substrate: "bg-red-500",
    buyer: "bg-sky-500",
    vendor: "bg-amber-500",
    lender: "bg-pink-500",
    none: "bg-neutral-400",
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

  // Get stips status based on step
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

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <div className="sticky top-0 border-b bg-white p-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="text-sm font-semibold text-neutral-900">{record.buyer.legalName}</div>
            </div>
            <div className="text-xs text-neutral-500">{application.id}</div>
          </div>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </div>

      {/* Prominent Next Action Section - Only show if not complete */}
      {application.step !== "complete" && (
        <div
          className={cn(
            "border-b p-4",
            actionOwner === "substrate" && "bg-red-50 border-red-200",
            actionOwner === "buyer" && "bg-sky-50 border-sky-200",
            actionOwner === "vendor" && "bg-amber-50 border-amber-200",
            actionOwner === "lender" && "bg-pink-50 border-pink-200",
            actionOwner === "none" && "bg-neutral-50 border-neutral-200"
          )}
        >
          <div className="mb-2 flex items-center gap-2">
            <span
              className={cn(
                "h-2.5 w-2.5 rounded-full",
                actionOwnerColors[actionOwner] || "bg-neutral-400"
              )}
            />
            <span className="text-xs font-medium uppercase tracking-wide text-neutral-600">
              {actionOwner === "none" ? "No Action Required" : `Action Required: ${actionOwner}`}
            </span>
          </div>
        <div className="mb-3 text-base font-bold text-neutral-900">{application.nextAction.label}</div>
        {application.exceptionTags.length > 0 && (
          <div className="mb-3">
            <Badge className="border-red-200 bg-red-100 text-red-800 text-xs">
              {application.exceptionTags[0]}
            </Badge>
          </div>
        )}
          <div className="flex flex-wrap gap-2">
            {actionOwner === "substrate" && substrateActions.length > 0 ? (
              substrateActions.map((action, idx) => (
                <Button
                  key={idx}
                  className={cn(
                    "flex-1 min-w-[140px] border-0 rounded-sm px-4 py-2 text-sm font-medium whitespace-nowrap",
                    "bg-red-500 hover:bg-red-600 text-white"
                  )}
                  onClick={() => {
                    if (action === "manage stips" || action === "process approval stips") {
                      onOpenDetail("stipulations");
                    } else {
                      onOpenDetail();
                    }
                  }}
                >
                  {action}
                </Button>
              ))
            ) : actionOwner !== "none" ? (
              <Button
                className={cn(
                  "w-full border-0 rounded-sm px-4 py-2 text-sm font-medium",
                  actionOwner === "buyer" && "bg-sky-600 hover:bg-sky-700",
                  actionOwner === "vendor" && "bg-amber-600 hover:bg-amber-700",
                  actionOwner === "lender" && "bg-pink-600 hover:bg-pink-700"
                )}
                onClick={(e) => {
                  e.preventDefault();
                  onOpenDetail();
                }}
              >
                {actionOwner === "buyer" ? "Ping Buyer" : actionOwner === "vendor" ? "Ping Vendor" : "Ping Lender"}
              </Button>
            ) : (
              <Button
                className="w-full border-0 rounded-sm px-4 py-2 text-sm font-medium bg-neutral-600 hover:bg-neutral-700"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenDetail();
                }}
              >
                View Full Details
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="space-y-3 p-4 text-sm text-neutral-800">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-neutral-500">Buyer</div>
            <div className="font-medium">{record.buyer.legalName}</div>
          </div>
          <div>
            <div className="text-xs text-neutral-500">Vendor</div>
            <div className="font-medium">{record.vendor.name}</div>
          </div>
          <div>
            <div className="text-xs text-neutral-500">Requested</div>
            <div className="font-medium">${application.requestedAmount.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs text-neutral-500">Offer</div>
            <div className="font-medium">{offerAmount ? `$${offerAmount.toLocaleString()}` : "—"}</div>
          </div>
          <div>
            <div className="text-xs text-neutral-500">Equipment</div>
            <div className="font-medium">{equipmentSummary(record)}</div>
          </div>
          <div>
            <div className="text-xs text-neutral-500">Step</div>
            <div className="font-medium">{application.step}</div>
          </div>
          <div>
            <div className="text-xs text-neutral-500">Source Channel</div>
            <div className="font-medium">{application.metadata.sourceChannel}</div>
          </div>
          <div>
            <div className="text-xs text-neutral-500">Last Updated At</div>
            <div className="font-medium">{formatDateTime(application.updatedAt)}</div>
          </div>
        </div>

        <div>
          <div className="text-xs text-neutral-500">Stips</div>
          <div className="text-sm">
            Approval: {getApprovalStipsStatus()}
            <br />
            Credit: {getCreditStipsStatus()}
            <br />
            Funding: {getFundingStipsStatus()}
          </div>
        </div>

        <Button variant="outline" className="w-full" onClick={(e) => {
          e.preventDefault();
          onOpenDetail();
        }}>
          View Full Details →
        </Button>
      </div>
    </Sheet>
  );
};
