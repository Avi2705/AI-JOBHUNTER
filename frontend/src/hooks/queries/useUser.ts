import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { userService } from "../../services/userService";
import type { User, ATSScoreResult, ProfileGapResult } from "../../types";
import type { ScoreResumePayload } from "../../services/userService";

// ── Query: Get current user ───────────────────────────────────────────────────
export function useCurrentUser() {
  return useQuery({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const res = await userService.getCurrentUser();
      return res.data;
    },
    staleTime: 1000 * 60 * 5, // 5min
  });
}

// ── Query: Get public profile ─────────────────────────────────────────────────
export function usePublicProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ["publicProfile", userId],
    queryFn: async () => {
      if (!userId) throw new Error("User ID required");
      const res = await userService.getPublicProfile(userId);
      return res.data;
    },
    enabled: !!userId,
  });
}

// ── Mutation: Update user profile ─────────────────────────────────────────────
export function useUpdateUserProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => userService.updateUserProfile(data),
    onSuccess: (response) => {
      queryClient.setQueryData(["currentUser"], response.data);
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
}

// ── Mutation: Update profile picture ──────────────────────────────────────────
export function useUpdateProfilePicture() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => userService.updateProfilePicture(file),
    onSuccess: (response) => {
      queryClient.setQueryData(["currentUser"], response.data);
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
}

// ── Mutation: Add skill ───────────────────────────────────────────────────────
export function useAddSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (skill: string) => userService.addSkill(skill),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
}

// ── Mutation: Remove skill ────────────────────────────────────────────────────
export function useRemoveSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (skill: string) => userService.removeSkill(skill),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
}

// ── Mutation: Update resume ───────────────────────────────────────────────────
export function useUpdateResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (resume: string) => userService.updateResume(resume),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
    },
  });
}

// ── Mutation: ATS Resume Score ────────────────────────────────────────────────
export function useScoreResume() {
  return useMutation({
    mutationFn: (payload: ScoreResumePayload) => userService.scoreResume(payload),
  });
}

// ── Mutation: Profile Gap Analysis ────────────────────────────────────────────
export function useProfileGapAnalysis() {
  return useMutation({
    mutationFn: () => userService.getProfileGapAnalysis(),
  });
}
