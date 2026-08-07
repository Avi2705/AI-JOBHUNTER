import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { contentService } from "../../services/contentService";
import { companyService } from "../../services/companyService";
import { userService } from "../../services/userService";
import type { JobFilters, AnyJob, MatchScoreResult } from "../../types";

// ── Query: Get all jobs with filters ─────────────────────────────────────────
export function useJobs(filters: JobFilters) {
  return useQuery({
    queryKey: ["jobs", filters],
    queryFn: async () => {
      const res = await contentService.getJobs(filters);
      return res.data;
    },
    staleTime: 1000 * 60 * 2, // 2min
  });
}

// ── Query: Get single job by ID ───────────────────────────────────────────────
export function useJob(id: string | undefined) {
  return useQuery({
    queryKey: ["job", id],
    queryFn: async () => {
      if (!id) throw new Error("Job ID is required");
      const res = await contentService.getSingleJob(id);
      return res.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5min
  });
}

// ── Query: Get saved jobs ─────────────────────────────────────────────────────
export function useSavedJobs() {
  return useQuery({
    queryKey: ["savedJobs"],
    queryFn: async () => {
      const res = await contentService.getSavedJobs();
      return res.data;
    },
  });
}

// ── Mutation: Save job ────────────────────────────────────────────────────────
export function useSaveJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => userService.saveJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedJobs"] });
    },
  });
}

// ── Mutation: Remove saved job ────────────────────────────────────────────────
export function useRemoveSavedJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => userService.removeSavedJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedJobs"] });
    },
  });
}

// ── Mutation: Apply for job ───────────────────────────────────────────────────
export function useApplyForJob() {
  return useMutation({
    mutationFn: (jobId: string) => userService.applyForJob(jobId),
  });
}

// ── Mutation: Post new job (employer) ─────────────────────────────────────────
export function usePostJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => companyService.postNewJob(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companyJobs"] });
    },
  });
}

// ── Mutation: Generate job description ────────────────────────────────────────
export function useGenerateJobDescription() {
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => companyService.generateJobDescription(data),
  });
}

// ── Mutation: Get job match score ─────────────────────────────────────────────
export function useJobMatchScore() {
  return useMutation({
    mutationFn: ({ jobId, isExternal }: { jobId: string; isExternal: boolean }) =>
      userService.getJobMatchScore(jobId, isExternal),
  });
}
