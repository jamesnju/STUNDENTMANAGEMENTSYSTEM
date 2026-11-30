"use client";

import { useState } from "react";
import { useStudentClasses } from "@/hooks/useStudent";
import { Badge } from "@/components/ui/Badge";
import {
  Loader2, BookOpen, Users, GraduationCap, User, Search,
  ChevronDown, ChevronUp, Building2, Hash,
} from "lucide-react";
import { Input } from "@/components/ui/Input";

export default function StudentClassesPage() {
  const { data: classes, isLoading } = useStudentClasses();
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" />
      </div>
    );
  }

  const filtered = (classes || []).filter((enr: any) => {
    const cls = enr.class ?? enr;
    const q = search.toLowerCase();
    return (
      !q ||
      cls.name?.toLowerCase().includes(q) ||
      cls.code?.toLowerCase().includes(q) ||
      cls.department?.name?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--fg-base)]">
            <BookOpen className="h-6 w-6 text-[var(--brand)]" /> My Classes
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            {classes?.length || 0} active class{classes?.length === 1 ? "" : "es"} enrolled
          </p>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" />
        <Input
          placeholder="Search classes..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {!filtered.length ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] p-16 text-center">
          <BookOpen className="mb-3 h-10 w-10 text-[var(--fg-muted)]" />
          <p className="font-medium text-[var(--fg-base)]">
            {search ? "No matching classes" : "No classes yet"}
          </p>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            {search ? "Try a different search term." : "You are not enrolled in any classes."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((enr: any) => {
            const cls = enr.class ?? enr;
            const isExpanded = expandedId === enr.id;
            const subjects = cls.subjects || [];
            return (
              <div
                key={enr.id}
                className="overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-bold text-[var(--fg-base)]">
                        {cls.name}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--fg-muted)]">
                        {cls.code && (
                          <span className="inline-flex items-center gap-1 font-mono">
                            <Hash className="h-3 w-3" /> {cls.code}
                          </span>
                        )}
                        {cls.department?.name && (
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="h-3 w-3" /> {cls.department.name}
                          </span>
                        )}
                      </div>
                    </div>
                    <Badge variant="success">Active</Badge>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 rounded-lg bg-[var(--bg-base)] p-2.5">
                      <User className="h-4 w-4 text-[var(--brand)]" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase text-[var(--fg-muted)]">Class Teacher</p>
                        <p className="truncate text-xs font-semibold">
                          {cls.classTeacher
                            ? `${cls.classTeacher.firstName} ${cls.classTeacher.lastName}`
                            : "Not assigned"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-[var(--bg-base)] p-2.5">
                      <GraduationCap className="h-4 w-4 text-[var(--brand)]" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase text-[var(--fg-muted)]">Subjects</p>
                        <p className="text-xs font-semibold">{subjects.length}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {subjects.length > 0 && (
                  <>
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : enr.id)}
                      className="flex w-full items-center justify-between border-t border-[var(--border-color)] px-5 py-2.5 text-xs font-medium text-[var(--fg-muted)] hover:bg-[var(--bg-muted)]/30"
                    >
                      <span>{isExpanded ? "Hide" : "Show"} subjects ({subjects.length})</span>
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                    {isExpanded && (
                      <div className="space-y-1 border-t border-[var(--border-color)] bg-[var(--bg-base)] p-3">
                        {subjects.map((cs: any) => (
                          <div
                            key={cs.id}
                            className="flex items-center justify-between rounded-lg bg-[var(--bg-surface)] p-2.5 text-sm"
                          >
                            <div>
                              <p className="font-medium">{cs.subject?.name}</p>
                              {cs.subject?.code && (
                                <p className="text-[10px] text-[var(--fg-muted)]">{cs.subject.code}</p>
                              )}
                            </div>
                            {cs.teacher && (
                              <span className="text-xs text-[var(--fg-muted)]">
                                {cs.teacher.firstName} {cs.teacher.lastName}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}