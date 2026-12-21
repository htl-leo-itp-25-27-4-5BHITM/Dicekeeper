-- Use the same lock order as the catalog import to serialize concurrent starts.
LOCK TABLE class, background, ability IN SHARE ROW EXCLUSIVE MODE;

-- Older character drafts used 0 for an unset class or background.
DO $$
DECLARE
    optional_column text;
    relation record;
BEGIN
    FOREACH optional_column IN ARRAY ARRAY['classid', 'backgroundid']
    LOOP
        IF EXISTS (
            SELECT 1 FROM pg_attribute
            WHERE attrelid = 'character'::regclass
              AND attname = optional_column
              AND attnotnull
        ) THEN
            EXECUTE format('ALTER TABLE "character" ALTER COLUMN %I DROP NOT NULL', optional_column);
        END IF;
    END LOOP;

    UPDATE "character" SET classid = NULL WHERE classid = 0;
    UPDATE "character" SET backgroundid = NULL WHERE backgroundid = 0;

    -- External IDs use bigint, like the primary keys they reference.
    FOR relation IN SELECT * FROM (VALUES
        ('character', 'classid', 'class', 'fk_character_class'),
        ('character', 'backgroundid', 'background', 'fk_character_background'),
        ('campaign', 'player_id', 'player', 'fk_campaign_owner'),
        ('campaign_player', 'campaign_id', 'campaign', 'fk_campaign_player_campaign'),
        ('campaign_player', 'player_id', 'player', 'fk_campaign_player_player'),
        ('campaign_player', 'character_id', 'character', 'fk_campaign_player_character'),
        ('character_skill', 'characterid', 'character', 'fk_character_skill_character'),
        ('character_skill', 'skillid', 'skill', 'fk_character_skill_skill'),
        ('skill_proficiency', 'backgroundid', 'background', 'fk_skill_proficiency_background'),
        ('skill_proficiency', 'skillid', 'skill', 'fk_skill_proficiency_skill'),
        ('tool_proficiency', 'toolid', 'tool', 'fk_tool_proficiency_tool'),
        ('group_decision', 'campaign_id', 'campaign', 'fk_group_decision_campaign'),
        ('notification', 'player_id', 'player', 'fk_notification_recipient')
    ) AS foreign_keys(source_table, source_column, target_table, constraint_name)
    LOOP
        IF EXISTS (
            SELECT 1 FROM pg_attribute
            WHERE attrelid = to_regclass(relation.source_table)
              AND attname = relation.source_column
              AND atttypid = 'integer'::regtype
        ) THEN
            EXECUTE format('ALTER TABLE %I ALTER COLUMN %I TYPE bigint', relation.source_table, relation.source_column);
        END IF;

        -- Validate existing rows now, and keep deletions explicit in the application.
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint
            WHERE conrelid = to_regclass(relation.source_table)
              AND conname = relation.constraint_name
        ) THEN
            EXECUTE format(
                'ALTER TABLE %I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES %I (id)',
                relation.source_table, relation.constraint_name, relation.source_column, relation.target_table
            );
        END IF;
    END LOOP;
END
$$;
