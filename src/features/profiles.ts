import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listProfiles, me, profileDetail, updateMe, updateMeMultipart } from "../api/endpoints";

export const qk = {
  me: ["me"] as const,
  profiles: (p: any) => ["profiles", p] as const,
  profile: (id: number) => ["profile", id] as const,
};

export function useMe() { return useQuery({ queryKey: qk.me, queryFn: me, staleTime: 60_000 }); }

export function useUpdateMe() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: updateMe, onSuccess: (profile) => qc.setQueryData(qk.me, profile) });
}

export function useUpdateMeMultipart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (form: FormData) => updateMeMultipart(form),
    onSuccess: (profile) => { qc.setQueryData(qk.me, profile); qc.invalidateQueries({ queryKey: ["profiles"] }); },
  });
}

export function useProfiles(params: any) {
  return useQuery({ queryKey: qk.profiles(params), queryFn: () => listProfiles(params) });
}

export function useProfileDetail(id: number) {
  return useQuery({ queryKey: qk.profile(id), queryFn: () => profileDetail(id), enabled: !!id });
}