"use client";

import { useState } from "react";
import { useNotes, useCreateNote, useDeleteNote, usePublishNote } from "@/hooks/useContent";
import { useClasses, useSubjects } from "@/hooks/useAcademic";
import { useUploadFile } from "@/hooks/useFiles";
import { Table, THead, TR, TH, TD, TBody } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Loader2, Plus, Trash2, Send, FileText, X, Paperclip, Search } from "lucide-react";
import { confirmToast } from "@/components/ui/ConfirmToast";

export default function TeacherNotesPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useNotes({ limit: 50, search: search || undefined });
  const { data: classes } = useClasses({ limit: 100 });
  const { data: subjects } = useSubjects({ limit: 100 });
  const { mutate: createNote, isPending: isCreating } = useCreateNote();
  const { mutate: deleteNote } = useDeleteNote();
  const { mutate: publishNote } = usePublishNote();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", classId: "", subjectId: "" });
  const [attachedFiles, setAttachedFiles] = useState<any[]>([]);

  const resetForm = () => {
    setForm({ title: "", description: "", classId: "", subjectId: "" });
    setAttachedFiles([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createNote(
      { ...form, fileIds: attachedFiles.map((f) => f.id), isPublished: false },
      { onSuccess: () => { setIsModalOpen(false); resetForm(); } }
    );
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--fg-base)]">
            <FileText className="h-6 w-6 text-[var(--brand)]" /> My Notes
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            Create and share study materials with your classes.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> New Note
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" />
        <Input
          placeholder="Search notes..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" />
        </div>
      ) : data?.data?.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] p-16 text-center">
          <FileText className="mb-3 h-10 w-10 text-[var(--fg-muted)]" />
          <p className="font-medium text-[var(--fg-base)]">No notes yet</p>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">Create your first note to get started.</p>
          <Button className="mt-4" onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> New Note
          </Button>
        </div>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Title</TH>
              <TH>Class</TH>
              <TH>Subject</TH>
              <TH>Files</TH>
              <TH>Status</TH>
              <TH className="text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {data?.data?.map((note: any) => (
              <TR key={note.id}>
                <TD className="font-medium">{note.title}</TD>
                <TD>{note.class?.name || "—"}</TD>
                <TD>{note.subject?.name || "—"}</TD>
                <TD>
                  <span className="inline-flex items-center gap-1 text-sm text-[var(--fg-muted)]">
                    <Paperclip className="h-3 w-3" /> {note.files?.length || 0}
                  </span>
                </TD>
                <TD>
                  <Badge variant={note.isPublished ? "success" : "warning"}>
                    {note.isPublished ? "Published" : "Draft"}
                  </Badge>
                </TD>
                <TD className="text-right">
                  <div className="flex justify-end gap-2">
                    {!note.isPublished && (
                      <Button
                        variant="secondary"
                        className="h-8 px-3 text-xs"
                        onClick={() =>
                          confirmToast("Publish Note", "Publish this note so students can see it?", () =>
                            publishNote(note.id)
                          )
                        }
                      >
                        <Send className="mr-1 h-3 w-3" /> Publish
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      onClick={() =>
                        confirmToast("Delete Note", "Delete this note?", () => deleteNote(note.id))
                      }
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}

      {isModalOpen && (
        <NoteFormModal
          classes={classes?.data || []}
          subjects={subjects?.data || []}
          form={form}
          setForm={setForm}
          attachedFiles={attachedFiles}
          setAttachedFiles={setAttachedFiles}
          onSubmit={handleSubmit}
          onClose={() => { setIsModalOpen(false); resetForm(); }}
          isPending={isCreating}
        />
      )}
    </div>
  );
}

function NoteFormModal({
  classes, subjects, form, setForm, attachedFiles, setAttachedFiles, onSubmit, onClose, isPending,
}: any) {
  const { mutate: uploadFile, isPending: isUploading } = useUploadFile();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadFile(
      { file, category: "NOTE" },
      { onSuccess: (res: any) => setAttachedFiles([...attachedFiles, res]) }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-lg overflow-hidden rounded-xl bg-[var(--bg-surface)] shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-color)] p-4">
          <h2 className="text-lg font-bold">New Note</h2>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-[var(--bg-muted)]">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[70vh] space-y-4 overflow-y-auto p-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Title</label>
            <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Description</label>
            <textarea
              className="h-24 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] p-3 text-sm"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Class</label>
              <select
                className="h-10 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] px-3"
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
              >
                <option value="">Select Class...</option>
                {classes.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Subject</label>
              <select
                className="h-10 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] px-3"
                value={form.subjectId}
                onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
              >
                <option value="">Select Subject...</option>
                {subjects.map((s: any) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Attachments</label>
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
            {attachedFiles.length > 0 && (
              <div className="mt-2 space-y-1">
                {attachedFiles.map((f: any, i: number) => (
                  <div key={i} className="flex items-center justify-between rounded bg-[var(--bg-muted)] px-2 py-1 text-xs">
                    <span className="truncate">{f.originalName}</span>
                    <button
                      type="button"
                      onClick={() => setAttachedFiles(attachedFiles.filter((_: any, idx: number) => idx !== i))}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-[var(--border-color)] p-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={isPending}>Save Draft</Button>
        </div>
      </form>
    </div>
  );
}