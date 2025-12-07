import React, { useState, useEffect } from "react";
import { cn, getStepBackgroundColor, capitalizeStepName, capitalizeOwnerName } from "./utils";

interface PipelineGlanceProps {
  summary: Array<{ step: string; total: number; byOwner: Record<string, number> }>;
}

export const PipelineGlance = ({ summary }: PipelineGlanceProps) => {
  const colors: Record<string, string> = {
    substrate: "bg-red-500",
    buyer: "bg-sky-500",
    vendor: "bg-amber-500",
    lender: "bg-pink-500",
  };

  const totalApps = summary.reduce((acc, item) => acc + item.total, 0);
  const ownerOrder: Array<"substrate" | "buyer" | "vendor" | "lender"> = ["substrate", "buyer", "vendor", "lender"];

  const onSelectStep = (key: string) => {
    // placeholder for future interaction
    console.debug("select step", key);
  };
  const onSelectParty = (party: string) => {
    console.debug("select party", party);
  };

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-sm h-full overflow-hidden">
      <div className="flex items-center justify-between text-sm font-semibold text-neutral-900 flex-shrink-0">
        <span>Pipeline at a glance</span>
        <span className="text-xs font-normal text-neutral-500">Total apps: {totalApps}</span>
      </div>
      <div className="flex flex-col gap-3 flex-1 min-h-0 overflow-hidden">
        {summary.map(({ step, total, byOwner }) => {
          const segments = ownerOrder.map((owner) => ({ owner, count: byOwner[owner] || 0 }));
          const isComplete = step === "complete";
          const hasData = total > 0 && segments.some((s) => s.count > 0);
          return (
            <div
              key={step}
              className={cn(
                "rounded-lg border shadow-sm flex flex-col",
                isComplete ? "p-2.5 flex-shrink-0" : "p-3 flex-1 min-h-0",
                getStepBackgroundColor(step),
                isComplete ? "border-neutral-200 text-neutral-700" : "border-neutral-200",
              )}
              onClick={() => onSelectStep(step)}
            >
              <div className={cn(
                "flex items-center justify-between text-xs text-neutral-700 flex-shrink-0",
                isComplete ? "" : "mb-3"
              )}>
                <span className="font-semibold text-neutral-900">{capitalizeStepName(step)}</span>
                <span className="text-neutral-500">{total} apps</span>
              </div>
              {!isComplete && (
                <>
                  <div className="mt-3 h-12 flex-shrink-0 relative">
                    {!hasData ? (
                      <div className="w-full h-full bg-neutral-200 rounded" />
                    ) : (
                      <div className="w-full h-full flex rounded bg-neutral-100">
                        {segments
                          .filter((seg) => seg.count > 0)
                          .map((seg, idx) => {
                            const width = `${Math.max((seg.count / Math.max(total, 1)) * 100, 4)}%`;
                            return (
                              <SegmentBar
                                key={idx}
                                owner={seg.owner}
                                width={width}
                                color={colors[seg.owner] || "bg-neutral-300"}
                                count={seg.count}
                                onSelect={() => onSelectParty(seg.owner)}
                              />
                            );
                          })}
                      </div>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-neutral-600 flex-shrink-0">
                    {ownerOrder.map((owner) => (
                      <span key={owner} className="inline-flex items-center gap-1">
                        <span className={`h-2 w-2 rounded-full ${colors[owner]}`} />
                        <span>{capitalizeOwnerName(owner)}</span>
                        <span>{byOwner[owner] || 0}</span>
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const SegmentBar = ({
  owner,
  width,
  color,
  count,
  onSelect,
}: {
  owner: string;
  width: string;
  color: string;
  count: number;
  onSelect: () => void;
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipRef, setTooltipRef] = useState<HTMLDivElement | null>(null);

  return (
    <>
      <div
        className={cn(
          "h-full cursor-pointer transition-opacity hover:opacity-80 flex items-center justify-center",
          color
        )}
        style={{ width }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        ref={setTooltipRef}
      >
        <span className="text-[10px] text-white font-medium opacity-0 hover:opacity-100 transition-opacity">
          {count}
        </span>
      </div>
      {showTooltip && tooltipRef && (
        <Tooltip targetElement={tooltipRef} text={`${capitalizeOwnerName(owner)}'s action`} />
      )}
    </>
  );
};

const Tooltip = ({ targetElement, text }: { targetElement: HTMLDivElement; text: string }) => {
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    const updatePosition = () => {
      const rect = targetElement.getBoundingClientRect();
      setPosition({
        top: rect.top - 8, // 8px above the element (mb-2 = 8px)
        left: rect.left + rect.width / 2, // Center of the element
      });
    };

    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);

    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [targetElement]);

  return (
    <div
      className="fixed z-[9999] pointer-events-none"
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`,
        transform: 'translate(-50%, -100%)',
      }}
    >
      <div className="px-2 py-1 bg-neutral-900 text-white text-xs rounded shadow-lg whitespace-nowrap mb-1">
        {text}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
          <div className="border-4 border-transparent border-t-neutral-900"></div>
        </div>
      </div>
    </div>
  );
};


