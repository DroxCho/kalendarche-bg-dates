import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/anniversaries/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteAnniversary",
        input: z.object({ id: z.uuid() }),
        output: z.object({ id: z.uuid() }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("recurring_events").delete().eq("id", input.id).select("id");
          if (error) throw error;
          if (!data.length) throw apiError(404, "Entry not found");
          return { id: input.id };
        },
      }),
    ),
  },
});
