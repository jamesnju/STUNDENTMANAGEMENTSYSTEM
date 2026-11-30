"use client";

import { useState, useMemo, useEffect } from "react";
import { useTeacherTimetable } from "@/hooks/useTeacher";
import { Badge } from "@/components/ui/Badge";
import {
  Loader2, Calendar, Clock, MapPin,
  LayoutGrid, List, Users
} from "lucide-react";

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
const DAY_LABELS: Record<string, string> = {
  MONDAY: "Mon", TUESDAY: "Tue", WEDNESDAY: "Wed",
  THURSDAY: "Thu", FRIDAY: "Fri", SATURDAY: "Sat", SUNDAY: "Sun",
};

function periodRange(period: any): string {
  const p = Number(period);
  if (isNaN(p)) return `Period ${period}`;
  const startHour = 8 + (p - 1);
  const endHour = startHour + 1;
  const fmt = (h: number) => `${String(h).padStart(2, "0")}:00`;
  return `${fmt(startHour)} – ${fmt(endHour)}`;
}

export default function TeacherTimetablePage() {
  const { data: slots, isLoading } = useTeacherTimetable();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selectedClassId, setSelectedClassId] = useState<string>("all");

  // Debugging: Log the data to see what the backend is actually returning
  useEffect(() => {
    if (slots) {
      console.log("📅 RAW TIMETABLE DATA:", slots);
    }
  }, [slots]);

  // Extract unique classes from the timetable slots
  const classes = useMemo(() => {
    if (!slots || !Array.isArray(slots)) return [];
    const unique = new Map();
    slots.forEach((slot: any) => {
      if (slot.class && !unique.has(slot.class.id)) {
        unique.set(slot.class.id, slot.class);
      }
    });
    return Array.from(unique.values());
  }, [slots]);

  // Filter slots based on selected class
  const filteredSlots = useMemo(() => {
    if (!slots || !Array.isArray(slots)) return [];
    if (selectedClassId === "all") return slots;
    return slots.filter((s: any) => s.classId === selectedClassId);
  }, [slots, selectedClassId]);

  // Group by day (with normalization)
  const byDay: Record<string, any[]> = {};
  for (const s of filteredSlots) {
    let dayKey = String(s.dayOfWeek || "").toUpperCase();
    
    // Fallback: If backend sends numbers (1-7) instead of strings
    const numDay = Number(dayKey);
    if (!isNaN(numDay) && numDay >= 1 && numDay <= 7) {
      dayKey = DAYS[numDay - 1];
    }
    
    if (!dayKey) continue; // Skip if no day is assigned

    if (!byDay[dayKey]) byDay[dayKey] = [];
    byDay[dayKey].push(s);
  }

  const activeDays = DAYS.filter((d) => byDay[d]?.length > 0);

  if (isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" /></div>;
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--fg-base)]">
            <Calendar className="h-6 w-6 text-[var(--brand)]" /> My Teaching Schedule
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            {filteredSlots.length} slot{filteredSlots.length === 1 ? "" : "s"} scheduled
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          {/* Class Filter */}
          <select
            className="h-9 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
          >
            <option value="all">All Classes</option>
            {classes.map((c: any) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          {/* View Toggle */}
          <div className="inline-flex rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-1">
            <button
              onClick={() => setView("grid")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                view === "grid" ? "bg-[var(--brand)] text-white" : "text-[var(--fg-muted)] hover:text-[var(--fg-base)]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Grid
            </button>
            <button
              onClick={() => setView("list")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                view === "list" ? "bg-[var(--brand)] text-white" : "text-[var(--fg-muted)] hover:text-[var(--fg-base)]"
              }`}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {!filteredSlots.length ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] p-16 text-center">
          <Calendar className="mb-3 h-10 w-10 text-[var(--fg-muted)]" />
          <p className="font-medium text-[var(--fg-base)]">No schedule found</p>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            You don't have any classes scheduled for this selection.
          </p>
        </div>
      ) : view === "grid" ? (
        <GridView activeDays={activeDays} byDay={byDay} isTeacher />
      ) : (
        <ListView activeDays={activeDays} byDay={byDay} isTeacher />
      )}
    </div>
  );
}

/* Reusable Grid View */
function GridView({ activeDays, byDay, isTeacher = false }: { activeDays: string[], byDay: any, isTeacher?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {activeDays.map((day) => (
        <div key={day} className="flex flex-col overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-sm">
          <div className="border-b border-[var(--border-color)] bg-[var(--bg-muted)]/40 px-4 py-2.5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--fg-base)]">
              {DAY_LABELS[day] || day}
            </h3>
            <p className="text-[10px] text-[var(--fg-muted)]">{byDay[day].length} slot(s)</p>
          </div>
          <div className="flex-1 space-y-2 p-3">
            {byDay[day]
              .sort((a: any, b: any) => (a.period || 0) - (b.period || 0))
              .map((slot: any, i: number) => (
                <div key={slot.id || i} className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] p-3 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[var(--brand)]">
                      <Clock className="h-3 w-3" /> {periodRange(slot.period)}
                    </span>
                    <span className="text-[10px] text-[var(--fg-muted)]">P{slot.period}</span>
                  </div>
                  <p className="font-semibold text-[var(--fg-base)]">{slot.subject?.name || "Unknown Subject"}</p>
                  
                  <div className="mt-1.5 space-y-1 text-[var(--fg-muted)]">
                    {slot.roomRel && (
                      <p className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {slot.roomRel.name}
                      </p>
                    )}
                    {isTeacher && slot.class && (
                      <p className="flex items-center gap-1 font-medium text-[var(--brand)]">
                        <Users className="h-3 w-3" /> {slot.class.name}
                      </p>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* Reusable List View */
function ListView({ activeDays, byDay, isTeacher = false }: { activeDays: string[], byDay: any, isTeacher?: boolean }) {
  return (
    <div className="space-y-4">
      {activeDays.map((day) => (
        <div key={day} className="overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
          <div className="flex items-center gap-2 border-b border-[var(--border-color)] bg-[var(--bg-muted)]/40 px-4 py-2.5">
            <Calendar className="h-4 w-4 text-[var(--brand)]" />
            <h3 className="text-sm font-bold uppercase tracking-wide">{DAY_LABELS[day] || day}</h3>
            <Badge variant="default">{byDay[day].length}</Badge>
          </div>
          <div className="divide-y divide-[var(--border-color)]">
            {byDay[day]
              .sort((a: any, b: any) => (a.period || 0) - (b.period || 0))
              .map((slot: any, i: number) => (
                <div key={slot.id || i} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg bg-[var(--brand)]/10 text-xs font-bold text-[var(--brand)]">
                      P{slot.period}
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--fg-base)]">{slot.subject?.name || "Unknown Subject"}</p>
                      <p className="text-xs text-[var(--fg-muted)]">
                        {periodRange(slot.period)}
                        {isTeacher && slot.class ? ` · ${slot.class.name}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 pl-[4.25rem] text-xs text-[var(--fg-muted)] sm:pl-0">
                    {slot.roomRel && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {slot.roomRel.name}
                      </span>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}