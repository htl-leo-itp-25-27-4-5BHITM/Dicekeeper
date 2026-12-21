package mcp;

import io.quarkiverse.mcp.server.Prompt;
import io.quarkiverse.mcp.server.PromptArg;
import io.quarkiverse.mcp.server.PromptMessage;

/**
 * Ready-made prompts the user can pick in the AI client (in Claude via "+" / attach, in other clients
 * from their prompt menu). They start a guided conversation that then uses the Dicekeeper tools.
 */
public class CampaignMcpPrompts {

    @Prompt(name = "campaign_with_map",
            title = "Kampagne mit Karte erstellen",
            description = "Guided creation of a new Dicekeeper campaign including a map.")
    public PromptMessage campaignWithMap(
            @PromptArg(name = "idea", description = "Rough idea for the campaign, e.g. 'Untote in einer Zwergenmine'.",
                    required = false) String idea) {
        String start = idea == null || idea.isBlank()
                ? "Ask me for a rough idea first."
                : "My idea: " + idea.strip();
        return PromptMessage.withUserRole("""
                Help me create a new D&D campaign in Dicekeeper, including a map. Answer in my language.
                %s
                1. Suggest a name, a short public description for players and a private DM story, and ask me to
                   confirm or change them. Then create the campaign with create_campaign.
                2. Then the map. If you have the tool add_map_image, ask me whether I want a painted fantasy
                   image (you generate it with your own image generation and add it with add_map_image) or a
                   schematic battle map that Dicekeeper draws (create_map). If you do not have add_map_image,
                   do not ask: plan a battle map that fits the story and draw it with create_map.
                3. Show me the result and the link to the campaign, and offer to adjust the map.""".formatted(start));
    }
}
