"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { activities, categories, type Activity } from "@/lib/activities";
import {
  type TimeSlot,
  type CalendarPlacement,
  type CustomItem,
  type Flight,
  type Meeting,
  TIME_SLOTS,
  PX_PER_HOUR,
  getTripDays,
  formatDay,
  getDayOfWeek,
  whoIsHere,
  flights,
  meetings,
  activityConfigs,
  getActivityConfig,
  canPlaceActivity,
} from "@/lib/calendar-data";

// ── Types ────────────────────────────────────────────────────────────
type DragItem = {
  activityId: string;
  fromDay?: string;
  fromSlot?: TimeSlot;
};

// ── Helpers ──────────────────────────────────────────────────────────
function durationToHeight(hours: number): number {
  return Math.max(hours * PX_PER_HOUR, 32);
}

function formatHour(h: number): string {
  const hr = Math.floor(h);
  const min = Math.round((h - hr) * 60);
  const ampm = hr >= 12 && hr < 24 ? "PM" : "AM";
  const h12 = hr === 0 ? 12 : hr > 12 ? hr - 12 : hr;
  return `${h12}:${min.toString().padStart(2, "0")} ${ampm}`;
}

const categoryColors: Record<string, string> = {};
categories.forEach((c) => {
  categoryColors[c.key] = c.bg;
});

function getCatColor(actId: string): { bg: string; border: string } {
  const act = activities.find((a) => a.id === actId);
  if (!act) return { bg: "#f3f4f6", border: "#d1d5db" };
  const cat = categories.find((c) => c.key === act.category);
  return { bg: cat?.bg || "#f3f4f6", border: cat?.color || "#d1d5db" };
}

