-- Migration 014: Enable Realtime for dashboard auto-refresh
-- Supabase Realtime (postgres_changes) only fires for tables that are added to
-- the supabase_realtime publication. Without this, the dashboard falls back to
-- the 30s TanStack Query staleTime (still works, but no instant refresh).
--
-- Idempotent: each table is added only if it is not already a member, so this
-- migration can be re-run safely even if a table was auto-added by the Supabase
-- dashboard's Realtime toggle.

DO $$
DECLARE
  t record;
  already boolean;
BEGIN
  FOR t IN
    SELECT unnest(ARRAY[
      'products',
      'categories',
      'suppliers',
      'inventory',
      'inventory_transactions'
    ]) AS table_name
  LOOP
    SELECT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = t.table_name
    ) INTO already;

    IF NOT already THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', t.table_name);
      RAISE NOTICE 'Added % to supabase_realtime', t.table_name;
    ELSE
      RAISE NOTICE 'Skip % (already a member)', t.table_name;
    END IF;
  END LOOP;
END $$;
