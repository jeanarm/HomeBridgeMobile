import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { conversations, listMessages, markRead, sendMessage, startConversation } from "../api/endpoints";

export const qk = { convos: ["conversations"] as const, msgs: (cid: string) => ["msgs", cid] as const };

export function useConversations() { return useQuery({ queryKey: qk.convos, queryFn: conversations, staleTime: 15_000 }); }
export function useMessages(cid: string) { return useQuery({ queryKey: qk.msgs(cid), queryFn: () => listMessages(cid), enabled: !!cid }); }

export function useSendMessage(cid: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => sendMessage(cid, body),
    onMutate: async (body) => {
      await qc.cancelQueries({ queryKey: qk.msgs(cid) });
      const prev = qc.getQueryData<any[]>(qk.msgs(cid)) || [];
      const optimistic = { id: `opt-${Date.now()}`, sender: { username: "me" }, body, created_at: new Date().toISOString(), is_read: true, read_at: null };
      qc.setQueryData(qk.msgs(cid), [...prev, optimistic]);
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) qc.setQueryData(qk.msgs(cid), ctx.prev); },
    onSettled: () => qc.invalidateQueries({ queryKey: qk.msgs(cid) }),
  });
}

export function useMarkRead(cid: string) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: () => markRead(cid), onSuccess: () => { qc.invalidateQueries({ queryKey: qk.convos }); qc.invalidateQueries({ queryKey: qk.msgs(cid) }); } });
}

export function useStartConversation() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (uid: number) => startConversation(uid), onSuccess: () => qc.invalidateQueries({ queryKey: qk.convos }) });
}