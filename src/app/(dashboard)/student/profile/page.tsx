"use client";

import { useState } from "react";
import {
  useMyProfile,
  useUpdateProfile,
  useChangePassword,
  useMyEnrollments,
} from "@/hooks/useProfile";
import { useUploadFile } from "@/hooks/useFiles";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Loader2, User, Mail, Phone, Calendar, MapPin, Camera,
  Lock, BookOpen, GraduationCap, Users, Shield, X,
  CheckCircle2, Pencil, Hash, Building2,
} from "lucide-react";

export default function StudentProfilePage() {
  const { data: profile, isLoading } = useMyProfile();
  const { data: classes } = useMyEnrollments();
  const [tab, setTab] = useState<"overview" | "academic" | "security">("overview");

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--brand)]" />
      </div>
    );
  }
  if (!profile) return <div className="p-8 text-red-500">Profile not found.</div>;

  const initials = `${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`.toUpperCase();

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      {/* Header */}
      <div className="overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
        <div className="h-24 bg-gradient-to-r from-[var(--brand)] to-[var(--brand)]/60" />
        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <Avatar profile={profile} initials={initials} />
              <div className="pb-1">
                <h1 className="text-2xl font-bold text-[var(--fg-base)]">
                  {profile.firstName} {profile.lastName}
                </h1>
                <p className="text-sm text-[var(--fg-muted)]">{profile.user?.email}</p>
                {profile.admissionNo && (
                  <p className="mt-0.5 text-xs text-[var(--fg-muted)]">
                    Admission No: <span className="font-mono">{profile.admissionNo}</span>
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="success">Student</Badge>
              {profile.isActive ? (
                <Badge variant="success">Active</Badge>
              ) : (
                <Badge variant="danger">Inactive</Badge>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard icon={<BookOpen className="h-4 w-4" />} label="Enrolled Classes" value={String(classes?.length || 0)} />
            <StatCard icon={<GraduationCap className="h-4 w-4" />} label="Level" value={profile.level || "—"} />
            <StatCard
              icon={<Users className="h-4 w-4" />}
              label="Guardian"
              value={profile.parent ? `${profile.parent.firstName} ${profile.parent.lastName}` : "—"}
            />
            <StatCard
              icon={<Calendar className="h-4 w-4" />}
              label="Joined"
              value={profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "—"}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border-color)]">
        {[
          { key: "overview" as const, label: "Overview", icon: <User className="h-4 w-4" /> },
          { key: "academic" as const, label: "Academic", icon: <GraduationCap className="h-4 w-4" /> },
          { key: "security" as const, label: "Security", icon: <Shield className="h-4 w-4" /> },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.key
                ? "border-[var(--brand)] text-[var(--brand)]"
                : "border-transparent text-[var(--fg-muted)] hover:text-[var(--fg-base)]"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && <OverviewTab profile={profile} />}
      {tab === "academic" && <AcademicTab profile={profile} classes={classes} />}
      {tab === "security" && <SecurityTab />}
    </div>
  );
}

/* ---------------- Avatar ---------------- */
function Avatar({ profile, initials }: { profile: any; initials: string }) {
  const { mutate: uploadFile, isPending } = useUploadFile();
  const { mutate: updateProfile } = useUpdateProfile();

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadFile(
      { file, category: "AVATAR" },
      { onSuccess: (res: any) => updateProfile({ avatarFileId: res.id }) }
    );
  };

  return (
    <div className="relative">
      <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-[var(--bg-surface)] bg-[var(--brand)] text-2xl font-bold text-white shadow-md">
        {profile.avatarUrl ? (
          <img src={profile.avatarUrl} alt={initials} className="h-full w-full object-cover" />
        ) : (
          initials
        )}
      </div>
      <label className="absolute bottom-0 right-0 cursor-pointer rounded-full bg-[var(--brand)] p-1.5 text-white shadow-md transition-transform hover:scale-110">
        {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Camera className="h-3 w-3" />}
        <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={isPending} />
      </label>
    </div>
  );
}

/* ---------------- Stat card ---------------- */
function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] p-3">
      <div className="flex items-center gap-1.5 text-[var(--fg-muted)]">
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="mt-1 truncate text-sm font-bold text-[var(--fg-base)]">{value}</p>
    </div>
  );
}

