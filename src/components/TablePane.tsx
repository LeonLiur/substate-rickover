import React from "react";
import { ApplicationRecord } from "../mockApplications";
import { stepOrder, getStepBackgroundColor, capitalizeStepName } from "./utils";
import { Badge, Button } from "./ui/index";
import { cn } from "./utils";

interface TablePaneProps {
  viewMode: "substrate" | "all" | "starred";
  onViewModeChange: (mode: "substrate" | "all" | "starred") => void;
  groupedForTable: Record<string, ApplicationRecord[]>;
  flatSorted: ApplicationRecord[];
  openStages: Record<string, boolean>;
  setOpenStages: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  ApplicationRow: React.ComponentType<{ 
    record: ApplicationRecord;
    isStarred: boolean;
    onToggleStar: () => void;
    onOpenPreview: (id: string) => void;
  }>;
  starredIds: Set<string>;
  onToggleStar: (id: string) => void;
  onOpenPreview: (id: string) => void;
}

export const TablePane = ({
  viewMode,
  onViewModeChange,
  groupedForTable,
  flatSorted,
  openStages,
  setOpenStages,
  ApplicationRow,
  starredIds,
  onToggleStar,
  onOpenPreview,
}: TablePaneProps) => {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2">
        <div className="text-sm font-semibold text-neutral-900">Queue</div>
        <div className="flex rounded-md border border-neutral-200">
          <Button
            variant={viewMode === "substrate" ? "default" : "ghost"}
            size="sm"
            onClick={() => onViewModeChange("substrate")}
          >
            Inbox
          </Button>
          <Button
            variant={viewMode === "starred" ? "default" : "ghost"}
            size="sm"
            onClick={() => onViewModeChange("starred")}
          >
            Starred
          </Button>
          <Button
            variant={viewMode === "all" ? "default" : "ghost"}
            size="sm"
            onClick={() => onViewModeChange("all")}
          >
            All Applications
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-[1.8fr,1fr,1fr,0.8fr] gap-3 border-b border-neutral-200 px-4 py-2 text-[11px] font-medium uppercase tracking-wide text-neutral-500">
        <div>Buyer / Equipment</div>
        <div>Amount</div>
        <div>Action</div>
        <div className="text-right">Last Update</div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {viewMode === "substrate" ? (
          <>
            {stepOrder.map((step) => {
              const records = groupedForTable[step];
              if (!records.length) return null;
              const open = openStages[step];
              return (
                <div key={step} className={getStepBackgroundColor(step)}>
                  <button
                    className={cn("flex w-full items-center justify-between border-b border-neutral-200 px-3 py-2 text-left text-sm font-semibold text-neutral-800 hover:bg-neutral-100/50", getStepBackgroundColor(step))}
                    onClick={() =>
                      setOpenStages((prev) => ({
                        ...prev,
                        [step]: !prev[step],
                      }))
                    }
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{open ? "▾" : "▸"}</span>
                      <span>{capitalizeStepName(step)}</span>
                      <Badge className="border-neutral-200 bg-white text-neutral-800">{records.length}</Badge>
                    </div>
                  </button>
                  {open &&
                    (records.length ? (
                      records.map((record) => (
                        <ApplicationRow 
                          key={record.application.id} 
                          record={record}
                          isStarred={starredIds.has(record.application.id)}
                          onToggleStar={() => onToggleStar(record.application.id)}
                          onOpenPreview={onOpenPreview}
                        />
                      ))
                    ) : (
                      <div className="border-b border-neutral-200 px-3 py-2 text-sm text-neutral-500">
                        No applications in this step
                      </div>
                    ))}
                </div>
              );
            })}
            {!flatSorted.length && (
              <div className="p-4 text-sm text-neutral-500">
                No substrate-owned actions right now. Switch to "All Applications" to view everything.
              </div>
            )}
          </>
        ) : (
          <>
            {stepOrder.map((step) => {
              const records = groupedForTable[step];
              const open = openStages[step];
              return (
                <div key={step} className={getStepBackgroundColor(step)}>
                  <button
                    className={cn("flex w-full items-center justify-between border-b border-neutral-200 px-3 py-2 text-left text-sm font-semibold text-neutral-800 hover:bg-neutral-100/50", getStepBackgroundColor(step))}
                    onClick={() =>
                      setOpenStages((prev) => ({
                        ...prev,
                        [step]: !prev[step],
                      }))
                    }
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{open ? "▾" : "▸"}</span>
                      <span>{capitalizeStepName(step)}</span>
                      <Badge className="border-neutral-200 bg-white text-neutral-800">{records.length}</Badge>
                    </div>
                  </button>
                  {open &&
                    (records.length ? (
                      records.map((record) => (
                        <ApplicationRow 
                          key={record.application.id} 
                          record={record}
                          isStarred={starredIds.has(record.application.id)}
                          onToggleStar={() => onToggleStar(record.application.id)}
                          onOpenPreview={onOpenPreview}
                        />
                      ))
                    ) : (
                      <div className="border-b border-neutral-200 px-3 py-2 text-sm text-neutral-500">
                        No applications in this step
                      </div>
                    ))}
                </div>
              );
            })}
            {!flatSorted.length && (
              <div className="p-4 text-sm text-neutral-500">
                {viewMode === "starred" ? "No starred applications." : "No applications found."}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

