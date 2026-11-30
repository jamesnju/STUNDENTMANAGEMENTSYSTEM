"use client";

import { useState, useEffect } from "react";
import { useStudentTimetable } from "@/hooks/useStudent";
import { Badge } from "@/components/ui/Badge";
import {
  Loader2, Calendar, Clock, MapPin, User,
  LayoutGrid, List, AlertCircle,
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

export default function StudentTimetablePage() {
  const { data: rawData, isLoading, isError, error } = useStudentTimetable();
  const [view, setView] = useState<"grid" | "list">("grid");

  // Debug: Log the raw data to see what the backend actually returns
  useEffect(() => {
    if (rawData) {
      console.log("🔍 RAW TIMETABLE DATA FROM API:", rawData);
    }
  }, [rawData]);

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="m-6 flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-12 text-center text-red-600 dark:border-red-900 dark:bg-red-950/30">
        <AlertCircle className="mb-3 h-8 w-8" />
        <p className="font-bold">Failed to load timetable</p>
        <p className="mt-1 text-sm">{(error as any)?.message || "An unknown error occurred."}</p>
      </div>
    );
  }

  // Safely extract slots (handles both direct array and { data: [...] } object)
  const slots = Array.isArray(rawData) 
    ? rawData 
    : Array.isArray(rawData?.data) 
      ? rawData.data 
      : Array.isArray(rawData?.items) 
        ? rawData.items 
        : [];

  // Group by day, normalizing the dayOfWeek to UPPERCASE string
  const byDay: Record<string, any[]> = {};
  for (const s of slots) {
    let dayKey = String(s.dayOfWeek || s.day || "MONDAY").toUpperCase();
    // If it's a number (1-7), map it to a day name
    if (!isNaN(Number(dayKey)) && Number(dayKey) >= 1 && Number(dayKey) <= 7) {
      dayKey = DAYS[Number(dayKey) - 1];
    }
    
    if (!byDay[dayKey]) byDay[dayKey] = [];
    byDay[dayKey].push(s);
  }

  const activeDays = DAYS.filter((d) => byDay[d]?.length > 0);

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--fg-base)]">
            <Calendar className="h-6 w-6 text-[var(--brand)]" /> My Timetable
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            {slots.length} scheduled slot{slots.length === 1 ? "" : "s"} this week
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-1">
          <button
            onClick={() => setView("grid")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              view === "grid"
                ? "bg-[var(--brand)] text-white"
                : "text-[var(--fg-muted)] hover:text-[var(--fg-base)]"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Grid
          </button>
          <button
            onClick={() => setView("list")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              view === "list"
                ? "bg-[var(--brand)] text-white"
                : "text-[var(--fg-muted)] hover:text-[var(--fg-base)]"
            }`}
          >
            <List className="h-3.5 w-3.5" /> List
          </button>
        </div>
      </div>

      {!slots.length ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] p-16 text-center">
          <Calendar className="mb-3 h-10 w-10 text-[var(--fg-muted)]" />
          <p className="font-medium text-[var(--fg-base)]">No timetable yet</p>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            Your timetable will appear here once it's published.
          </p>
        </div>
      ) : view === "grid" ? (
        <GridView activeDays={activeDays} byDay={byDay} />
      ) : (
        <ListView activeDays={activeDays} byDay={byDay} />
      )}
    </div>
  );
}

/* ---------------- Grid view ---------------- */
function GridView({ activeDays, byDay }: { activeDays: string[]; byDay: Record<string, any[]> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {activeDays.map((day) => (
        <div
          key={day}
          className="flex flex-col overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-sm"
        >
          <div className="border-b border-[var(--border-color)] bg-[var(--bg-muted)]/40 px-4 py-2.5">
            <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--fg-base)]">
              {DAY_LABELS[day] || day}
            </h3>
            <p className="text-[10px] text-[var(--fg-muted)]">
              {byDay[day].length} slot{byDay[day].length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex-1 space-y-2 p-3">
            {byDay[day]
              .sort((a: any, b: any) => (a.period || 0) - (b.period || 0))
              .map((slot: any, i: number) => (
                <div
                  key={slot.id || i}
                  className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] p-3 text-xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[var(--brand)]">
                      <Clock className="h-3 w-3" /> {periodRange(slot.period)}
                    </span>
                    <span className="text-[10px] text-[var(--fg-muted)]">P{slot.period || "?"}</span>
                  </div>
                  <p className="font-semibold text-[var(--fg-base)]">
                    {slot.subject?.name || slot.subjectName || "Unknown Subject"}
                  </p>
                  
                  <div className="mt-1.5 space-y-1 text-[var(--fg-muted)]">
                    {(slot.teacher || slot.teacherName) && (
                      <p className="flex items-center gap-1">
                        <User className="h-3 w-3" /> 
                        {slot.teacher ? `${slot.teacher.firstName} ${slot.teacher.lastName}` : slot.teacherName}
                      </p>
                    )}
                    {(slot.roomRel || slot.room) && (
                      <p className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> 
                        {slot.roomRel ? slot.roomRel.name : slot.room}
                      </p>
                    )}
                  </div>
                  
                  {slot.class?.name && (
                    <span className="mt-2 inline-block rounded bg-[var(--brand)]/10 px-1.5 py-0.5 text-[9px] font-medium text-[var(--brand)]">
                      {slot.class.name}
                    </span>
                  )}
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- List view ---------------- */
function ListView({ activeDays, byDay }: { activeDays: string[]; byDay: Record<string, any[]> }) {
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
                      P{slot.period || "?"}
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--fg-base)]">
                        {slot.subject?.name || slot.subjectName || "Unknown Subject"}
                      </p>
                      <p className="text-xs text-[var(--fg-muted)]">
                        {periodRange(slot.period)}
                        {slot.class?.name ? ` · ${slot.class.name}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 pl-[4.25rem] text-xs text-[var(--fg-muted)] sm:pl-0">
                    {(slot.teacher || slot.teacherName) && (
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3 w-3" /> 
                        {slot.teacher ? `${slot.teacher.firstName} ${slot.teacher.lastName}` : slot.teacherName}
                      </span>
                    )}
                    {(slot.roomRel || slot.room) && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> 
                        {slot.roomRel ? slot.roomRel.name : slot.room}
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