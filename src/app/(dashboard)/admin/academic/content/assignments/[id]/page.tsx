"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useAssignment, useSubmissions } from "@/hooks/useContent";
import { Table, THead, TR, TH, TD, TBody } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Loader2, ArrowLeft, Paperclip } from "lucide-react";

export default function AdminAssignmentDetailPage() {
  const { id } = useParams() as { id: string };
  const { data: assignment, isLoading } = useAssignment(id);
  const { data: submissions, isLoading: loadingSubs } = useSubmissions(id, { limit: 100 });

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" /></div>;
  if (!assignment) return <div className="p-8 text-red-500">Assignment not found.</div>;

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/academic/content" className="rounded-full p-2 hover:bg-[var(--bg-muted)]">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[var(--fg-base)]">{assignment.title}</h1>
          <p className="text-sm text-[var(--fg-muted)]">
            {assignment.class?.name} · {assignment.subject?.name} · {assignment.teacher?.firstName} {assignment.teacher?.lastName}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 md:col-span-2">
          <h2 className="font-bold text-lg">Instructions</h2>
          <p className="whitespace-pre-wrap text-sm text-[var(--fg-muted)]">
            {assignment.instructions || "No instructions provided."}
          </p>
        </div>
        <div className="space-y-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Status</span>
            <Badge variant={assignment.status === "PUBLISHED" ? "success" : assignment.status === "DRAFT" ? "warning" : "default"}>
              {assignment.status}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Due</span>
            <span className="text-sm">{assignment.dueAt ? new Date(assignment.dueAt).toLocaleString() : "—"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Attachments</span>
            <span className="inline-flex items-center gap-1 text-sm">
              <Paperclip className="h-3 w-3" /> {assignment.files?.length || 0}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold">Submissions ({submissions?.data?.length || 0})</h2>
        {loadingSubs ? (
          <Loader2 className="animate-spin text-[var(--brand)]" />
        ) : !submissions?.data?.length ? (
          <div className="rounded-xl border border-dashed border-[var(--border-color)] p-12 text-center text-[var(--fg-muted)]">
            No submissions yet.
          </div>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Student</TH>
                <TH>Submitted</TH>
                <TH>Grade</TH>
              </TR>
            </THead>
            <TBody>
              {submissions.data.map((sub: any) => (
                <TR key={sub.id}>
                  <TD className="font-medium">{sub.student?.firstName} {sub.student?.lastName}</TD>
                  <TD className="text-sm text-[var(--fg-muted)]">{new Date(sub.submittedAt).toLocaleString()}</TD>
                  <TD>
                    {sub.grade !== null ? <Badge variant="success">{sub.grade}%</Badge> : <Badge variant="warning">Ungraded</Badge>}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </div>
    </div>
  );
}