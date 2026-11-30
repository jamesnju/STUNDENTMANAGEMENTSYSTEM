"use client";

import { useState } from "react";
import { useMyChildren, useChildSubmissions } from "@/hooks/useParent";
import { Table, THead, TR, TH, TD, TBody } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Loader2, GraduationCap, TrendingUp, AlertCircle, FileText } from "lucide-react";

export default function ParentGradesPage() {
  const { data: children, isLoading: loadingChildren } = useMyChildren();
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);

  // Auto-select first child
  if (children?.length && !selectedChildId) {
    setSelectedChildId(children[0].id);
  }

  if (loadingChildren) {
    return <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" /></div>;
  }

  if (!children?.length) {
    return (
      <div className="p-12 text-center text-[var(--fg-muted)]">
        <AlertCircle className="mx-auto mb-3 h-10 w-10 text-[var(--fg-muted)]" />
        <p className="font-medium">No children linked to your account.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--fg-base)]">
          <GraduationCap className="h-6 w-6 text-[var(--brand)]" /> Child Grades
        </h1>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">Monitor academic progress and teacher feedback.</p>
      </div>

      {/* Child Selector */}
      {children.length > 1 && (
        <div className="flex gap-2 overflow-x-auto border-b border-[var(--border-color)] pb-px">
          {children.map((child: any) => (
            <button
              key={child.id}
              onClick={() => setSelectedChildId(child.id)}
              className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
                selectedChildId === child.id
                  ? "border-[var(--brand)] text-[var(--brand)]"
                  : "border-transparent text-[var(--fg-muted)] hover:text-[var(--fg-base)]"
              }`}
            >
              {child.firstName} {child.lastName}
            </button>
          ))}
        </div>
      )}

      {selectedChildId && <ChildGradeReport childId={selectedChildId} />}
    </div>
  );
}

function ChildGradeReport({ childId }: { childId: string }) {
  const { data: submissions, isLoading } = useChildSubmissions(childId);

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="h-5 w-5 animate-spin text-[var(--brand)]" /></div>;

  const gradedSubmissions = (submissions || []).filter((s: any) => s.grade !== null);
  
  // Calculate Average
  const total = gradedSubmissions.reduce((sum: number, s: any) => sum + Number(s.grade), 0);
  const average = gradedSubmissions.length > 0 ? (total / gradedSubmissions.length).toFixed(1) : "0.0";

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-2 text-[var(--fg-muted)]">
            <TrendingUp className="h-4 w-4" />
            <span className="text-xs font-medium uppercase">Average Grade</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-[var(--brand)]">{average}%</p>
        </div>
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-2 text-[var(--fg-muted)]">
            <FileText className="h-4 w-4" />
            <span className="text-xs font-medium uppercase">Graded Work</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-[var(--fg-base)]">{gradedSubmissions.length}</p>
        </div>
      </div>

      {/* Grades Table */}
      {gradedSubmissions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-color)] p-16 text-center text-[var(--fg-muted)]">
          No grades have been published yet.
        </div>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Assignment</TH>
              <TH>Subject</TH>
              <TH>Graded On</TH>
              <TH>Grade</TH>
              <TH>Teacher Feedback</TH>
            </TR>
          </THead>
          <TBody>
            {gradedSubmissions.map((sub: any) => (
              <TR key={sub.id}>
                <TD className="font-medium">{sub.assignment?.title}</TD>
                <TD>{sub.assignment?.subject?.name || "—"}</TD>
                <TD className="text-sm text-[var(--fg-muted)]">
                  {sub.gradedAt ? new Date(sub.gradedAt).toLocaleDateString() : "—"}
                </TD>
                <TD>
                  <Badge variant={Number(sub.grade) >= 50 ? "success" : "danger"}>
                    {sub.grade}%
                  </Badge>
                </TD>
                <TD className="max-w-xs text-sm text-[var(--fg-muted)]">
                  {sub.feedback || "No feedback provided."}
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  );
}