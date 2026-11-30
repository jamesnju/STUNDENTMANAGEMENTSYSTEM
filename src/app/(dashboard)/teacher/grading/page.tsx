"use client";

import { useState } from "react";
import { useSubmissions, useGradeSubmission, useAssignments } from "@/hooks/useContent";
import { Table, THead, TR, TH, TD, TBody } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Loader2, CheckCircle2, FileText, X, ExternalLink,
  ClipboardList, Search, MessageSquare,
} from "lucide-react";
import { confirmToast } from "@/components/ui/ConfirmToast";

export default function TeacherGradingCenterPage() {
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>("");
  const { data: assignments, isLoading: loadingAssignments } = useAssignments({ limit: 50 });

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--fg-base)]">
          <CheckCircle2 className="h-6 w-6 text-[var(--brand)]" /> Grading Center
        </h1>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">
          Review submissions, provide feedback, and assign grades.
        </p>
      </div>

      {/* Assignment Selector */}
      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
        <label className="mb-2 block text-sm font-medium">Select Assignment to Grade</label>
        <select
          className="h-10 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] px-3 sm:max-w-md"
          value={selectedAssignmentId}
          onChange={(e) => setSelectedAssignmentId(e.target.value)}
          disabled={loadingAssignments}
        >
          <option value="">Choose an assignment...</option>
          {assignments?.data?.map((asg: any) => (
            <option key={asg.id} value={asg.id}>
              {asg.title} ({asg.class?.name})
            </option>
          ))}
        </select>
      </div>

      {selectedAssignmentId ? (
        <AssignmentGradingView assignmentId={selectedAssignmentId} />
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] p-16 text-center">
          <ClipboardList className="mb-3 h-10 w-10 text-[var(--fg-muted)]" />
          <p className="font-medium text-[var(--fg-base)]">No assignment selected</p>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            Select an assignment from the dropdown above to start grading.
          </p>
        </div>
      )}
    </div>
  );
}

function AssignmentGradingView({ assignmentId }: { assignmentId: string }) {
  const { data: submissions, isLoading } = useSubmissions(assignmentId, { limit: 100 });
  const [search, setSearch] = useState("");
  
  // Panel state
  const [activeSubmission, setActiveSubmission] = useState<any>(null);

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="h-5 w-5 animate-spin text-[var(--brand)]" /></div>;

  const list = submissions?.data || [];
  const filtered = list.filter((sub: any) => {
    const q = search.toLowerCase();
    return (
      !q ||
      `${sub.student?.firstName} ${sub.student?.lastName}`.toLowerCase().includes(q) ||
      sub.content?.toLowerCase().includes(q)
    );
  });

  const ungradedCount = list.filter((s: any) => s.grade === null).length;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Left: Submissions List */}
      <div className="space-y-4 lg:col-span-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Submissions ({list.length})</h2>
          <Badge variant={ungradedCount > 0 ? "warning" : "success"}>
            {ungradedCount} ungraded
          </Badge>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" />
          <Input
            placeholder="Search students..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Table>
          <THead>
            <TR>
              <TH>Student</TH>
              <TH>Submitted</TH>
              <TH>Status</TH>
              <TH className="text-right">Action</TH>
            </TR>
          </THead>
          <TBody>
            {filtered.map((sub: any) => (
              <TR
                key={sub.id}
                className={`cursor-pointer transition-colors hover:bg-[var(--bg-muted)]/50 ${
                  activeSubmission?.id === sub.id ? "bg-[var(--bg-muted)]/30" : ""
                }`}
                onClick={() => setActiveSubmission(sub)}
              >
                <TD className="font-medium">
                  {sub.student?.firstName} {sub.student?.lastName}
                </TD>
                <TD className="text-sm text-[var(--fg-muted)]">
                  {new Date(sub.submittedAt).toLocaleDateString()}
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
                    variant={activeSubmission?.id === sub.id ? "primary" : "secondary"}
                    className="h-8 px-3 text-xs"
                  >
                    {activeSubmission?.id === sub.id ? "Selected" : "Review"}
                  </Button>
                </TD>
              </TR>
            ))}
            {filtered.length === 0 && (
              <TR>
                <TD colSpan={4} className="py-8 text-center text-[var(--fg-muted)]">
                  No submissions found.
                </TD>
              </TR>
            )}
          </TBody>
        </Table>
      </div>

      {/* Right: Grading Panel */}
      <div className="lg:col-span-1">
        {activeSubmission ? (
          <GradingPanel
            submission={activeSubmission}
            onClose={() => setActiveSubmission(null)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] p-8 text-center text-[var(--fg-muted)]">
            <MessageSquare className="mb-2 h-8 w-8" />
            <p className="text-sm">Select a student from the list to view their work and grade it.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function GradingPanel({ submission, onClose }: { submission: any; onClose: () => void }) {
  const { mutate: grade, isPending } = useGradeSubmission();
  const [gradeVal, setGradeVal] = useState(submission.grade?.toString() || "");
  const [feedback, setFeedback] = useState(submission.feedback || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradeVal) return;
    
    grade(
      { id: submission.id, payload: { grade: Number(gradeVal), feedback } },
      { onSuccess: () => {
          // Optionally keep panel open but show success, or close it.
          // confirmToast("Saved", "Grade saved successfully.", () => {}); 
        } 
      }
    );
  };

  return (
    <div className="sticky top-6 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-sm">
      <div className="flex items-center justify-between border-b border-[var(--border-color)] p-4">
        <h3 className="font-bold">Grade Submission</h3>
        <button onClick={onClose} className="rounded p-1 hover:bg-[var(--bg-muted)]">
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        <div>
          <p className="text-xs font-medium text-[var(--fg-muted)]">Student</p>
          <p className="font-semibold">{submission.student?.firstName} {submission.student?.lastName}</p>
        </div>

        {/* Student's Text Content */}
        {submission.content && (
          <div>
            <p className="text-xs font-medium text-[var(--fg-muted)] mb-1">Student Notes</p>
            <div className="rounded-lg bg-[var(--bg-base)] p-3 text-sm">
              {submission.content}
            </div>
          </div>
        )}

        {/* Attachments */}
        {submission.files?.length > 0 && (
          <div>
            <p className="text-xs font-medium text-[var(--fg-muted)] mb-1">Attachments</p>
            <div className="space-y-1">
              {submission.files.map((f: any) => (
                <a
                  key={f.id}
                  href={f.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-lg border border-[var(--border-color)] p-2 text-xs hover:bg-[var(--bg-base)]"
                >
                  <span className="flex items-center gap-1 truncate">
                    <FileText className="h-3 w-3" /> {f.originalName}
                  </span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>
        )}

        <hr className="border-[var(--border-color)]" />

        {/* Grading Inputs */}
        <div>
          <label className="mb-1 block text-xs font-medium">Grade (0-100)</label>
          <Input
            type="number"
            min="0"
            max="100"
            required
            value={gradeVal}
            onChange={(e) => setGradeVal(e.target.value)}
            placeholder="e.g. 85"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Feedback (Optional)</label>
          <textarea
            className="h-24 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] p-2 text-sm"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Enter your feedback here..."
          />
        </div>

        <Button type="submit" loading={isPending} className="w-full">
          <CheckCircle2 className="mr-2 h-4 w-4" /> Save Grade
        </Button>
      </form>
    </div>
  );
}