/* ---------------- Overview ---------------- */
function OverviewTab({ profile }: { profile: any }) {
  const [isEditing, setIsEditing] = useState(false);
  const { mutate: updateProfile, isPending } = useUpdateProfile();

  const [form, setForm] = useState({
    firstName: profile.firstName || "",
    lastName: profile.lastName || "",
    phone: profile.phone || "",
    dateOfBirth: profile.dateOfBirth ? profile.dateOfBirth.split("T")[0] : "",
    address: profile.address || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(form, { onSuccess: () => setIsEditing(false) });
  };

  if (!isEditing) {
    return (
      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Personal Information</h2>
          <Button variant="secondary" onClick={() => setIsEditing(true)}>
            <Pencil className="mr-2 h-4 w-4" /> Edit
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <InfoRow icon={<User className="h-4 w-4" />} label="First Name" value={profile.firstName} />
          <InfoRow icon={<User className="h-4 w-4" />} label="Last Name" value={profile.lastName} />
          <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={profile.user?.email} />
          <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={profile.phone || "Not set"} />
          <InfoRow
            icon={<Calendar className="h-4 w-4" />}
            label="Date of Birth"
            value={profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : "Not set"}
          />
          <InfoRow icon={<MapPin className="h-4 w-4" />} label="Address" value={profile.address || "Not set"} />
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Edit Personal Information</h2>
        <button type="button" onClick={() => setIsEditing(false)} className="rounded p-1 hover:bg-[var(--bg-muted)]">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium">First Name</label>
          <Input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Last Name</label>
          <Input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Phone</label>
          <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 000 0000" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Date of Birth</label>
          <Input type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium">Address</label>
          <textarea
            className="h-20 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] p-3 text-sm"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Your address..."
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-[var(--border-color)] pt-4">
        <Button type="button" variant="secondary" onClick={() => setIsEditing(false)}>Cancel</Button>
        <Button type="submit" loading={isPending}>
          <CheckCircle2 className="mr-2 h-4 w-4" /> Save Changes
        </Button>
      </div>
    </form>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-[var(--fg-muted)]">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-[var(--fg-muted)]">{label}</p>
        <p className="truncate text-sm text-[var(--fg-base)]">{value || "—"}</p>
      </div>
    </div>
  );
}

/* ---------------- Academic ---------------- */
function AcademicTab({ profile, classes }: { profile: any; classes: any[] | undefined }) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
          <GraduationCap className="h-5 w-5 text-[var(--brand)]" /> Academic Details
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <InfoRow icon={<Hash className="h-4 w-4" />} label="Admission No" value={profile.admissionNo} />
          <InfoRow icon={<GraduationCap className="h-4 w-4" />} label="Level" value={profile.level || "—"} />
          <InfoRow icon={<Building2 className="h-4 w-4" />} label="Department" value={profile.department?.name || "—"} />
          <InfoRow
            icon={<Calendar className="h-4 w-4" />}
            label="Enrolled Since"
            value={profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "—"}
          />
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
          <BookOpen className="h-5 w-5 text-[var(--brand)]" /> Enrolled Classes
        </h2>
        {!classes?.length ? (
          <p className="text-sm text-[var(--fg-muted)]">You are not enrolled in any classes yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {classes.map((enr: any) => {
              const cls = enr.class ?? enr;
              return (
                <div key={enr.id} className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{cls.name}</p>
                      {cls.code && <p className="text-xs text-[var(--fg-muted)]">{cls.code}</p>}
                    </div>
                    <Badge variant="success">Active</Badge>
                  </div>
                  {cls.classTeacher && (
                    <p className="mt-2 text-xs text-[var(--fg-muted)]">
                      Teacher: {cls.classTeacher.firstName} {cls.classTeacher.lastName}
                    </p>
                  )}
                  {cls.department && (
                    <p className="mt-1 text-xs text-[var(--fg-muted)]">
                      Dept: {cls.department.name}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {profile.parent && (
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
            <Users className="h-5 w-5 text-[var(--brand)]" /> Guardian Information
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <InfoRow icon={<User className="h-4 w-4" />} label="Name" value={`${profile.parent.firstName} ${profile.parent.lastName}`} />
            <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={profile.parent.phone || "—"} />
            <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={profile.parent.user?.email || "—"} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Security ---------------- */
function SecurityTab() {
  const { mutate: changePassword, isPending } = useChangePassword();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.newPassword.length < 8) return setError("Password must be at least 8 characters.");
    if (form.newPassword !== form.confirmPassword) return setError("Passwords do not match.");
    changePassword(
      { currentPassword: form.currentPassword, newPassword: form.newPassword },
      { onSuccess: () => setForm({ currentPassword: "", newPassword: "", confirmPassword: "" }) }
    );
  };

  return (
    <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
      <h2 className="mb-1 flex items-center gap-2 text-lg font-bold">
        <Lock className="h-5 w-5 text-[var(--brand)]" /> Change Password
      </h2>
      <p className="mb-4 text-sm text-[var(--fg-muted)]">
        Keep your account secure by using a strong, unique password.
      </p>
      <form onSubmit={handleSubmit} className="max-w-md space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium">Current Password</label>
          <Input type="password" required value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">New Password</label>
          <Input type="password" required value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Confirm New Password</label>
          <Input type="password" required value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <Button type="submit" loading={isPending}>
          <CheckCircle2 className="mr-2 h-4 w-4" /> Update Password
        </Button>
      </form>
    </div>
  );
}