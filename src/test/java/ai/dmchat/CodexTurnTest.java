package ai.dmchat;

import ai.AiChatMessage;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.io.StringReader;
import java.io.StringWriter;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CodexTurnTest {
    private static final String START = """
            {"id":1,"result":{}}
            {"id":2,"result":{"thread":{"id":"thread-1"}}}
            {"method":"turn/started","params":{"threadId":"thread-1","turn":{"id":"turn-1"}}}
            {"method":"item/agentMessage/delta","params":{"threadId":"thread-1","turnId":"turn-1","itemId":"answer","delta":"Hallo "}}
            {"id":3,"result":{"turn":{"id":"turn-1"}}}
            """;

    private final ObjectMapper json = new ObjectMapper();
    private final StringWriter requests = new StringWriter();
    private final List<AiChatMessage> conversation = List.of(
            new AiChatMessage("user", "Wer steht vor mir?"),
            new AiChatMessage("assistant", "Eine Wache."),
            new AiChatMessage("user", "Was trägt sie?"));

    @Test
    void streamsMatchingTurnAndSendsConversationInAnEphemeralThread() throws IOException {
        StringBuilder answer = new StringBuilder();
        turn(START + """
                {"method":"item/agentMessage/delta","params":{"threadId":"other","turnId":"turn-1","itemId":"answer","delta":"ignore"}}
                {"method":"item/agentMessage/delta","params":{"threadId":"thread-1","turnId":"turn-1","itemId":"answer","delta":"DM"}}
                {"method":"turn/completed","params":{"threadId":"thread-1","turn":{"id":"turn-1","status":"completed"}}}
                """).run("test-model", 12L, conversation, answer::append);

        assertEquals("Hallo DM", answer.toString());
        List<String> sent = requests.toString().lines().toList();
        assertEquals("initialize", json.readTree(sent.get(0)).path("method").asText());
        assertEquals("initialized", json.readTree(sent.get(1)).path("method").asText());
        JsonNode thread = json.readTree(sent.get(2)).path("params");
        assertTrue(thread.path("ephemeral").asBoolean());
        assertTrue(thread.path("baseInstructions").asText().contains("campaign ID is 12"));
        JsonNode prompt = json.readTree(sent.get(3)).at("/params/input/0/text");
        assertEquals(json.valueToTree(conversation), json.readTree(prompt.asText()));
    }

    @Test
    void rejectsInterruptedTurnsAndUnexpectedServerRequests() {
        List<String> deltas = new ArrayList<>();
        assertThrows(IOException.class, () -> turn(START + """
                {"method":"turn/completed","params":{"threadId":"thread-1","turn":{"id":"turn-1","status":"interrupted"}}}
                """).run("test-model", 12L, conversation, deltas::add));
        assertEquals(List.of("Hallo "), deltas);
        assertThrows(IOException.class, () -> turn(START + """
                {"id":17,"method":"item/commandExecution/requestApproval","params":{}}
                """).run("test-model", 12L, conversation, ignored -> {}));
    }

    private CodexTurn turn(String events) {
        return new CodexTurn(json, new BufferedReader(new StringReader(events)), new BufferedWriter(requests));
    }
}
