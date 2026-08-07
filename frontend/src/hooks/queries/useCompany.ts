import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { companyService } from "../../services/companyService";

// ── Query: Get all company job listings ───────────────────────────────────────
export function useCompanyJobs() {
  return useQuery({
    queryKey: ["companyJobs"],
    queryFn: async () => {
      const res = await companyService.getAllJobListings();
      return res.data;
    },
  });
}

// ── Query: Get active company job listings ────────────────────────────────────
export function useActiveCompanyJobs() {
  return useQuery({
    queryKey: ["companyJobs", "active"],
    queryFn: async () => {
      const res = await companyService.getActiveJobListings();
      return res.data;
    },
  });
}

// ── Query: Get non-active company job listings ────────────────────────────────
export function useNonActiveCompanyJobs() {
  return useQuery({
    queryKey: ["companyJobs", "nonActive"],
    queryFn: async () => {
      const res = await companyService.getNonActiveJobListings();
      return res.data;
    },
  });
}

// ── Query: Get all applications ───────────────────────────────────────────────
export function useApplications(jobId?: string) {
  return useQuery({
    queryKey: jobId ? ["applications", jobId] : ["applications"],
    queryFn: async () => {
      const res = await companyService.getAllApplications(jobId);
      return res.data;
    },
  });
}

// ── Query: Get shortlisted candidates ─────────────────────────────────────────
export function useShortlistedCandidates() {
  return useQuery({
    queryKey: ["shortlistedCandidates"],
    queryFn: async () => {
      const res = await companyService.getShortListedCandidates();
      return res.data;
    },
  });
}

// ── Mutation: Shortlist candidate ─────────────────────────────────────────────
export function useShortlistCandidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { jobId: string; applicantId: string }) =>
      companyService.shortlistCandidate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["shortlistedCandidates"] });
    },
  });
}

// ── Mutation: Remove application ──────────────────────────────────────────────
export function useRemoveApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { jobId: string; applicantId: string }) =>
      companyService.removeApplication(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
    },
  });
}

// ── Mutation: Remove from shortlist ───────────────────────────────────────────
export function useRemoveFromShortlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { jobId: string; applicantId: string }) =>
      companyService.removeFromShortlist(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shortlistedCandidates"] });
    },
  });
}
