-- PostgreSQL character catalog. Run in one transaction after Hibernate initializes the schema.
-- Adapted from the System Reference Document 5.2.1 by Wizards of the Coast LLC
-- (https://www.dndbeyond.com/srd), under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
-- Dicekeeper supplies the descriptions.
LOCK TABLE class, background, ability IN SHARE ROW EXCLUSIVE MODE;

-- Keep the original IDs available on a clean database. Use the existing sequence if
-- a preferred ID is taken, and advance past IDs inserted by older versions of this file.
SELECT setval('class_seq', GREATEST(12, coalesce(max(class.id), 0)))
FROM class
HAVING GREATEST(12, coalesce(max(class.id), 0)) >
       (SELECT CASE WHEN is_called THEN last_value ELSE last_value - 1 END FROM class_seq);

SELECT setval('background_seq', GREATEST(4, coalesce(max(background.id), 0)))
FROM background
HAVING GREATEST(4, coalesce(max(background.id), 0)) >
       (SELECT CASE WHEN is_called THEN last_value ELSE last_value - 1 END FROM background_seq);

SELECT setval('ability_seq', GREATEST(6, coalesce(max(ability.id), 0)))
FROM ability
HAVING GREATEST(6, coalesce(max(ability.id), 0)) >
       (SELECT CASE WHEN is_called THEN last_value ELSE last_value - 1 END FROM ability_seq);

WITH seed(id, name, description) AS (
    VALUES
        (1, 'Barbarian', 'Channels primal rage to endure danger and fight at close range.'),
        (2, 'Bard', 'Inspires allies and casts spells through music, words, or performance.'),
        (3, 'Cleric', 'Calls on divine magic to heal, protect, and confront supernatural threats.'),
        (4, 'Druid', 'Draws magic from nature and can take the form of animals.'),
        (5, 'Fighter', 'Masters weapons and armor and develops a distinctive fighting style.'),
        (6, 'Monk', 'Channels inner discipline into quick movement and precise strikes.'),
        (7, 'Paladin', 'Follows a sacred oath and wields divine magic to defend others.'),
        (8, 'Ranger', 'Tracks foes, explores the wilds, and uses magic tied to nature.'),
        (9, 'Rogue', 'Uses stealth, quick thinking, and precision to get past obstacles and foes.'),
        (10, 'Sorcerer', 'Shapes the innate magic that flows from an extraordinary origin.'),
        (11, 'Warlock', 'Gains occult magic through a pact with a powerful patron.'),
        (12, 'Wizard', 'Studies arcane magic and records learned spells in a spellbook.')
)
INSERT INTO class (id, name, description)
SELECT CASE WHEN occupied.id IS NULL THEN seed.id ELSE nextval('class_seq') END,
       seed.name, seed.description
FROM seed
LEFT JOIN class AS occupied ON occupied.id = seed.id
WHERE NOT EXISTS (SELECT 1 FROM class WHERE lower(class.name) = lower(seed.name));

WITH seed(id, name, description, feat, skills, tool_proficiencies, equipment) AS (
    VALUES
        (1, 'Acolyte', 'Served at a place of worship, learning its rites and tending to its community.',
         'Magic Initiate (Cleric)', 'Insight, Religion', 'Calligrapher’s Supplies',
         'A: Calligrapher’s Supplies, prayer book, Holy Symbol, 10 sheets of Parchment, Robe, 8 GP. B: 50 GP.'),
        (2, 'Criminal', 'Learned to work discreetly and find a way into places guarded by locks or watchful eyes.',
         'Alert', 'Sleight of Hand, Stealth', 'Thieves’ Tools',
         'A: 2 Daggers, Thieves’ Tools, Crowbar, 2 Pouches, Traveler’s Clothes, 16 GP. B: 50 GP.'),
        (3, 'Sage', 'Studied old texts and learned to trace the history and practice of magic.',
         'Magic Initiate (Wizard)', 'Arcana, History', 'Calligrapher’s Supplies',
         'A: Quarterstaff, Calligrapher’s Supplies, history book, 8 sheets of Parchment, Robe, 8 GP. B: 50 GP.'),
        (4, 'Soldier', 'Trained to work with a unit and stay composed under pressure.',
         'Savage Attacker', 'Athletics, Intimidation', 'One Gaming Set',
         'A: Spear, Shortbow, 20 Arrows, the chosen Gaming Set, Healer’s Kit, Quiver, Traveler’s Clothes, 14 GP. B: 50 GP.')
), repair_acolyte AS (
    UPDATE background AS existing
    SET description = seed.description,
        tool_proficiencies = seed.tool_proficiencies,
        equipment = seed.equipment
    FROM seed
    WHERE lower(existing.name) = 'acolyte' AND seed.name = 'Acolyte'
      AND existing.description = 'Intelligence, Wisdom, Charisma'
      AND existing.tool_proficiencies LIKE 'Calligraphers Supplies,%'
)
INSERT INTO background (id, name, description, feat, skills, tool_proficiencies, equipment)
SELECT CASE WHEN occupied.id IS NULL THEN seed.id ELSE nextval('background_seq') END,
       seed.name, seed.description, seed.feat, seed.skills, seed.tool_proficiencies, seed.equipment
FROM seed
LEFT JOIN background AS occupied ON occupied.id = seed.id
WHERE NOT EXISTS (SELECT 1 FROM background WHERE lower(background.name) = lower(seed.name));

WITH seed(id, name, description) AS (
    VALUES
        (1, 'Strength', 'Physical power'),
        (2, 'Dexterity', 'Agility and coordination'),
        (3, 'Constitution', 'Endurance'),
        (4, 'Intelligence', 'Reasoning and memory'),
        (5, 'Wisdom', 'Perception and intuition'),
        (6, 'Charisma', 'Presence and force of personality')
)
INSERT INTO ability (id, name, description)
SELECT CASE WHEN occupied.id IS NULL THEN seed.id ELSE nextval('ability_seq') END,
       seed.name, seed.description
FROM seed
LEFT JOIN ability AS occupied ON occupied.id = seed.id
WHERE NOT EXISTS (SELECT 1 FROM ability WHERE lower(ability.name) = lower(seed.name));
