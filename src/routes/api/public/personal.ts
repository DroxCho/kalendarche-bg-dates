import { createFileRoute } from "@tanstack/react-router";

import { Personal, PersonalImport } from "@/lib/api-schemas/personal";
import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { importPersonal, listPersonal } from "@/lib/personal-api.server";

export const Route = createFileRoute("/api/public/personal")({
  server: {
    handlers: apiHandlers(
      apiGet({ name: "listPersonal", output: Personal, handler: ({ supabase }) => listPersonal(supabase) }),
      apiPost({
        name: "importPersonal",
        summary: "Moves the entries a phone kept before sign-in into the account, without duplicates.",
        input: PersonalImport,
        output: Personal,
        handler: ({ input, supabase, userId }) => importPersonal(supabase, userId, input),
      }),
    ),
  },
});