// ── Settings Modal ───────────────────────────────────────────────────
function SettingsModal({
  placement,
  activity,
  onSave,
  onRemove,
  onClose,
}: {
  placement: CalendarPlacement;
  activity: Activity;
  onSave: (p: CalendarPlacement) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const [dur, setDur] = useState(placement.durationHours);

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl p-5 w-80 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-bold text-sm mb-3">{activity.name}</h3>
        <label className="block text-xs text-[#666] mb-1">
          Duration (hours)
        </label>
        <input
          type="number"
          min={0.5}
          max={12}
          step={0.5}
          value={dur}
          onChange={(e) => setDur(parseFloat(e.target.value) || 1)}
          className="w-full border border-[#ddd] rounded-lg px-3 py-2 text-sm mb-3"
        />
        <div className="flex gap-2">
          <button
            onClick={() => {
              onSave({ ...placement, durationHours: dur });
              onClose();
            }}
            className="flex-1 bg-[#1a1a2e] text-white text-xs font-semibold py-2 rounded-lg hover:bg-[#2d2d5e]"
          >
            Save
          </button>
          <button
            onClick={() => {
              onRemove();
              onClose();
            }}
            className="flex-1 bg-red-50 text-red-600 text-xs font-semibold py-2 rounded-lg hover:bg-red-100"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Custom Item Modal ────────────────────────────────────────────────
function CustomItemModal({
  initial,
  onSave,
  onRemove,
  onClose,
}: {
  initial?: CustomItem;
  onSave: (item: CustomItem) => void;
  onRemove?: () => void;
  onClose: () => void;
}) {
  const days = getTripDays();
  const [label, setLabel] = useState(initial?.label || "");
  const [detail, setDetail] = useState(initial?.detail || "");
  const [day, setDay] = useState(initial?.day || days[0]);
  const [slot, setSlot] = useState<TimeSlot>(initial?.slot || "evening");
  const [dur, setDur] = useState(initial?.durationHours || 2);
  const [color, setColor] = useState(initial?.color || "#ec4899");

  const colorOptions = [
    { value: "#ec4899", label: "Pink" },
    { value: "#f59e0b", label: "Amber" },
    { value: "#10b981", label: "Green" },
    { value: "#6366f1", label: "Indigo" },
    { value: "#ef4444", label: "Red" },
    { value: "#8b5cf6", label: "Purple" },
    { value: "#06b6d4", label: "Cyan" },
    { value: "#f97316", label: "Orange" },
  ];

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl p-5 w-[340px] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-bold text-sm mb-3">
          {initial ? "Edit Item" : "Add Custom Item"}
        </h3>

        <label className="block text-xs text-[#666] mb-1">Name *</label>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="e.g. Dinner at Pujol"
          className="w-full border border-[#ddd] rounded-lg px-3 py-2 text-sm mb-2"
          autoFocus
        />

        <label className="block text-xs text-[#666] mb-1">Details</label>
        <input
          type="text"
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          placeholder="e.g. 8:30 PM reservation, Tennyson 133"
          className="w-full border border-[#ddd] rounded-lg px-3 py-2 text-sm mb-2"
        />

        <div className="grid grid-cols-2 gap-2 mb-2">
          <div>
            <label className="block text-xs text-[#666] mb-1">Day</label>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="w-full border border-[#ddd] rounded-lg px-2 py-2 text-sm"
            >
              {days.map((d) => (
                <option key={d} value={d}>
                  {formatDay(d)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#666] mb-1">Time</label>
            <select
              value={slot}
              onChange={(e) => setSlot(e.target.value as TimeSlot)}
              className="w-full border border-[#ddd] rounded-lg px-2 py-2 text-sm"
            >
              {TIME_SLOTS.map((ts) => (
                <option key={ts.key} value={ts.key}>
                  {ts.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <div>
            <label className="block text-xs text-[#666] mb-1">
              Duration (hours)
            </label>
            <input
              type="number"
              min={0.5}
              max={12}
              step={0.5}
              value={dur}
              onChange={(e) => setDur(parseFloat(e.target.value) || 1)}
              className="w-full border border-[#ddd] rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[#666] mb-1">Color</label>
            <div className="flex gap-1.5 flex-wrap pt-1">
              {colorOptions.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setColor(c.value)}
                  className={`w-6 h-6 rounded-full border-2 transition-all ${
                    color === c.value
                      ? "border-[#1a1a2e] scale-110"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: c.value }}
                  title={c.label}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              if (!label.trim()) return;
              onSave({
                id: initial?.id || `custom-${Date.now()}`,
                label: label.trim(),
                detail: detail.trim() || undefined,
                day,
                slot,
                durationHours: dur,
                color,
              });
              onClose();
            }}
            disabled={!label.trim()}
            className="flex-1 bg-[#1a1a2e] text-white text-xs font-semibold py-2 rounded-lg hover:bg-[#2d2d5e] disabled:opacity-40"
          >
            {initial ? "Save" : "Add"}
          </button>
          {initial && onRemove && (
            <button
              onClick={() => {
                onRemove();
                onClose();
              }}
              className="flex-1 bg-red-50 text-red-600 text-xs font-semibold py-2 rounded-lg hover:bg-red-100"
            >
              Remove
            </button>
          )}
          <button
            onClick={onClose}
            className="px-4 text-xs text-[#888] font-semibold py-2 rounded-lg hover:bg-gray-100"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Custom Item Block ───────────────────────────────────────────────
function CustomItemBlock({
  item,
  onEdit,
}: {
  item: CustomItem;
  onEdit: () => void;
}) {
  const h = durationToHeight(item.durationHours);
  return (
    <div
      className="rounded-lg border-l-[3px] px-2 py-1 text-[11px] leading-tight relative group cursor-pointer"
      style={{
        height: h,
        minHeight: 32,
        backgroundColor: `${item.color || "#ec4899"}18`,
        borderLeftColor: item.color || "#ec4899",
      }}
      onClick={onEdit}
    >
      <div className="font-bold truncate pr-5">{item.label}</div>
      {h > 40 && item.detail && (
        <div className="text-[10px] text-[#888] truncate">{item.detail}</div>
      )}
      {h <= 40 && (
        <div className="text-[10px] text-[#888]">{item.durationHours}h</div>
      )}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onEdit();
        }}
        className="absolute top-1 right-1 w-5 h-5 rounded bg-white/70 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
      >
        ✎
      </button>
    </div>
  );
}

// ── Placed Activity Block ────────────────────────────────────────────
function PlacedBlock({
  placement,
  onSettings,
  onDragStart,
}: {
  placement: CalendarPlacement;
  onSettings: () => void;
  onDragStart: (e: React.DragEvent) => void;
}) {
  const act = activities.find((a) => a.id === placement.activityId);
  if (!act) return null;
  const colors = getCatColor(placement.activityId);
  const h = durationToHeight(placement.durationHours);

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="rounded-lg border-l-[3px] px-2 py-1 cursor-grab active:cursor-grabbing relative group text-[11px] leading-tight overflow-hidden"
      style={{
        height: h,
        minHeight: 32,
        backgroundColor: colors.bg,
        borderLeftColor: colors.border,
      }}
    >
      <div className="font-bold truncate pr-5">{act.name}</div>
      {h > 40 && (
        <div className="text-[10px] text-[#888] truncate">
          {placement.durationHours}h
        </div>
      )}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onSettings();
        }}
        className="absolute top-1 right-1 w-5 h-5 rounded bg-white/70 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
      >
        ⚙
      </button>
    </div>
  );
}

// ── Flight Block ─────────────────────────────────────────────────────
function FlightBlock({ flight }: { flight: Flight }) {
  return (
    <div className="rounded-lg border-l-[3px] border-l-[#1a1a2e] bg-[#f1f0fb] px-2 py-1.5 text-[11px] leading-tight">
      <div className="font-bold">{flight.label}</div>
      <div className="text-[10px] text-[#666] mt-0.5">{flight.detail}</div>
    </div>
  );
}

// ── Meeting Block ────────────────────────────────────────────────────
function MeetingBlock({ meeting }: { meeting: Meeting }) {
  const dur = meeting.endHour - meeting.startHour;
  return (
    <div
      className="rounded-lg border-l-[3px] border-l-[#f59e0b] bg-[#fffbeb] px-2 py-1 text-[11px] leading-tight"
      style={{ height: durationToHeight(dur), minHeight: 28 }}
    >
      <div className="font-bold truncate">{meeting.label}</div>
      <div className="text-[10px] text-[#888]">
        {formatHour(meeting.startHour)}–{formatHour(meeting.endHour)}
        {meeting.movable && (
          <span className="ml-1 text-[#f59e0b] font-semibold">Movable</span>
        )}
      </div>
    </div>
  );
}

// ── Drop Zone (one cell in the grid) ─────────────────────────────────
function DropZone({
  day,
  slot,
  placements,
  flightsHere,
  meetingsHere,
  customItemsHere,
  dragItem,
  onDrop,
  onSettings,
  onDragStartPlaced,
  onEditCustom,
}: {
  day: string;
  slot: TimeSlot;
  placements: CalendarPlacement[];
  flightsHere: Flight[];
  meetingsHere: Meeting[];
  customItemsHere: CustomItem[];
  dragItem: DragItem | null;
  onDrop: (day: string, slot: TimeSlot) => void;
  onSettings: (p: CalendarPlacement) => void;
  onDragStartPlaced: (p: CalendarPlacement) => void;
  onEditCustom: (item: CustomItem) => void;
}) {
  const [over, setOver] = useState(false);

  // Determine if current drag item can be placed here
  let canDrop = false;
  if (dragItem) {
    const cfg = getActivityConfig(dragItem.activityId);
    if (cfg) canDrop = canPlaceActivity(cfg, day, slot);
  }

  return (
    <div
      className={`min-h-[60px] border border-dashed rounded-lg p-1 transition-colors space-y-1 ${
        over && canDrop
          ? "bg-green-50 border-green-300"
          : over && !canDrop
          ? "bg-red-50 border-red-300"
          : "border-[#e5e5e5] bg-[#fafafa]"
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (canDrop) onDrop(day, slot);
      }}
    >
      {flightsHere.map((f) => (
        <FlightBlock key={f.id} flight={f} />
      ))}
      {meetingsHere.map((m) => (
        <MeetingBlock key={m.id} meeting={m} />
      ))}
      {customItemsHere.map((ci) => (
        <CustomItemBlock key={ci.id} item={ci} onEdit={() => onEditCustom(ci)} />
      ))}
      {placements.map((p) => (
        <PlacedBlock
          key={p.activityId}
          placement={p}
          onSettings={() => onSettings(p)}
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = "move";
            onDragStartPlaced(p);
          }}
        />
      ))}
    </div>
  );
}

// ── Sidebar Activity Card ────────────────────────────────────────────
function SidebarCard({
  activity,
  config,
  onDragStart,
}: {
  activity: Activity;
  config: (typeof activityConfigs)[0] | undefined;
  onDragStart: (e: React.DragEvent) => void;
}) {
  const colors = getCatColor(activity.id);
  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="rounded-lg border-l-[3px] px-2.5 py-2 cursor-grab active:cursor-grabbing hover:shadow-sm transition-shadow"
      style={{ backgroundColor: colors.bg, borderLeftColor: colors.border }}
    >
      <div className="font-bold text-[12px] leading-tight">{activity.name}</div>
      <div className="text-[10px] text-[#888] mt-0.5">
        {config?.defaultDurationHours || 2}h ·{" "}
        {config?.allowedSlots.join(", ") || "any"}
      </div>
      {activity.date && (
        <div className="text-[10px] text-[#b45309] mt-0.5">{activity.date}</div>
      )}
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────
export default function CalendarPage() {
  const [placements, setPlacements] = useState<CalendarPlacement[]>([]);
  const [customItems, setCustomItems] = useState<CustomItem[]>([]);
  const [dragItem, setDragItem] = useState<DragItem | null>(null);
  const [settingsTarget, setSettingsTarget] = useState<CalendarPlacement | null>(null);
  const [customModal, setCustomModal] = useState<{ mode: "add" | "edit"; item?: CustomItem } | null>(null);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState("");
  const [sidebarFilter, setSidebarFilter] = useState("all");
  const calRef = useRef<HTMLDivElement>(null);

  const days = getTripDays();

  // ── Persistence ──────────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/calendar");
      const data = await res.json();
      if (data && typeof data === "object") {
        // Support both old format (array) and new format ({placements, customItems})
        if (Array.isArray(data)) {
          setPlacements(data);
        } else {
          if (Array.isArray(data.placements)) setPlacements(data.placements);
          if (Array.isArray(data.customItems)) setCustomItems(data.customItems);
        }
      }
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const saveData = async (nextPlacements: CalendarPlacement[], nextCustom: CustomItem[]) => {
    setPlacements(nextPlacements);
    setCustomItems(nextCustom);
    setSaving(true);
    try {
      await fetch("/api/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ placements: nextPlacements, customItems: nextCustom }),
      });
      setLastSaved(new Date().toLocaleTimeString());
    } catch {
      fetchData();
    }
    setSaving(false);
  };

  const savePlacements = (next: CalendarPlacement[]) => saveData(next, customItems);
  const saveCustomItems = (next: CustomItem[]) => saveData(placements, next);

  // ── Drag handlers ────────────────────────────────────────────────
  const handleDragStartSidebar = (activityId: string) => (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = "move";
    setDragItem({ activityId });
  };

  const handleDragStartPlaced = (p: CalendarPlacement) => {
    setDragItem({ activityId: p.activityId, fromDay: p.day, fromSlot: p.slot });
  };

  const handleDrop = (day: string, slot: TimeSlot) => {
    if (!dragItem) return;
    const cfg = getActivityConfig(dragItem.activityId);
    if (!cfg || !canPlaceActivity(cfg, day, slot)) return;

    let next = placements.filter((p) => p.activityId !== dragItem.activityId);
    const existing = placements.find((p) => p.activityId === dragItem.activityId);
    next.push({
      activityId: dragItem.activityId,
      day,
      slot,
      durationHours: existing?.durationHours || cfg.defaultDurationHours,
    });
    savePlacements(next);
    setDragItem(null);
  };

  const handleSettingsSave = (p: CalendarPlacement) => {
    const next = placements.map((x) =>
      x.activityId === p.activityId ? p : x
    );
    savePlacements(next);
  };

  const handleRemove = (activityId: string) => {
    savePlacements(placements.filter((p) => p.activityId !== activityId));
  };

  // ── Derived data ─────────────────────────────────────────────────
  const placedIds = new Set(placements.map((p) => p.activityId));
  const unplacedActivities = activities.filter((a) => !placedIds.has(a.id));
  const filteredUnplaced =
    sidebarFilter === "all"
      ? unplacedActivities
      : unplacedActivities.filter((a) => a.category === sidebarFilter);

  return (
    <main className="flex h-screen overflow-hidden" onDragEnd={() => setDragItem(null)}>
      {/* ── Sidebar ──────────────────────────────────────────────── */}
      <aside className="w-[240px] flex-shrink-0 border-r border-[#e5e5e5] bg-white flex flex-col">
        <div className="p-3 border-b border-[#e5e5e5]">
          <h2 className="font-bold text-sm text-[#1a1a2e] mb-2">Activities</h2>
          <select
            value={sidebarFilter}
            onChange={(e) => setSidebarFilter(e.target.value)}
            className="w-full text-xs border border-[#ddd] rounded-lg px-2 py-1.5"
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
          {filteredUnplaced.length === 0 && (
            <p className="text-xs text-[#999] text-center py-4">
              {placedIds.size === activities.length
                ? "All activities placed!"
                : "No unplaced activities in this category."}
            </p>
          )}
          {filteredUnplaced.map((a) => (
            <SidebarCard
              key={a.id}
              activity={a}
              config={getActivityConfig(a.id)}
              onDragStart={handleDragStartSidebar(a.id)}
            />
          ))}
        </div>
        <div className="p-3 border-t border-[#e5e5e5] text-center">
          <a
            href="/"
            className="text-xs text-[#4338ca] font-semibold hover:underline"
          >
            ← Back to Voting
          </a>
          {lastSaved && (
            <div className="text-[10px] text-[#999] mt-1">
              {saving ? "Saving..." : `Saved ${lastSaved}`}
            </div>
          )}
        </div>
      </aside>

      {/* ── Calendar Grid ────────────────────────────────────────── */}
      <div ref={calRef} className="flex-1 overflow-auto bg-[#faf7f2]">
        <div className="p-4">
          <h1 className="text-xl font-bold text-[#1a1a2e] mb-1">
            Trip Planner
          </h1>
          <div className="flex items-center gap-3 mb-4">
            <p className="text-xs text-[#888]">
              Drag activities from the sidebar into time slots. Click ⚙ to adjust duration.
            </p>
            <button
              onClick={() => setCustomModal({ mode: "add" })}
              className="flex-shrink-0 bg-[#1a1a2e] text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-[#2d2d5e] transition-colors"
            >
              + Add Item
            </button>
          </div>

          {/* Grid */}
          <div className="inline-grid" style={{ gridTemplateColumns: `80px repeat(${days.length}, 170px)` }}>
            {/* Header row */}
            <div /> {/* corner */}
            {days.map((d) => {
              const here = whoIsHere(d, "afternoon");
              return (
                <div key={d} className="text-center pb-2 px-1">
                  <div className="font-bold text-xs text-[#1a1a2e]">
                    {formatDay(d)}
                  </div>
                  <div className="flex justify-center gap-0.5 mt-1">
                    {here.map((p) => (
                      <span
                        key={p.key}
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: p.color }}
                        title={p.label}
                      />
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Time slot rows */}
            {TIME_SLOTS.map((ts) => (
              <>
                <div
                  key={`label-${ts.key}`}
                  className="text-[11px] font-semibold text-[#888] pr-2 pt-2 text-right"
                >
                  {ts.label}
                  <div className="text-[9px] font-normal text-[#bbb]">
                    {formatHour(ts.startHour)}–{formatHour(ts.endHour > 24 ? ts.endHour - 24 : ts.endHour)}
                  </div>
                </div>
                {days.map((d) => {
                  const cellPlacements = placements.filter(
                    (p) => p.day === d && p.slot === ts.key
                  );
                  const cellFlights = flights.filter(
                    (f) => f.day === d && f.slot === ts.key
                  );
                  const cellMeetings = meetings.filter(
                    (m) => m.day === d && m.slot === ts.key
                  );
                  const cellCustom = customItems.filter(
                    (ci) => ci.day === d && ci.slot === ts.key
                  );
                  return (
                    <DropZone
                      key={`${d}-${ts.key}`}
                      day={d}
                      slot={ts.key}
                      placements={cellPlacements}
                      flightsHere={cellFlights}
                      meetingsHere={cellMeetings}
                      customItemsHere={cellCustom}
                      dragItem={dragItem}
                      onDrop={handleDrop}
                      onSettings={setSettingsTarget}
                      onDragStartPlaced={handleDragStartPlaced}
                      onEditCustom={(item) => setCustomModal({ mode: "edit", item })}
                    />
                  );
                })}
              </>
            ))}
          </div>
        </div>
      </div>

      {/* ── Settings Modal ───────────────────────────────────────── */}
      {settingsTarget && (
        <SettingsModal
          placement={settingsTarget}
          activity={
            activities.find((a) => a.id === settingsTarget.activityId)!
          }
          onSave={handleSettingsSave}
          onRemove={() => handleRemove(settingsTarget.activityId)}
          onClose={() => setSettingsTarget(null)}
        />
      )}

      {/* ── Custom Item Modal ─────────────────────────────────────── */}
      {customModal && (
        <CustomItemModal
          initial={customModal.item}
          onSave={(item) => {
            if (customModal.mode === "edit") {
              saveCustomItems(customItems.map((ci) => (ci.id === item.id ? item : ci)));
            } else {
              saveCustomItems([...customItems, item]);
            }
          }}
          onRemove={
            customModal.mode === "edit" && customModal.item
              ? () => saveCustomItems(customItems.filter((ci) => ci.id !== customModal.item!.id))
              : undefined
          }
          onClose={() => setCustomModal(null)}
        />
      )}
    </main>
  );
}
