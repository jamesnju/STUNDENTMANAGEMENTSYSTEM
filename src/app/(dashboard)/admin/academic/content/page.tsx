"use client";

import { useState } from "react";
import Link from "next/link";
import { useNotes, useAssignments } from "@/hooks/useContent";
import { Table, THead, TR, TH, TD, TBody } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Loader2, FileText, ClipboardList, Eye, RefreshCw } from "lucide-react";

export default function AdminContentOverviewPage() {
  const [tab, setTab] = useState<"notes" | "assignments">("notes");
  const { data: notes, isLoading: loadingNotes, refetch: refetchNotes } = useNotes({ limit: 100 });
  const { data: assignments, isLoading: loadingAssignments, refetch: refetchAssignments } = useAssignments({ limit: 100 });

  const refresh = () => {
    refetchNotes();
    refetchAssignments();
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--fg-base)]">Academic Content</h1>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            Overview of all notes and assignments across the platform.
          </p>
        </div>
        <Button variant="secondary" onClick={refresh}>
          <RefreshCw className="mr-2 h-4 w-4" /> Refresh
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border-color)]">
        <button
          onClick={() => setTab("notes")}
          className={`flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            tab === "notes"
              ? "border-[var(--brand)] text-[var(--brand)]"
              : "border-transparent text-[var(--fg-muted)] hover:text-[var(--fg-base)]"
          }`}
        >
          <FileText className="h-4 w-4" /> Notes ({notes?.data?.length || 0})
        </button>
        <button
          onClick={() => setTab("assignments")}
          className={`flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            tab === "assignments"
              ? "border-[var(--brand)] text-[var(--brand)]"
              : "border-transparent text-[var(--fg-muted)] hover:text-[var(--fg-base)]"
          }`}
        >
          <ClipboardList className="h-4 w-4" /> Assignments ({assignments?.data?.length || 0})
        </button>
      </div>

      {tab === "notes" && (
        <>
          {loadingNotes ? (
            <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" /></div>
          ) : !notes?.data?.length ? (
            <div className="rounded-xl border border-dashed border-[var(--border-color)] p-16 text-center text-[var(--fg-muted)]">
              No notes have been created yet.
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Title</TH>
                  <TH>Teacher</TH>
                  <TH>Class</TH>
                  <TH>Subject</TH>
                  <TH>Files</TH>
                  <TH>Status</TH>
                  <TH className="text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {notes.data.map((note: any) => (
                  <TR key={note.id}>
                    <TD className="font-medium">{note.title}</TD>
                    <TD className="text-sm">{note.teacher?.firstName} {note.teacher?.lastName}</TD>
                    <TD>{note.class?.name || "—"}</TD>
                    <TD>{note.subject?.name || "—"}</TD>
                    <TD>{note.files?.length || 0}</TD>
                    <TD>
                      <Badge variant={note.isPublished ? "success" : "warning"}>
                        {note.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </TD>
                    <TD className="text-right">
                      <Link href={`/admin/academic/content/notes/${note.id}`}>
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
        </>
      )}

      {tab === "assignments" && (
        <>
          {loadingAssignments ? (
            <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" /></div>
          ) : !assignments?.data?.length ? (
            <div className="rounded-xl border border-dashed border-[var(--border-color)] p-16 text-center text-[var(--fg-muted)]">
              No assignments have been created yet.
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Title</TH>
                  <TH>Teacher</TH>
                  <TH>Class</TH>
                  <TH>Subject</TH>
                  <TH>Due</TH>
                  <TH>Status</TH>
                  <TH className="text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {assignments.data.map((asg: any) => (
                  <TR key={asg.id}>
                    <TD className="font-medium">{asg.title}</TD>
                    <TD className="text-sm">{asg.teacher?.firstName} {asg.teacher?.lastName}</TD>
                    <TD>{asg.class?.name || "—"}</TD>
                    <TD>{asg.subject?.name || "—"}</TD>
                    <TD className="text-sm text-[var(--fg-muted)]">
                      {asg.dueAt ? new Date(asg.dueAt).toLocaleDateString() : "—"}
                    </TD>
                    <TD>
                      <Badge variant={asg.status === "PUBLISHED" ? "success" : asg.status === "DRAFT" ? "warning" : "default"}>
                        {asg.status}
                      </Badge>
                    </TD>
                    <TD className="text-right">
                      <Link href={`/admin/academic/content/assignments/${asg.id}`}>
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
        </>
      )}
    </div>
  );
}