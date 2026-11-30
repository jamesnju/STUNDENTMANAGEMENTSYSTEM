import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

// ==========================================
// PROFILE (uses existing /students/me)
// ==========================================
export function useMyProfile() {
  return useQuery({
    queryKey: ["profile", "me"],
    queryFn: async () => (await api.get("/students/me")).data.data,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      firstName?: string;
      lastName?: string;
      phone?: string;
      dateOfBirth?: string;
      address?: string;
      avatarFileId?: string;
    }) => (await api.patch("/users/me", payload)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile", "me"] });
      qc.invalidateQueries({ queryKey: ["auth", "me"] });
      toast.success("Profile updated");
    },
    onError: (err: any) =>
      toast.error(err.response?.data?.error?.message || "Failed to update profile"),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (payload: { currentPassword: string; newPassword: string }) =>
      (await api.post("/users/me/change-password", payload)).data,
    onSuccess: () => toast.success("Password changed successfully"),
    onError: (err: any) =>
      toast.error(err.response?.data?.error?.message || "Failed to change password"),
  });
}

// ==========================================
// ACADEMIC (uses existing /students/me/classes)
// ==========================================
export function useMyEnrollments() {
  return useQuery({
    queryKey: ["profile", "classes"],
    queryFn: async () => (await api.get("/students/me/classes")).data.data,
  });
}