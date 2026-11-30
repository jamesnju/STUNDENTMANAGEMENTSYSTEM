"use client";

import Link from "next/link";
import { useNotes } from "@/hooks/useContent";
import { Badge } from "@/components/ui/Badge";
import { Loader2, FileText, Paperclip } from "lucide-react";

export default function StudentNotesPage() {
  const { data, isLoading } = useNotes({ limit: 50 });

  if (isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" /></div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--fg-base)]">
          <FileText className="h-6 w-6 text-[var(--brand)]" /> Class Notes
        </h1>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">Study materials shared by your teachers.</p>
      </div>

      {!data?.data?.length ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] p-16 text-center">
          <FileText className="mb-3 h-10 w-10 text-[var(--fg-muted)]" />
          <p className="font-medium text-[var(--fg-base)]">No notes available</p>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">Notes shared with your class will appear here.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.data.map((note: any) => (
            <Link key={note.id} href={`/student/notes/${note.id}`} className="group block">
              <div className="flex h-full flex-col rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm transition-all group-hover:border-[var(--brand)] group-hover:shadow-md">
                <div className="mb-3 flex items-start justify-between">
                  <Badge variant="success">{note.subject?.name || "General"}</Badge>
                  <FileText className="h-5 w-5 text-[var(--fg-muted)]" />
                </div>
                <h3 className="mb-1 font-bold text-[var(--fg-base)]">{note.title}</h3>
                <p className="line-clamp-2 flex-1 text-sm text-[var(--fg-muted)]">
                  {note.description || "No description."}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-[var(--border-color)] pt-3 text-xs text-[var(--fg-muted)]">
                  <span>{note.teacher?.firstName} {note.teacher?.lastName}</span>
                  <span className="inline-flex items-center gap-1">
                    <Paperclip className="h-3 w-3" /> {note.files?.length || 0}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}