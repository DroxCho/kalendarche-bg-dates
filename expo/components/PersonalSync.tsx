import { useEffect } from "react";
import { AppState } from "react-native";

import { useToast } from "@/components/ui/Toast";
import { connectAccount, disconnectAccount, onSyncFailure, refreshPersonal } from "@/lib/personal";
import { useSession } from "@/lib/supabase-auth";

/** Keeps the person's entries in step with their account: on sign-in, on sign-out and when the app comes back to the front. */
export function PersonalSync() {
  const { session, loading } = useSession();
  const toast = useToast();
  const userId = session?.user.id ?? null;

  useEffect(() => {
    if (loading) return;
    if (userId) void connectAccount();
    else disconnectAccount();
  }, [userId, loading]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") void refreshPersonal();
    });
    return () => sub.remove();
  }, []);

  useEffect(() => onSyncFailure((message) => toast.show({ message })), [toast]);

  return null;
}
