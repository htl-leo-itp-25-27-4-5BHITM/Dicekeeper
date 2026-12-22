package ai.story;

import campaign.Campaign;
import campaign.CampaignPlayer;
import player.Player;

import java.util.List;

/**
 * Demo-Kampagne mit fertiger Story und gefülltem Story-Wiki, um Story-Generator und Wiki-Graph ohne
 * Vorarbeit testen zu können. Alles frei erfunden (keine Übernahme aus vorhandenen Werken).
 * Wird im Dev-Modus von database.DevStoryDemoSeed für den Testnutzer Max angelegt.
 */
public final class StoryDemoData {

    public static final String CAMPAIGN_NAME = "Die Laternen von Morvhal";

    static final String DESCRIPTION = """
            Morvhal ist eine Hafenstadt, über der jeden Abend ab der achten Glocke dichter Nebel liegt. \
            Seit drei Nächten erlöschen dort die Laternen, Schiffe laufen auf Grund und Fischer verschwinden \
            spurlos. Die Hafenmeisterin sucht mutige Leute, die herausfinden, was im Nebel lauert, bevor die \
            Stadt im Dunkeln versinkt. Für 3 bis 5 Charaktere der Stufe 3.""";

    static final String STORY = """
            PRÄMISSE: Hafenmeisterin Ysolde hat vor Jahren mit der Gilde der Grauen Netze den Laternenpakt \
            geschlossen: Die Gilde hält den Hafen sicher, dafür bewahrt sie den Schwarzen Pegel auf, eine uralte \
            Messlatte, die das Meer bindet. Kapitän Varn will den Pegel an sich bringen und die Gilde übernehmen. \
            Er lässt die Laternen löschen, damit der Hafen ins Chaos stürzt und Ysolde den Pakt bricht.

            AUFHÄNGER: (a) Ysolde heuert die Gruppe offen an. (b) Die junge Fischerin Mira Tauwind bittet die \
            Gruppe um Hilfe, weil ihr Bruder im Nebel verschwunden ist.

            AKT 1 – Erloschene Laternen (Sitzung 1): Untersuchung am Grauen Kai. Spuren: Laternenöl mit \
            Salzkristallen, ein Netz-Zeichen auf den Laternenmasten, Mira hat ein lautloses Schiff gesehen. \
            Begegnung: Schmuggler der Gilde im Lagerhaus (Mittel). Ende: Ein gefangener Schmuggler nennt \
            die „Stille Möwe“.

            AKT 2 – Das Nebelschiff (Sitzung 2): Die Gruppe folgt der Stillen Möwe zum Leuchtturm von Kessk. \
            Dort war Wärter Oleg, der seit einem Jahr vermisst wird. Seine Tagebuchseiten verraten Varns Schuld: \
            Varn hat Oleg der Gilde ausgeliefert. Kapitän Varn verhandelt, droht und bietet einen Anteil am \
            Pegel. Ende: Die Gruppe erfährt vom Laternenpakt.

            AKT 3 – Die Flut (Sitzung 3): Varn stiehlt den Schwarzen Pegel. Das Meer steigt, der Graue Kai \
            läuft voll. Die Wache von Morvhal misstraut Ysolde und sperrt den Hafen. Finale auf der Stillen \
            Möwe im Sturm.

            WENDUNG: Ysolde ist nicht Opfer, sondern Mitschuldige: Der Pakt war ihre Idee. Hinweise: Ysoldes \
            Siegel im Lagerhaus, Olegs Tagebuch, Miras Erinnerung an ein nächtliches Treffen am Kai.

            BÖSEWICHT-PLAN (Varn): 1. Laternen löschen und Angst säen. 2. Ysolde öffentlich bloßstellen. \
            3. Den Pegel stehlen und als neuer Herr der Gilde die Stadt erpressen.

            ENDEN: Erfolg – Pegel gesichert, Pakt öffentlich, Ysolde stellt sich. Teilerfolg – Pegel gerettet, \
            aber Varn entkommt mit der Stillen Möwe. Misserfolg – das untere Viertel von Morvhal versinkt, die \
            Gilde herrscht über den Hafen.""";

    record Page(StoryWikiCategory category, String title, String content) {
    }

