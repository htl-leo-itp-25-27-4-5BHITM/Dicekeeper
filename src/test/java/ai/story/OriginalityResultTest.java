package ai.story;

import ai.AiWebSearchResult;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Antwort des Prüfmodells lesen und mit der lokalen Namensliste kombinieren. */
class OriginalityResultTest {

    private static final List<AiWebSearchResult.Source> SOURCES =
            List.of(new AiWebSearchResult.Source("Wiki", "https://example.org/a"));

    @Test
    void readsJsonSurroundedByText() {
        String text = "Ich habe gesucht.\n```json\n{\"urteil\":\"AEHNLICH\",\"zusammenfassung\":\"Ein Name {kommt} vor.\","
                + "\"treffer\":[{\"werk\":\"Roman X\",\"element\":\"Morvhal\",\"grund\":\"gleicher Ort\",\"url\":\"https://example.org/x\"}]}\n```";
        OriginalityResult result = OriginalityResult.parse(text, SOURCES, 2, "claude-haiku-5-5");
        assertEquals(OriginalityResult.SIMILAR, result.verdict());
        assertEquals("Ein Name {kommt} vor.", result.summary());
        assertEquals("Morvhal", result.hits().get(0).element());
        assertEquals("https://example.org/x", result.hits().get(0).url());
        assertEquals(2, result.searches());
        assertEquals(1, result.sources().size());
    }

    @Test
    void unreadableAnswerIsUnclear() {
        assertEquals(OriginalityResult.UNCLEAR, OriginalityResult.parse("keine Ahnung", List.of(), 0, "m").verdict());
        assertEquals(OriginalityResult.UNCLEAR, OriginalityResult.parse("{\"urteil\":\"VIELLEICHT\"}", List.of(), 0, "m").verdict());
    }

    @Test
    void originalWithHitsBecomesSimilarAndUnsafeUrlsAreDropped() {
        String text = "{\"urteil\":\"ORIGINAL\",\"treffer\":[{\"werk\":\"W\",\"element\":\"E\",\"url\":\"javascript:alert(1)\"}]}";
        OriginalityResult result = OriginalityResult.parse(text, List.of(), 1, "m");
        assertEquals(OriginalityResult.SIMILAR, result.verdict());
        assertEquals("", result.hits().get(0).url());
    }

    @Test
    void localNamesUpgradeTheVerdict() {
        OriginalityResult web = OriginalityResult.parse("{\"urteil\":\"ORIGINAL\",\"treffer\":[]}", List.of(), 1, "m");
        List<KnownWorks.Match> matches = KnownWorks.find("Die Helden reisen nach Barovia und treffen Strahd.");
        assertEquals(2, matches.size());
        OriginalityResult merged = web.withLocalHits(matches);
        assertEquals(OriginalityResult.SIMILAR, merged.verdict());
        assertTrue(merged.hits().get(0).local());

        OriginalityResult copied = OriginalityResult.parse("{\"urteil\":\"UEBERNOMMEN\"}", List.of(), 1, "m");
        assertEquals(OriginalityResult.COPIED, copied.withLocalHits(matches).verdict());
    }

    @Test
    void knownWorksMatchesWholeWordsOnly() {
        assertTrue(KnownWorks.find("Ein Strahdinger Bauer und der Bergsauronit").isEmpty());
        assertEquals("Waterdeep", KnownWorks.find("in waterdeep, am Hafen").get(0).name());
        assertTrue(KnownWorks.find("Goblins und ein Feuerball").isEmpty());
        assertTrue(KnownWorks.size() > 50);
    }
}
