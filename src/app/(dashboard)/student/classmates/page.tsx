"use client";

import { useState } from "react";
import { useStudentClassmates } from "@/hooks/useStudent";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Loader2, Users, Search, Hash, ChevronLeft, ChevronRight } from "lucide-react";

export default function StudentClassmatesPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 12;

  const { data, isLoading, isFetching } = useStudentClassmates({
    page,
    limit,
    skip: (page - 1) * limit,
    take: limit,
  });

  const classmates = data?.data || [];
  const total = data?.meta?.total ?? classmates.length;

  const filtered = classmates.filter((c: any) => {
    const q = search.toLowerCase();
    return (
      !q ||
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
      c.admissionNo?.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--fg-base)]">
          <Users className="h-6 w-6 text-[var(--brand)]" /> My Classmates
        </h1>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">
          Students sharing at least one of your classes.
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" />
        <Input
          placeholder="Search by name or admission no..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" />
        </div>
      ) : !filtered.length ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] p-16 text-center">
          <Users className="mb-3 h-10 w-10 text-[var(--fg-muted)]" />
          <p className="font-medium text-[var(--fg-base)]">
            {search ? "No matching classmates" : "No classmates yet"}
          </p>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            {search
              ? "Try a different search term."
              : "You don't share any classes with other students yet."}
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c: any) => {
              const initials = `${c.firstName?.[0] || ""}${c.lastName?.[0] || ""}`.toUpperCase();
              return (
                <div
                  key={c.id}
                  className="flex items-center gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/10 text-sm font-bold text-[var(--brand)]">
                    {initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[var(--fg-base)]">
                      {c.firstName} {c.lastName}
                    </p>
                    {c.admissionNo ? (
                      <p className="inline-flex items-center gap-1 text-xs text-[var(--fg-muted)]">
                        <Hash className="h-3 w-3" /> {c.admissionNo}
                      </p>
                    ) : (
                      <p className="text-xs text-[var(--fg-muted)]">Student</p>
                    )}
                  </div>
                  <Badge variant="default">Active</Badge>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-4">
              <p className="text-sm text-[var(--fg-muted)]">
                Page {page} of {totalPages} · {total} total
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  className="h-8 px-3 text-xs"
                  disabled={page <= 1 || isFetching}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="mr-1 h-3 w-3" /> Prev
                </Button>
                <Button
                  variant="secondary"
                  className="h-8 px-3 text-xs"
                  disabled={page >= totalPages || isFetching}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next <ChevronRight className="ml-1 h-3 w-3" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}