"use client";

import { useMemo } from "react";
import { useStudentGrades } from "@/hooks/useStudent";
import { Table, THead, TR, TH, TD, TBody } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Loader2, GraduationCap, TrendingUp, BookOpen, AlertCircle } from "lucide-react";

export default function StudentGradesPage() {
  const { data: rawGrades, isLoading } = useStudentGrades();

  // Memoize processing so it doesn't recalculate on every render
  const { grades, average, bySubject } = useMemo(() => {
    if (!rawGrades) return { grades: [], average: 0, bySubject: {} };

    // Handle different potential backend shapes:
    // 1. Direct array: [ { grade, assignment: { subject: {...} } } ]
    // 2. Object with array: { grades: [ ... ] }
    const list = Array.isArray(rawGrades) ? rawGrades : rawGrades.grades || [];
    
    // Filter out ungraded submissions
    const graded = list.filter((g: any) => g.grade !== null && g.grade !== undefined);

    // Calculate overall average
    const total = graded.reduce((sum: number, g: any) => sum + Number(g.grade), 0);
    const avg = graded.length > 0 ? (total / graded.length).toFixed(1) : "0.0";

    // Group by subject
    const grouped: Record<string, any[]> = {};
    graded.forEach((g: any) => {
      const subjectName = g.assignment?.subject?.name || "General";
      if (!grouped[subjectName]) grouped[subjectName] = [];
      grouped[subjectName].push(g);
    });

    return { grades: graded, average: avg, bySubject: grouped };
  }, [rawGrades]);

  if (isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" /></div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--fg-base)]">
          <GraduationCap className="h-6 w-6 text-[var(--brand)]" /> My Grades
        </h1>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">Track your academic performance and feedback.</p>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-2 text-[var(--fg-muted)]">
            <TrendingUp className="h-4 w-4" />
            <span className="text-xs font-medium uppercase">Overall Average</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-[var(--brand)]">{average}%</p>
        </div>
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-2 text-[var(--fg-muted)]">
            <BookOpen className="h-4 w-4" />
            <span className="text-xs font-medium uppercase">Graded Assignments</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-[var(--fg-base)]">{grades.length}</p>
        </div>
      </div>

      {grades.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] p-16 text-center">
          <AlertCircle className="mb-3 h-10 w-10 text-[var(--fg-muted)]" />
          <p className="font-medium text-[var(--fg-base)]">No grades yet</p>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">Your grades will appear here once teachers grade your submissions.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Grade Breakdown by Subject */}
          {Object.entries(bySubject).map(([subject, subs]) => (
            <div key={subject} className="space-y-3">
              <h2 className="text-lg font-bold text-[var(--fg-base)]">{subject}</h2>
              <Table>
                <THead>
                  <TR>
                    <TH>Assignment</TH>
                    <TH>Graded On</TH>
                    <TH>Grade</TH>
                    <TH>Feedback</TH>
                  </TR>
                </THead>
                <TBody>
                  {subs.map((sub: any) => (
                    <TR key={sub.id}>
                      <TD className="font-medium">{sub.assignment?.title}</TD>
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}