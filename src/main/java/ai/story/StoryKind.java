package ai.story;

import java.util.Locale;

/**
 * Was der Story-Generator erzeugen soll. storyLimit ist die Länge des STORY-Abschnitts: Eine ganze
 * Kampagne ersetzt die Story (max. 5000 Zeichen), alles andere wird angehängt.
 */
public enum StoryKind {
    KAMPAGNE(5000, """
            Entwirf eine komplette, neue Kampagnen-Story in verdichteter Form für den DM: Prämisse, \
            Aufhänger (zwei Varianten), Akte mit Schlüsselszenen, Orte, Bösewicht mit einem Plan in drei \
            Schritten, wichtige NSCs, eine Wendung mit Hinweisen und drei mögliche Enden. Lege alle \
            wichtigen Elemente als Wiki-Seiten an."""),
    KAPITEL(1500, """
            Schreib das nächste Kapitel (die nächste Sitzung), das an die bisherige Story und das Wiki \
            anschließt: kurzer Rückblick zum Vorlesen, drei mögliche Richtungen, der nächste Schritt des \
            Bösewichts und eine neue Begegnung. Mach nichts rückgängig, was die Gruppe erreicht hat. \
            Aktualisiere betroffene Wiki-Seiten und lege eine HANDLUNG-Seite für das Kapitel an."""),
    NSC(1500, """
            Erfinde die gewünschten NSCs (ohne Angabe: drei). Je NSC: Name, Rolle, Aussehen in einem Satz, \
            Ziel, Angst, Geheimnis, Sprechweise mit Beispielsatz, Kampfwerte (SRD-Wertblock oder „kämpft \
            nicht“). Jeder NSC bekommt eine Wiki-Seite. STORY enthält nur eine kurze Notiz, wie sie in die \
            Handlung passen."""),
    ORT(1500, """
            Erfinde die gewünschten Orte (ohne Angabe: zwei). Je Ort: Stimmung in einem Satz, was es zu \
            entdecken gibt, wer dort ist, eine Gefahr oder Komplikation. Jeder Ort bekommt eine Wiki-Seite. \
            STORY enthält nur eine kurze Notiz, wie die Orte in die Handlung passen."""),
    BEGEGNUNG(1500, """
            Entwirf eine Begegnung (Kampf, sozial oder Erkundung): Ort, Ziel der Gruppe, was die Gegenseite \
            will, Gelände, Ausgang ohne Kampf, Belohnung. Bei Kampf: Schwierigkeit nach den XP-Schwellen \
            des DMG mit einer Zeile Rechnung. Schreib die Begegnung in STORY und lege neue NSCs oder Orte \
            als Wiki-Seiten an."""),
    FREI(1500, """
            Erfülle den Wunsch des DM. Neue Figuren, Orte, Fraktionen, Geheimnisse und Gegenstände kommen \
            als Wiki-Seiten dazu.""");

    private final int storyLimit;
    private final String instruction;

    StoryKind(int storyLimit, String instruction) {
        this.storyLimit = storyLimit;
        this.instruction = instruction;
    }

    public int storyLimit() {
        return storyLimit;
    }

    public String instruction() {
        return instruction;
    }

    /** true, wenn das Ergebnis die bisherige Story ersetzt (sonst wird angehängt). */
    public boolean replacesStory() {
        return this == KAMPAGNE;
    }

    public static StoryKind parse(String raw) {
        if (raw == null || raw.isBlank()) {
            return KAMPAGNE;
        }
        try {
            return valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
