package mcp;

import io.quarkiverse.mcp.server.Prompt;
import io.quarkiverse.mcp.server.PromptArg;
import io.quarkiverse.mcp.server.PromptMessage;

/**
 * Ready-made prompts the user can pick in the AI client (in Claude via "+" / attach, in other clients
 * from their prompt menu). They start a guided conversation that then uses the Dicekeeper tools.
 */
public class CampaignMcpPrompts {

    @Prompt(name = "new_campaign",
            title = "Kampagne mit KI erstellen",
            description = "Guided creation of a new Dicekeeper campaign: eight questions, an original draft, "
                    + "then the campaign, its story wiki and optionally a map are created in Dicekeeper.")
    public PromptMessage newCampaign(
            @PromptArg(name = "idea", description = "Rough idea for the campaign, e.g. 'Untote in einer Zwergenmine'.",
                    required = false) String idea) {
        return PromptMessage.withUserRole(CampaignCreationGuide.text(idea));
    }
}
