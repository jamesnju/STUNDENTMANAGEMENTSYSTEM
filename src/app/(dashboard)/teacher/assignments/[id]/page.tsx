"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAssignment, useSubmissions, useGradeSubmission } from "@/hooks/useContent";
import { Table, THead, TR, TH, TD, TBody } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Loader2, ArrowLeft, X, CheckCircle2, Paperclip } from "lucide-react";

export default function AssignmentDetailPage() {
  const { id } = useParams() as { id: string };
  const { data: assignment, isLoading: loadingAsg } = useAssignment(id);
  const { data: submissions, isLoading: loadingSubs } = useSubmissions(id, { limit: 100 });
  const { mutate: gradeSubmission, isPending: isGrading } = useGradeSubmission();

  const [gradingId, setGradingId] = useState<string | null>(null);
  const [gradeForm, setGradeForm] = useState({ grade: "", feedback: "" });

  const handleGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingId) return;
    gradeSubmission(
      { id: gradingId, payload: { grade: Number(gradeForm.grade), feedback: gradeForm.feedback } },
      { onSuccess: () => { setGradingId(null); setGradeForm({ grade: "", feedback: "" }); } }
    );
  };

  if (loadingAsg) return <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" /></div>;
  if (!assignment) return <div className="p-8 text-red-500">Assignment not found.</div>;

  const gradedCount = submissions?.data?.filter((s: any) => s.grade !== null).length || 0;
  const totalCount = submissions?.data?.length || 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Link href="/teacher/assignments" className="rounded-full p-2 hover:bg-[var(--bg-muted)]">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[var(--fg-base)]">{assignment.title}</h1>
          <p className="text-sm text-[var(--fg-muted)]">{assignment.class?.name} · {assignment.subject?.name}</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 md:col-span-2">
          <h2 className="font-bold text-lg">Instructions</h2>
          <p className="whitespace-pre-wrap text-sm text-[var(--fg-muted)]">
            {assignment.instructions || "No instructions provided."}
          </p>
        </div>
        <div className="space-y-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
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
            <span className="text-sm font-medium">Graded</span>
            <span className="text-sm">{gradedCount} / {totalCount}</span>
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
        <h2 className="text-lg font-bold">Submissions ({totalCount})</h2>
        {loadingSubs ? (
          <Loader2 className="animate-spin text-[var(--brand)]" />
        ) : totalCount === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-color)] p-12 text-center text-[var(--fg-muted)]">
            No submissions yet.
          </div>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Student</TH>
                <TH>Submitted</TH>
                <TH>Content</TH>
                <TH>Files</TH>
                <TH>Grade</TH>
                <TH className="text-right">Actions</TH>
              </TR>
            </THead>
            <TBody>
              {submissions?.data?.map((sub: any) => (
                <TR key={sub.id}>
                  <TD className="font-medium">
                    {sub.student?.firstName} {sub.student?.lastName}
                  </TD>
                  <TD className="text-sm text-[var(--fg-muted)]">
                    {new Date(sub.submittedAt).toLocaleString()}
                  </TD>
                  <TD className="max-w-xs truncate text-sm">{sub.content || "—"}</TD>
                  <TD>
                    {sub.files?.length > 0 ? (
                      <div className="flex flex-col gap-1">
                        {sub.files.map((f: any) => (
                          <a key={f.id} href={f.url} target="_blank" rel="noreferrer" className="text-xs text-[var(--brand)] hover:underline">
                            {f.originalName}
                          </a>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-[var(--fg-muted)]">—</span>
                    )}
                  </TD>
                  <TD>
                    {sub.grade !== null ? (
                      <Badge variant="success">{sub.grade}%</Badge>
                    ) : (
                      <Badge variant="warning">Ungraded</Badge>
                    )}
                  </TD>
                  <TD className="text-right">
                    <Button
                      variant="secondary"
                      className="h-8 px-3 text-xs"
                      onClick={() => {
                        setGradingId(sub.id);
                        setGradeForm({ grade: sub.grade?.toString() || "", feedback: sub.feedback || "" });
                      }}
                    >
                      {sub.grade !== null ? "Re-grade" : "Grade"}
                    </Button>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </div>

      {gradingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleGrade}
            className="w-full max-w-md overflow-hidden rounded-xl bg-[var(--bg-surface)] shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-color)] p-4">
              <h2 className="text-lg font-bold">Grade Submission</h2>
              <button type="button" onClick={() => setGradingId(null)} className="rounded p-1 hover:bg-[var(--bg-muted)]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-4">
              <div>
                <label className="mb-1 block text-xs font-medium">Grade (0-100)</label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={gradeForm.grade}
                  onChange={(e) => setGradeForm({ ...gradeForm, grade: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Feedback</label>
                <textarea
                  className="h-24 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] p-3 text-sm"
                  value={gradeForm.feedback}
                  onChange={(e) => setGradeForm({ ...gradeForm, feedback: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[var(--border-color)] p-4">
              <Button type="button" variant="secondary" onClick={() => setGradingId(null)}>Cancel</Button>
              <Button type="submit" loading={isGrading}>
                <CheckCircle2 className="mr-2 h-4 w-4" /> Save Grade
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}