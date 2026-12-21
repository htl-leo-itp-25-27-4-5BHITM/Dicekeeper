package ai.story;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Kostenlose Vorprüfung ohne KI: markante Eigennamen aus bekannten Abenteuern, Welten und Franchises.
 * Findet sie einen Namen im Entwurf, gilt der Entwurf mindestens als AEHNLICH, auch wenn die Websuche
 * nichts meldet oder nicht verfügbar ist. Nur eindeutige Namen, keine SRD-Begriffe (Goblin, Lich, ...).
 */
public final class KnownWorks {

    public record Match(String name, String work) {
    }

    private static final Map<String, String> NAMES = new LinkedHashMap<>();

    static {
        // D&D: Welten, Orte, Figuren und Abenteuer
        put("D&D: Ravenloft / Curse of Strahd", "Strahd", "Barovia", "Ravenloft", "Vallaki", "Ireena");
        put("D&D: Forgotten Realms", "Faerûn", "Faerun", "Waterdeep", "Tiefwasser", "Neverwinter", "Niewinter",
                "Baldur's Gate", "Baldurs Tor", "Candlekeep", "Kerzenburg", "Menzoberranzan", "Icewind Dale",
                "Eiswindtal", "Phandalin", "Phandelver", "Elminster", "Drizzt", "Zhentarim");
        put("D&D: Greyhawk / Abenteuer", "Greyhawk", "Mordenkainen", "Acererak", "Tomb of Horrors", "Vecna",
                "Tomb of Annihilation", "Chult", "Xanathar", "Tasha's", "Tiamat", "Tyranny of Dragons");
        put("D&D: Eberron / Spelljammer / Planescape", "Eberron", "Sharn", "Khorvaire", "Spelljammer",
                "Planescape", "Lady of Pain", "Wildemount", "Exandria", "Vox Machina", "Mighty Nein");
        put("Pathfinder", "Golarion", "Varisia", "Sandpoint");
        // Literatur, Film, Spiele
        put("Der Herr der Ringe", "Mittelerde", "Middle-earth", "Mordor", "Sauron", "Gandalf", "Frodo", "Auenland",
                "Gondor", "Rivendell", "Bruchtal", "Isengard");
        put("Harry Potter", "Hogwarts", "Voldemort", "Dumbledore");
        put("Das Lied von Eis und Feuer", "Westeros", "Winterfell", "King's Landing", "Königsmund", "Lannister",
                "Targaryen", "Daenerys");
        put("The Witcher", "Geralt von Riva", "Geralt of Rivia", "Kaer Morhen", "Yennefer");
        put("The Elder Scrolls", "Tamriel", "Skyrim", "Dovahkiin", "Morrowind");
        put("Zelda", "Hyrule", "Ganondorf");
        put("Warcraft", "Azeroth", "Arthas", "Sylvanas", "Stormwind", "Sturmwind");
        put("Dark Souls / Elden Ring", "Lordran", "Anor Londo", "The Lands Between");
        put("Star Wars", "Jedi", "Sith", "Tatooine", "Darth Vader");
        put("Warhammer", "Sigmar", "Imperium of Man", "Khorne", "Nurgle");
        put("Die Scheibenwelt", "Ankh-Morpork", "Rincewind");
        put("Conan", "Cimmeria", "Cimmerier");
    }

    private static final List<Map.Entry<Pattern, String>> PATTERNS = new ArrayList<>();

    static {
        for (Map.Entry<String, String> entry : NAMES.entrySet()) {
            Pattern pattern = Pattern.compile("(?<![\\p{L}\\p{N}])" + Pattern.quote(entry.getKey()) + "(?![\\p{L}\\p{N}])",
                    Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
            PATTERNS.add(Map.entry(pattern, entry.getKey()));
        }
    }

    private KnownWorks() {
    }

    private static void put(String work, String... names) {
        for (String name : names) {
            NAMES.put(name, work);
        }
    }

    /** Alle Namen aus der Liste, die im Text als ganzes Wort vorkommen (je Name einmal). */
    public static List<Match> find(String text) {
        List<Match> matches = new ArrayList<>();
        if (text == null || text.isBlank()) {
            return matches;
        }
        for (Map.Entry<Pattern, String> entry : PATTERNS) {
            Matcher matcher = entry.getKey().matcher(text);
            if (matcher.find()) {
                String name = entry.getValue();
                matches.add(new Match(name, NAMES.get(name)));
            }
        }
        return matches;
    }

    /** Für Tests und Doku: Anzahl der Namen in der Liste. */
    static int size() {
        return NAMES.size();
    }
}
