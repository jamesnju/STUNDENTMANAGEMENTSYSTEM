"use client";

import { useState } from "react";
import Link from "next/link";
import {
  useAssignments, useCreateAssignment, useDeleteAssignment,
  usePublishAssignment, useCloseAssignment,
} from "@/hooks/useContent";
import { useClasses, useSubjects, useTerms } from "@/hooks/useAcademic";
import { Table, THead, TR, TH, TD, TBody } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Loader2, Plus, Trash2, Send, Lock, ClipboardList, Eye, X, Search } from "lucide-react";
import { confirmToast } from "@/components/ui/ConfirmToast";

export default function TeacherAssignmentsPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useAssignments({ limit: 50, search: search || undefined });
  const { data: classes } = useClasses({ limit: 100 });
  const { data: subjects } = useSubjects({ limit: 100 });
  const { data: terms } = useTerms({ limit: 100 });

  const { mutate: createAssignment, isPending: isCreating } = useCreateAssignment();
  const { mutate: deleteAssignment } = useDeleteAssignment();
  const { mutate: publishAssignment } = usePublishAssignment();
  const { mutate: closeAssignment } = useCloseAssignment();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: "", instructions: "", classId: "", subjectId: "", termId: "", dueAt: "",
  });

  const resetForm = () =>
    setForm({ title: "", instructions: "", classId: "", subjectId: "", termId: "", dueAt: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createAssignment(
      {
        ...form,
        dueAt: form.dueAt ? new Date(form.dueAt).toISOString() : undefined,
        isPublished: false,
      },
      { onSuccess: () => { setIsModalOpen(false); resetForm(); } }
    );
  };

  const statusBadge = (status: string) => {
    if (status === "DRAFT") return <Badge variant="warning">Draft</Badge>;
    if (status === "PUBLISHED") return <Badge variant="success">Published</Badge>;
    return <Badge>Closed</Badge>;
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--fg-base)]">
            <ClipboardList className="h-6 w-6 text-[var(--brand)]" /> Assignments
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">Create, publish, and grade assignments.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> New Assignment
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" />
        <Input
          placeholder="Search assignments..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" />
        </div>
      ) : data?.data?.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] p-16 text-center">
          <ClipboardList className="mb-3 h-10 w-10 text-[var(--fg-muted)]" />
          <p className="font-medium text-[var(--fg-base)]">No assignments yet</p>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">Create your first assignment to get started.</p>
          <Button className="mt-4" onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> New Assignment
          </Button>
        </div>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Title</TH>
              <TH>Class</TH>
              <TH>Term</TH>
              <TH>Due</TH>
              <TH>Status</TH>
              <TH className="text-right">Actions</TH>
            </TR>
          </THead>
          <TBody>
            {data?.data?.map((asg: any) => (
              <TR key={asg.id}>
                <TD className="font-medium">{asg.title}</TD>
                <TD>{asg.class?.name} {asg.class?.code && <span className="text-xs text-[var(--fg-muted)]">({asg.class.code})</span>}</TD>
                <TD>{asg.term?.name || "—"}</TD>
                <TD className="text-sm text-[var(--fg-muted)]">
                  {asg.dueAt ? new Date(asg.dueAt).toLocaleDateString() : "—"}
                </TD>
                <TD>{statusBadge(asg.status)}</TD>
                <TD className="text-right">
                  <div className="flex justify-end gap-2">
                    <Link href={`/teacher/assignments/${asg.id}`}>
                      <Button variant="secondary" className="h-8 px-2" title="View Submissions">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    {asg.status === "DRAFT" && (
                      <Button
                        variant="secondary"
                        className="h-8 px-3 text-xs"
                        onClick={() => publishAssignment(asg.id)}
                      >
                        <Send className="mr-1 h-3 w-3" /> Publish
                      </Button>
                    )}
                    {asg.status === "PUBLISHED" && (
                      <Button
                        variant="secondary"
                        className="h-8 px-3 text-xs"
                        onClick={() =>
                          confirmToast(
                            "Close Assignment",
                            "Close this assignment? Students can no longer submit.",
                            () => closeAssignment(asg.id)
                          )
                        }
                      >
                        <Lock className="mr-1 h-3 w-3" /> Close
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      onClick={() =>
                        confirmToast("Delete Assignment", "Delete this assignment?", () =>
                          deleteAssignment(asg.id)
                        )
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg overflow-hidden rounded-xl bg-[var(--bg-surface)] shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-color)] p-4">
              <h2 className="text-lg font-bold">New Assignment</h2>
              <button
                type="button"
                onClick={() => { setIsModalOpen(false); resetForm(); }}
                className="rounded p-1 hover:bg-[var(--bg-muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[70vh] space-y-4 overflow-y-auto p-4">
              <div>
                <label className="mb-1 block text-xs font-medium">Title</label>
                <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Instructions</label>
                <textarea
                  className="h-24 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] p-3 text-sm"
                  value={form.instructions}
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">Class</label>
                  <select
                    required
                    className="h-10 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] px-3"
                    value={form.classId}
                    onChange={(e) => setForm({ ...form, classId: e.target.value })}
                  >
                    <option value="">Select...</option>
                    {classes?.data?.map((c: any) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Subject</label>
                  <select
                    required
                    className="h-10 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] px-3"
                    value={form.subjectId}
                    onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                  >
                    <option value="">Select...</option>
                    {subjects?.data?.map((s: any) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">Term</label>
                  <select
                    required
                    className="h-10 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] px-3"
                    value={form.termId}
                    onChange={(e) => setForm({ ...form, termId: e.target.value })}
                  >
                    <option value="">Select...</option>
                    {terms?.data?.map((t: any) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Due Date</label>
                  <Input
                    type="datetime-local"
                    value={form.dueAt}
                    onChange={(e) => setForm({ ...form, dueAt: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[var(--border-color)] p-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => { setIsModalOpen(false); resetForm(); }}
              >
                Cancel
              </Button>
              <Button type="submit" loading={isCreating}>Create Draft</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}