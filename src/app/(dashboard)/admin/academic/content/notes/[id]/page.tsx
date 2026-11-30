"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useNote } from "@/hooks/useContent";
import { Badge } from "@/components/ui/Badge";
import { Loader2, ArrowLeft, ExternalLink, FileText } from "lucide-react";

export default function AdminNoteDetailPage() {
  const { id } = useParams() as { id: string };
  const { data: note, isLoading } = useNote(id);

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" /></div>;
  if (!note) return <div className="p-8 text-red-500">Note not found.</div>;

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/academic/content" className="rounded-full p-2 hover:bg-[var(--bg-muted)]">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-[var(--fg-base)]">{note.title}</h1>
      </div>

      <div className="space-y-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-wrap gap-2">
          {note.subject?.name && <Badge>{note.subject.name}</Badge>}
          {note.class?.name && <Badge>{note.class.name}</Badge>}
          <Badge variant={note.isPublished ? "success" : "warning"}>
            {note.isPublished ? "Published" : "Draft"}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs font-medium text-[var(--fg-muted)]">Teacher</p>
            <p>{note.teacher?.firstName} {note.teacher?.lastName}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[var(--fg-muted)]">Created</p>
            <p>{new Date(note.createdAt).toLocaleString()}</p>
          </div>
        </div>

        <div>
          <h2 className="mb-1 text-sm font-semibold text-[var(--fg-muted)]">Description</h2>
          <p className="whitespace-pre-wrap text-sm text-[var(--fg-base)]">
            {note.description || "No description provided."}
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-sm font-semibold text-[var(--fg-muted)]">Attachments</h2>
          {!note.files?.length ? (
            <p className="text-sm text-[var(--fg-muted)]">No files attached.</p>
          ) : (
            <div className="space-y-2">
              {note.files.map((file: any) => (
                <a
                  key={file.id}
                  href={file.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-lg bg-[var(--bg-muted)] p-3 hover:bg-[var(--bg-muted)]/70"
                >
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <FileText className="h-4 w-4 text-[var(--fg-muted)]" />
                    {file.originalName}
                  </span>
                  <ExternalLink className="h-4 w-4 text-[var(--fg-muted)]" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}