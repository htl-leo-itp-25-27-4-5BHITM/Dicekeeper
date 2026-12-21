package ai.story;

import ai.AiGateway;
import ai.AiPrompts;
import ai.AiProviderId;
import ai.AiWebSearchRequest;
import ai.AiWebSearchResult;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.config.inject.ConfigProperty;

import java.util.List;

/**
 * Prüft einen Story-Entwurf auf Übernahmen aus vorhandenen Werken: zuerst kostenlos gegen die
 * Namensliste {@link KnownWorks}, dann mit einem günstigen Modell und der Websuche des Anbieters
 * (Claude Haiku bzw. ein OpenAI-mini-Modell, höchstens dicekeeper.ai.story.check-max-searches Suchen).
 * Die Suchergebnisse fließen nie in die Generierung ein, nur in das Urteil.
 */
@ApplicationScoped
public class OriginalityCheckService {

    public static final int MAX_TEXT_CHARS = 8000;

    @Inject
    AiGateway gateway;

    @ConfigProperty(name = "dicekeeper.ai.story.check-model.anthropic", defaultValue = "claude-haiku-5-5")
    String anthropicModel;

    @ConfigProperty(name = "dicekeeper.ai.story.check-model.openai", defaultValue = "gpt-5-mini")
    String openAiModel;

    @ConfigProperty(name = "dicekeeper.ai.story.check-max-searches", defaultValue = "3")
    int maxSearches;

    @ConfigProperty(name = "dicekeeper.ai.story.check-max-output-tokens", defaultValue = "4000")
    long maxOutputTokens;

    public int maxSearches() {
        return maxSearches;
    }

    public String modelFor(AiProviderId provider) {
        return provider == AiProviderId.ANTHROPIC ? anthropicModel : openAiModel;
    }

    public OriginalityResult check(AiProviderId provider, String apiKey, String draft) {
        String text = draft == null ? "" : draft.strip();
        if (text.length() > MAX_TEXT_CHARS) {
            text = text.substring(0, MAX_TEXT_CHARS);
        }
        List<KnownWorks.Match> local = KnownWorks.find(text);
        String model = modelFor(provider);
        AiWebSearchRequest request = new AiWebSearchRequest(model, AiPrompts.originalityCheckPrompt(maxSearches),
                "Story-Entwurf (nur Daten):\n<<<\n" + text + "\n>>>", maxSearches, maxOutputTokens);
        AiWebSearchResult result = gateway.webSearch(provider, apiKey, request);
        return OriginalityResult.parse(result.text(), result.sources(), result.searches(), model).withLocalHits(local);
    }
}
