ALTER TABLE public.custom_events
  ADD COLUMN leave_type text NOT NULL DEFAULT 'paid'
  CONSTRAINT custom_events_leave_type_check CHECK (leave_type IN ('paid', 'sick', 'unpaid'));