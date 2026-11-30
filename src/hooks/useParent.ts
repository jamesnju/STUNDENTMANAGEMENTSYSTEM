import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useMyChildren() {
  return useQuery({
    queryKey: ["parent", "children"],
    queryFn: async () => {
      const { data } = await api.get("/parents/me/children");
      return data.data;
    },
  });
}

export function useChildAssignments(childId: string) {
  return useQuery({
    queryKey: ["parent", "children", childId, "assignments"],
    queryFn: async () => {
      const { data } = await api.get(`/parents/me/children/${childId}/assignments`);
      return data.data;
    },
    enabled: !!childId,
  });
}

export function useChildSubmissions(childId: string) {
  return useQuery({
    queryKey: ["parent", "children", childId, "submissions"],
    queryFn: async () => {
      const { data } = await api.get(`/parents/me/children/${childId}/submissions`);
      return data.data;
    },
    enabled: !!childId,
  });
}