import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteAccount",
        summary: "Deletes the signed-in person's account and everything saved in it.",
        output: z.object({ deleted: z.literal(true) }),
        handler: async ({ userId }) => {
          // The account to delete is the verified caller, never a value from the request.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data: files } = await supabaseAdmin.storage.from("avatars").list(userId);
          if (files?.length) await supabaseAdmin.storage.from("avatars").remove(files.map((f) => `${userId}/${f.name}`));
          // These tables do not follow the account on their own; notes, birthdays and leave do.
          for (const table of ["recurring_events", "notification_preferences", "profiles"] as const) {
            const { error } = await supabaseAdmin.from(table).delete().eq("user_id", userId);
            if (error) throw error;
          }
          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw error;
          return { deleted: true as const };
        },
      }),
    ),
  },
});
