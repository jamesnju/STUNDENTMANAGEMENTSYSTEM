import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useTeacherProfile() {
  return useQuery({
    queryKey: ["teacher", "me"],
    queryFn: async () => {
      const { data } = await api.get("/teachers/me");
      return data.data;
    },
  });
}

export function useTeacherClasses() {
  return useQuery({
    queryKey: ["teacher", "classes"],
    queryFn: async () => {
      const { data } = await api.get("/teachers/me/classes");
      return data.data;
    },
  });
}

export function useTeacherStudents(params: Record<string, any> = {}) {
  return useQuery({
    queryKey: ["teacher", "students", params],
    queryFn: async () => {
      const { data } = await api.get("/teachers/me/students", { params });
      return data; // returns { success, data, meta }
    },
    placeholderData: (prev) => prev,
  });
}


// Assuming you have an endpoint like this. If not, check the backend section below.
export function useTeacherTimetable() {
  return useQuery({
    queryKey: ["teacher", "timetable"],
    queryFn: async () => {
      const { data } = await api.get("/teachers/me/timetable");
      return data.data;
    },
  });
}

// If you don't have a specific endpoint and want to fetch all slots:
export function useAllTimetableSlots() {
  return useQuery({
    queryKey: ["timetable", "all"],
    queryFn: async () => {
      // Assuming you have a generic timetable endpoint
      const { data } = await api.get("/timetable/slots", { params: { limit: 500 } });
      return data.data;
    },
  });
}