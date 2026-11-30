"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAssignment, useMySubmission, useSubmitAssignment } from "@/hooks/useContent";
import { useUploadFile } from "@/hooks/useFiles";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Loader2, ArrowLeft, UploadCloud, CheckCircle2, Paperclip, X, ExternalLink } from "lucide-react";

export default function StudentAssignmentDetailPage() {
  const { id } = useParams() as { id: string };
  const { data: assignment, isLoading } = useAssignment(id);
  const { data: mySub, isLoading: loadingSub } = useMySubmission(id);
  const { mutate: submit, isPending: isSubmitting } = useSubmitAssignment(id);
  const { mutate: uploadFile, isPending: isUploading } = useUploadFile();

  const [content, setContent] = useState("");
  const [files, setFiles] = useState<any[]>([]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadFile(
      { file, category: "SUBMISSION_ATTACHMENT" },
      { onSuccess: (res: any) => setFiles([...files, res]) }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit({ content, fileIds: files.map((f) => f.id) });
  };

  if (isLoading || loadingSub) {
    return <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" /></div>;
  }
  if (!assignment) return <div className="p-8 text-red-500">Assignment not found.</div>;

  const isPastDue = assignment.dueAt && new Date(assignment.dueAt) < new Date();
  const isClosed = assignment.status !== "PUBLISHED";
  const canSubmit = !isClosed && !isPastDue && !mySub;

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Link href="/student/assignments" className="rounded-full p-2 hover:bg-[var(--bg-muted)]">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-[var(--fg-base)]">{assignment.title}</h1>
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
            {canSubmit ? <Badge variant="success">Open</Badge> : isPastDue ? <Badge variant="danger">Overdue</Badge> : <Badge>Closed</Badge>}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Due</span>
            <span className="text-sm">{assignment.dueAt ? new Date(assignment.dueAt).toLocaleString() : "—"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Attachments</span>
            <span className="text-sm">{assignment.files?.length || 0}</span>
          </div>
        </div>
      </div>

      {mySub ? (
        <div className="space-y-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <CheckCircle2 className="h-5 w-5 text-green-500" /> Your Submission
          </h2>
          <p className="text-sm text-[var(--fg-muted)]">
            Submitted on {new Date(mySub.submittedAt).toLocaleString()}
          </p>
          {mySub.content && (
            <div>
              <p className="mb-1 text-xs font-medium text-[var(--fg-muted)]">Content</p>
              <p className="whitespace-pre-wrap text-sm">{mySub.content}</p>
            </div>
          )}
          {mySub.files?.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-[var(--fg-muted)]">Files</p>
              <div className="space-y-1">
                {mySub.files.map((f: any) => (
                  <a key={f.id} href={f.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-[var(--brand)] hover:underline">
                    <Paperclip className="h-3 w-3" /> {f.originalName}
                  </a>
                ))}
              </div>
            </div>
          )}
          {mySub.grade !== null && (
            <div className="border-t border-[var(--border-color)] pt-3">
              <p className="mb-1 text-xs font-medium text-[var(--fg-muted)]">Grade</p>
              <p className="text-3xl font-bold text-[var(--brand)]">{mySub.grade}%</p>
              {mySub.feedback && <p className="mt-2 text-sm text-[var(--fg-muted)]">{mySub.feedback}</p>}
            </div>
          )}
        </div>
      ) : canSubmit ? (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
          <h2 className="font-bold text-lg">Submit Your Work</h2>
          <div>
            <label className="mb-1 block text-xs font-medium">Content (Optional)</label>
            <textarea
              className="h-32 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] p-3 text-sm"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Add notes or comments..."
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Attach Files</label>
            <label className="block cursor-pointer">
              <input type="file" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
              <div className="rounded-lg border border-dashed border-[var(--border-color)] p-4 text-center hover:bg-[var(--bg-muted)]/30">
                {isUploading ? (
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                ) : (
                  <Paperclip className="mx-auto h-5 w-5 text-[var(--fg-muted)]" />
                )}
                <p className="mt-1 text-xs text-[var(--fg-muted)]">Click to upload</p>
              </div>
            </label>
            {files.length > 0 && (
              <div className="mt-2 space-y-1">
                {files.map((f: any, i: number) => (
                  <div key={i} className="flex items-center justify-between rounded bg-[var(--bg-muted)] px-2 py-1 text-xs">
                    <span className="truncate">{f.originalName}</span>
                    <button type="button" onClick={() => setFiles(files.filter((_: any, idx: number) => idx !== i))}>
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <Button type="submit" loading={isSubmitting} className="w-full">
            <UploadCloud className="mr-2 h-4 w-4" /> Submit Assignment
          </Button>
        </form>
      ) : (
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 text-center text-[var(--fg-muted)]">
          {isPastDue
            ? "This assignment is past due and can no longer be submitted."
            : "This assignment is closed."}
        </div>
      )}
    </div>
  );
}