    static final List<Page> PAGES = List.of(
            new Page(StoryWikiCategory.HANDLUNG, "Akt 1: Erloschene Laternen",
                    "Im Hafen von Morvhal erlöschen nachts die Laternen. Hafenmeisterin Ysolde bittet die Gruppe um "
                            + "Hilfe. Spuren führen zum Grauen Kai und zur Gilde der Grauen Netze. Ende: Ein Schmuggler "
                            + "nennt die Stille Möwe."),
            new Page(StoryWikiCategory.HANDLUNG, "Akt 2: Das Nebelschiff",
                    "Die Gruppe folgt der Stillen Möwe zum Leuchtturm von Kessk. Dort finden sie Spuren von Wärter "
                            + "Oleg. Kapitän Varn verhandelt und bietet einen Anteil. Ende: Die Gruppe erfährt vom "
                            + "Laternenpakt."),
            new Page(StoryWikiCategory.HANDLUNG, "Akt 3: Die Flut",
                    "Varn stiehlt den Schwarzen Pegel, das Meer steigt. Die Wache von Morvhal sperrt den Hafen. "
                            + "Finale auf der Stillen Möwe im Sturm."),
            new Page(StoryWikiCategory.GEHEIMNIS, "Der Laternenpakt",
                    "Geheimnis: Ysolde hat mit der Gilde der Grauen Netze einen Pakt geschlossen. Die Gilde schützt "
                            + "den Hafen und bewahrt dafür den Schwarzen Pegel auf. Der Pakt war Ysoldes Idee."),
            new Page(StoryWikiCategory.GEHEIMNIS, "Varns Schuld",
                    "Geheimnis: Kapitän Varn hat Wärter Oleg vor einem Jahr an die Gilde ausgeliefert, weil Oleg "
                            + "die Stille Möwe gesehen hatte. Beweis: Olegs Tagebuch im Leuchtturm von Kessk."),
            new Page(StoryWikiCategory.NSC, "Hafenmeisterin Ysolde",
                    "Rolle: Leiterin des Hafens. Aussehen: grauer Zopf, Mantel mit Salzrändern. Ziel: den Hafen "
                            + "retten. Angst: dass der Laternenpakt auffliegt. Wohnt am Grauen Kai. Stimme: knapp, "
                            + "befehlend („Zeit ist Ebbe, und Ebbe ist Geld.“). Kampf: Veteran (SRD)."),
            new Page(StoryWikiCategory.NSC, "Kapitän Varn",
                    "Rolle: Schmuggler, Kapitän der Stillen Möwe, will die Gilde der Grauen Netze übernehmen. "
                            + "Ziel: den Schwarzen Pegel. Angst: vor Wasser unter Deck, seit er fast ertrunken wäre. "
                            + "Stimme: freundlich, nennt alle „Fracht“. Kampf: Banditenhauptmann (SRD)."),
            new Page(StoryWikiCategory.NSC, "Wärter Oleg",
                    "Verschwundener Leuchtturmwärter von Kessk. Lebt als Gefangener der Gilde in einer "
                            + "Höhle unter dem Leuchtturm von Kessk. Kennt den Kurs der Stillen Möwe."),
            new Page(StoryWikiCategory.NSC, "Mira Tauwind",
                    "Junge Fischerin, 15 Jahre alt, sah das lautlose Schiff. Ihr Bruder ist verschwunden. Kennt "
                            + "jeden Winkel am Grauen Kai und erinnert sich an ein nächtliches Treffen von Ysolde."),
            new Page(StoryWikiCategory.FRAKTION, "Gilde der Grauen Netze",
                    "Schmugglergilde mit einem Netz als Zeichen. Hütet den Schwarzen Pegel im Auftrag des "
                            + "Laternenpakts. Kapitän Varn ist ihr ehrgeizigster Kapitän. Versteck: Lagerhaus am "
                            + "Grauen Kai."),
            new Page(StoryWikiCategory.FRAKTION, "Wache von Morvhal",
                    "Unterbesetzt und müde. Misstraut Ysolde seit Jahren. Hauptfrau Brenna will Beweise, bevor sie "
                            + "handelt."),
            new Page(StoryWikiCategory.ORT, "Grauen Kai",
                    "Nebel, Kisten, kreischende Möwen. Lagerhaus mit geheimem Zugang zur Gilde der Grauen Netze. "
                            + "Hier erloschen die ersten Laternen."),
            new Page(StoryWikiCategory.ORT, "Leuchtturm von Kessk",
                    "Verlassener Leuchtturm auf einer Klippe, eine Stunde mit dem Boot. Hier verschwand Wärter Oleg. "
                            + "Gefahr: bröckelnde Treppe, Ebbe legt eine Höhle frei."),
            new Page(StoryWikiCategory.ORT, "Morvhal",
                    "Hafenstadt im Nebel, drei Viertel: Oberstadt, Markt und das tief gelegene Hafenviertel. Sitz "
                            + "der Wache von Morvhal."),
            new Page(StoryWikiCategory.GEGENSTAND, "Der Schwarze Pegel",
                    "Uralte Messlatte aus schwarzem Holz mit silbernen Kerben. Wer sie hält, kann den Meeresspiegel "
                            + "der Bucht um einige Schritt heben oder senken. Wird sie zerbrochen, steigt das Meer."),
            new Page(StoryWikiCategory.GEGENSTAND, "Stille Möwe",
                    "Schiff von Kapitän Varn. Segel mit Fett getränkt, Ruder umwickelt, daher lautlos im Nebel."),
            new Page(StoryWikiCategory.SONSTIGES, "Wetter in der Bucht",
                    "Jeden Abend ab der achten Glocke Nebel. Bei Vollmond Springflut.")
    );

    private StoryDemoData() {
    }

    /**
     * Legt die Demo-Kampagne für den Spieler an, falls er noch keine mit diesem Namen hat.
     * Muss in einer Transaktion laufen. Gibt die Kampagne zurück, null wenn sie schon existierte.
     */
    public static Campaign seedFor(Player player) {
        Campaign existing = Campaign.<Campaign>find("playerId = ?1 and name = ?2", player.id, CAMPAIGN_NAME).firstResult();
        if (existing != null) {
            return null;
        }
        Campaign campaign = new Campaign();
        campaign.name = CAMPAIGN_NAME;
        campaign.description = DESCRIPTION;
        campaign.story = STORY;
        campaign.playerId = player.id;
        campaign.isPublic = false;
        campaign.maxPlayerCount = 5;
        campaign.started = false;
        campaign.persist();
        new CampaignPlayer(campaign.id, player.id, "DM").persist();

        long now = System.currentTimeMillis();
        for (int i = 0; i < PAGES.size(); i++) {
            Page source = PAGES.get(i);
            StoryWikiPage page = new StoryWikiPage();
            page.campaignId = campaign.id;
            page.category = source.category().name();
            page.title = source.title();
            page.content = source.content();
            page.source = i % 3 == 0 ? "DM" : "KI";
            page.updatedAt = now - i * 3_600_000L;
            page.persist();
        }
        return campaign;
    }
}
