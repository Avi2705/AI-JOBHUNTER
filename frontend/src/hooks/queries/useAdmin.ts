import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminService } from "../../services/adminService";
import type { CreateUserPayload, CreateCompanyPayload, OAuthSettings } from "../../services/adminService";

// ── Query: Get admin stats ────────────────────────────────────────────────────
export function useAdminStats() {
  return useQuery({
    queryKey: ["adminStats"],
    queryFn: async () => {
      const res = await adminService.getStats();
      return res.data;
    },
  });
}

// ── Query: Get all users ──────────────────────────────────────────────────────
export function useAdminUsers(role?: "jobSeeker" | "employer") {
  return useQuery({
    queryKey: role ? ["adminUsers", role] : ["adminUsers"],
    queryFn: async () => {
      const res = await adminService.getAllUsers(role);
      return res.data;
    },
  });
}

// ── Query: Get all jobs (admin) ───────────────────────────────────────────────
export function useAdminJobs() {
  return useQuery({
    queryKey: ["adminJobs"],
    queryFn: async () => {
      const res = await adminService.getAllJobs();
      return res.data;
    },
  });
}

// ── Query: Get sync stats ─────────────────────────────────────────────────────
export function useSyncStats() {
  return useQuery({
    queryKey: ["syncStats"],
    queryFn: async () => {
      const res = await adminService.getSyncStats();
      return res.data;
    },
  });
}

// ── Query: Get OAuth settings ─────────────────────────────────────────────────
export function useOAuthSettings() {
  return useQuery({
    queryKey: ["oauthSettings"],
    queryFn: async () => {
      const res = await adminService.getOAuthSettings();
      return res.data;
    },
  });
}

// ── Mutation: Create user ─────────────────────────────────────────────────────
export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateUserPayload) => adminService.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
    },
  });
}

// ── Mutation: Create company ──────────────────────────────────────────────────
export function useCreateCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCompanyPayload) => adminService.createCompany(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
    },
  });
}

// ── Mutation: Delete user ─────────────────────────────────────────────────────
export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
    },
  });
}

// ── Mutation: Delete job ──────────────────────────────────────────────────────
export function useDeleteJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.deleteJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminJobs"] });
    },
  });
}

// ── Mutation: Trigger sync ────────────────────────────────────────────────────
export function useTriggerSync() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => adminService.triggerSync(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["syncStats"] });
    },
  });
}

// ── Mutation: Update OAuth settings ───────────────────────────────────────────
export function useUpdateOAuthSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: Partial<OAuthSettings>) =>
      adminService.updateOAuthSettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["oauthSettings"] });
    },
  });
}
