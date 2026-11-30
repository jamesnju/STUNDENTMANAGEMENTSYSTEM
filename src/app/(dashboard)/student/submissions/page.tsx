"use client";

import Link from "next/link";
import { useMySubmissions } from "@/hooks/useStudent";
import { Table, THead, TR, TH, TD, TBody } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Loader2, CheckCircle2, Eye } from "lucide-react";

export default function StudentSubmissionsPage() {
  const { data: submissions, isLoading } = useMySubmissions();

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" /></div>;

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--fg-base)]">
          <CheckCircle2 className="h-6 w-6 text-[var(--brand)]" /> My Submissions
        </h1>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">Review your past work and grades.</p>
      </div>

      {!submissions?.length ? (
        <div className="rounded-xl border border-dashed border-[var(--border-color)] p-16 text-center text-[var(--fg-muted)]">
          You haven't submitted any assignments yet.
        </div>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Assignment</TH>
              <TH>Submitted On</TH>
              <TH>Status</TH>
              <TH>Grade</TH>
              <TH className="text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {submissions.map((sub: any) => (
              <TR key={sub.id}>
                <TD className="font-medium">{sub.assignment?.title}</TD>
                <TD className="text-sm text-[var(--fg-muted)]">
                  {new Date(sub.submittedAt).toLocaleString()}
                </TD>
                <TD>
                  {sub.gradedAt ? (
                    <Badge variant="success">Graded</Badge>
                  ) : (
                    <Badge variant="warning">Pending</Badge>
                  )}
                </TD>
                <TD>
                  {sub.grade !== null ? (
                    <span className="font-bold text-[var(--brand)]">{sub.grade}%</span>
                  ) : (
                    <span className="text-[var(--fg-muted)]">—</span>
                  )}
                </TD>
                <TD className="text-right">
                  <Link href={`/student/assignments/${sub.assignmentId}`}>
                    <Button variant="secondary" className="h-8 px-2">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  );
}