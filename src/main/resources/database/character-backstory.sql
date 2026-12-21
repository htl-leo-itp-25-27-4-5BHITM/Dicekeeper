DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_attribute
        WHERE attrelid = 'character'::regclass
          AND attname = 'info'
          AND atttypid = 'varchar'::regtype
          AND atttypmod >= 0
    ) THEN
        ALTER TABLE character ALTER COLUMN info TYPE text;
    END IF;
END
$$;
