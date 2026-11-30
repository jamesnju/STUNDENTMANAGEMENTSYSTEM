"use client";

import { useState } from "react";
import { useMyChildren, useChildAssignments, useChildSubmissions } from "@/hooks/useParent";
import { Table, THead, TR, TH, TD, TBody } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Loader2, Users, GraduationCap, CheckCircle2 } from "lucide-react";

export default function ParentDashboardPage() {
  const { data: children, isLoading } = useMyChildren();
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);

  // Auto-select first child when data loads
  if (children?.length && !selectedChildId) {
    setSelectedChildId(children[0].id);
  }

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" /></div>;

  if (!children?.length) {
    return (
      <div className="p-12 text-center text-[var(--fg-muted)]">
        <Users className="mx-auto mb-3 h-10 w-10 text-[var(--fg-muted)]" />
        <p className="font-medium">No children linked to your account.</p>
        <p className="mt-1 text-sm">Please contact the school administrator.</p>
      </div>
    );
  }

  const selectedChild = children.find((c: any) => c.id === selectedChildId) || children[0];

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--fg-base)]">
          <Users className="h-6 w-6 text-[var(--brand)]" /> Parent Portal
        </h1>
        <p className="mt-1 text-sm text-[var(--fg-muted)]">Monitor your child's academic progress.</p>
      </div>

      {/* Child Selector Tabs */}
      <div className="flex gap-2 overflow-x-auto border-b border-[var(--border-color)] pb-px">
        {children.map((child: any) => (
          <button
            key={child.id}
            onClick={() => setSelectedChildId(child.id)}
            className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              selectedChildId === child.id
                ? "border-[var(--brand)] text-[var(--brand)]"
                : "border-transparent text-[var(--fg-muted)] hover:text-[var(--fg-base)]"
            }`}
          >
            {child.firstName} {child.lastName}
          </button>
        ))}
      </div>

      {selectedChildId && (
        <div className="space-y-6">
          <ChildPerformance childId={selectedChildId} />
        </div>
      )}
    </div>
  );
}

/* Sub-component to load data for selected child */
function ChildPerformance({ childId }: { childId: string }) {
  const { data: assignments, isLoading: loadingAsg } = useChildAssignments(childId);
  const { data: submissions, isLoading: loadingSub } = useChildSubmissions(childId);

  if (loadingAsg || loadingSub) {
    return <div className="flex justify-center p-8"><Loader2 className="h-5 w-5 animate-spin text-[var(--brand)]" /></div>;
  }

  return (
    <div className="space-y-8">
      {/* Assignments Overview */}
      <div>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <GraduationCap className="h-5 w-5 text-[var(--brand)]" /> Assignments & Grades
        </h2>
        {!assignments?.length ? (
          <p className="text-sm text-[var(--fg-muted)]">No assignments found.</p>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Title</TH>
                <TH>Due</TH>
                <TH>Status</TH>
                <TH>Grade</TH>
              </TR>
            </THead>
            <TBody>
              {assignments.map((asg: any) => {
                const sub = asg.submissions?.[0]; // Assuming first is child's submission
                return (
                  <TR key={asg.id}>
                    <TD className="font-medium">{asg.title}</TD>
                    <TD className="text-sm text-[var(--fg-muted)]">
                      {asg.dueAt ? new Date(asg.dueAt).toLocaleDateString() : "—"}
                    </TD>
                    <TD>
                      {sub ? <Badge variant="success">Submitted</Badge> : <Badge variant="warning">Missing</Badge>}
                    </TD>
                    <TD>
                      {sub?.grade !== null && sub?.grade !== undefined ? (
                        <span className="font-bold text-[var(--brand)]">{sub.grade}%</span>
                      ) : (
                        <span className="text-[var(--fg-muted)]">—</span>
                      )}
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        )}
      </div>

      {/* Submissions History */}
      <div>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <CheckCircle2 className="h-5 w-5 text-[var(--brand)]" /> Submission History
        </h2>
        {!submissions?.length ? (
          <p className="text-sm text-[var(--fg-muted)]">No submissions found.</p>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Assignment</TH>
                <TH>Submitted</TH>
                <TH>Grade</TH>
                <TH>Feedback</TH>
              </TR>
            </THead>
            <TBody>
              {submissions.map((sub: any) => (
                <TR key={sub.id}>
                  <TD className="font-medium">{sub.assignment?.title}</TD>
                  <TD className="text-sm text-[var(--fg-muted)]">
                    {new Date(sub.submittedAt).toLocaleDateString()}
                  </TD>
                  <TD>
                    {sub.grade !== null ? (
                      <span className="font-bold text-[var(--brand)]">{sub.grade}%</span>
                    ) : (
                      <Badge variant="warning">Pending</Badge>
                    )}
                  </TD>
                  <TD className="max-w-xs truncate text-sm text-[var(--fg-muted)]">
                    {sub.feedback || "—"}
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

// "use client";

// import { Users, BookOpen, GraduationCap } from "lucide-react";
// import { Badge } from "@/components/ui/Badge";

// export default function ParentDashboardPage() {
//   return (
//     <div className="space-y-8">
//       {/* Header */}
//       <div>
//         <h1 className="text-3xl font-bold text-[var(--fg-base)]">Parent Portal</h1>
//         <p className="text-[var(--fg-muted)] mt-1">Monitor your child's academic progress and school activities.</p>
//       </div>

//       {/* Placeholder for Child's Overview */}
//       <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-8 text-center shadow-sm">
//         <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary-100)] dark:bg-[var(--primary-900)]">
//           <Users className="h-8 w-8 text-[var(--primary-600)] dark:text-[var(--primary-300)]" />
//         </div>
//         <h2 className="text-xl font-bold text-[var(--fg-base)]">Your Children</h2>
//         <p className="mt-2 text-sm text-[var(--fg-muted)] max-w-md mx-auto">
//           The API endpoint to link parents to students (`/parents/me/children`) is currently under development. 
//           Once deployed, your child's profile, grades, and attendance will appear here.
//         </p>
        
//         <div className="mt-8 grid gap-4 sm:grid-cols-2 max-w-2xl mx-auto opacity-50 pointer-events-none">
//           {/* Mock cards showing what it will look like */}
//           <div className="rounded-lg border border-[var(--border-color)] p-6 text-left">
//             <h3 className="font-bold flex items-center gap-2"><GraduationCap className="h-5 w-5" /> Child Name</h3>
//             <p className="text-sm text-[var(--fg-muted)] mt-2">Form 3A • ADM-001</p>
//             <div className="mt-4 flex gap-2">
//                <Badge>Active</Badge>
//                <Badge variant="success">GPA: 3.8</Badge>
//             </div>
//           </div>
          
//           <div className="rounded-lg border border-[var(--border-color)] p-6 text-left">
//             <h3 className="font-bold flex items-center gap-2"><BookOpen className="h-5 w-5" /> Attendance</h3>
//             <p className="text-sm text-[var(--fg-muted)] mt-2">Current Term</p>
//             <div className="mt-4 h-2 w-full bg-[var(--bg-muted)] rounded-full overflow-hidden">
//               <div className="h-full bg-green-500 w-[95%]" />
//             </div>
//             <p className="text-xs text-[var(--fg-muted)] mt-1">95% Present</p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }