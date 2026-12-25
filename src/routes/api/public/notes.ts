import { createFileRoute } from "@tanstack/react-router";

import { NoteInput, Note } from "@/lib/api-schemas/personal";
import { apiHandlers, apiPost } from "@/lib/api-route";
import { createNote } from "@/lib/personal-api.server";

export const Route = createFileRoute("/api/public/notes")({
  server: {
    handlers: apiHandlers(
      apiPost({ name: "createNote", input: NoteInput, output: Note, handler: ({ input, supabase, userId }) => createNote(supabase, userId, input) }),
    ),
  },
});
