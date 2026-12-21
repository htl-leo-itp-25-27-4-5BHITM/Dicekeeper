package ai.dmchat;

import ai.AiChatMessage;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.quarkus.oidc.AccessTokenCredential;
import io.quarkus.oidc.runtime.OidcUtils;
import io.quarkus.security.identity.SecurityIdentity;
import io.smallrye.mutiny.subscription.MultiEmitter;
import io.vertx.core.Vertx;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.Semaphore;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.stream.Stream;

import static mcp.McpScopes.CAMPAIGNS;

@ApplicationScoped
public class CodexDmChat {

    private static final Logger LOG = Logger.getLogger(CodexDmChat.class);
    private static final long TURN_TIMEOUT_MS = 90_000;
    private final Semaphore capacity = new Semaphore(4);

    @ConfigProperty(name = "dicekeeper.dm-chat.enabled", defaultValue = "false")
    boolean enabled;

    @ConfigProperty(name = "dicekeeper.dm-chat.executable")
    Optional<String> executable;

    @ConfigProperty(name = "dicekeeper.dm-chat.profile")
    Optional<String> profile;

    @ConfigProperty(name = "dicekeeper.dm-chat.model")
    Optional<String> model;

    @ConfigProperty(name = "dicekeeper.dm-chat.grant-directory")
    Optional<String> grantDirectory;

    @ConfigProperty(name = "dicekeeper.mcp.resource-url")
    String mcpUrl;

    @Inject
    ObjectMapper json;

    @Inject
    Vertx vertx;

    record Access(String chatGpt, String dicekeeper) {}

    record Event(String type, String text) {
        static Event error(String text) {
            return new Event("error", text);
        }
    }

    boolean available() {
        return enabled && executable.filter(value -> Files.isExecutable(Path.of(value))).isPresent()
                && profile.filter(value -> Files.isRegularFile(Path.of(value))).isPresent()
                && model.isPresent() && grantDirectory.isPresent();
    }

    Optional<String> planToken(String subject) {
        if (subject == null || !subject.matches("[a-zA-Z0-9_-]{1,128}")) {
            return Optional.empty();
        }
        Path grant = Path.of(grantDirectory.orElseThrow()).resolve(subject + ".json");
        try {
            JsonNode data = json.readTree(grant.toFile());
            String token = data.path("access_token").textValue();
            if (token != null && !token.isBlank() && data.path("expires_at").asLong() > Instant.now().getEpochSecond()) {
                return Optional.of(token);
            }
        } catch (IOException ignored) {
            // An absent or unreadable grant is equivalent to an unconnected account.
        }
        return Optional.empty();
    }

    Optional<String> mcpToken(SecurityIdentity identity, String subject) {
        AccessTokenCredential credential = identity.getCredential(AccessTokenCredential.class);
        if (credential == null || credential.getToken() == null) {
            return Optional.empty();
        }
        // The credential comes from Quarkus's OIDC code flow. The MCP tenant validates it on use.
        try {
            JsonNode claims = json.readTree(OidcUtils.decodeJwtContentAsString(credential.getToken()));
            JsonNode audience = claims.path("aud");
            boolean correctAudience = mcpUrl.equals(audience.asText());
            for (JsonNode value : audience) {
                correctAudience |= mcpUrl.equals(value.asText());
            }
            if (subject != null && subject.equals(claims.path("sub").asText()) && correctAudience
                    && Arrays.asList(claims.path("scope").asText().split("\\s+")).contains(CAMPAIGNS)
                    && claims.path("exp").asLong() > Instant.now().getEpochSecond()) {
                return Optional.of(credential.getToken());
            }
        } catch (IOException | IllegalArgumentException ignored) {
            // Tokens without readable scope and audience claims cannot be used for Dicekeeper MCP.
        }
        return Optional.empty();
    }

    void stream(long campaignId, List<AiChatMessage> conversation, Access access, MultiEmitter<? super Event> emitter) {
        if (emitter.isCancelled()) {
            return;
        }
        if (!capacity.tryAcquire()) {
            emitter.emit(Event.error("Codex ist gerade ausgelastet. Bitte versuche es gleich erneut.")).complete();
            return;
        }

        Path home = null;
        Process process = null;
        long timer = -1;
        AtomicBoolean timedOut = new AtomicBoolean();
        try {
            home = Files.createTempDirectory("dicekeeper-dm-chat-");
            Files.copy(Path.of(profile.orElseThrow()), home.resolve("config.toml"));
            process = startProcess(home, access);
            Process running = process;
            emitter.onTermination(running::destroyForcibly);
            timer = vertx.setTimer(TURN_TIMEOUT_MS, ignored -> {
                timedOut.set(true);
                running.destroyForcibly();
            });
            try (var input = running.inputReader(StandardCharsets.UTF_8);
                 var output = running.outputWriter(StandardCharsets.UTF_8)) {
                new CodexTurn(json, input, output).run(model.orElseThrow(), campaignId, conversation,
                        delta -> emitter.emit(new Event("delta", delta)));
            }
            emitter.emit(new Event("done", null));
        } catch (IOException | RuntimeException e) {
            if (!emitter.isCancelled()) {
                LOG.warnf("DM chat failed for campaign %d (%s)", campaignId, e.getClass().getSimpleName());
                emitter.emit(Event.error(timedOut.get()
                        ? "Codex hat zu lange für die Antwort gebraucht."
                        : "Codex konnte nicht antworten. Bitte versuche es erneut."));
            }
        } finally {
            if (timer != -1) {
                vertx.cancelTimer(timer);
            }
            try {
                if (process != null) {
                    process.destroyForcibly().onExit().join();
                }
                removeHome(home);
            } finally {
                capacity.release();
                emitter.complete();
            }
        }
    }

    private Process startProcess(Path home, Access access) throws IOException {
        ProcessBuilder builder = new ProcessBuilder(Path.of(executable.orElseThrow()).toAbsolutePath().toString(),
                "app-server", "--strict-config", "--listen", "stdio://",
                "--disable", "shell_tool", "--disable", "shell_snapshot", "--disable", "view_image",
                "--disable", "image_generation",
                "--disable", "apps", "--disable", "multi_agent", "--disable", "multi_agent_v2",
                "--disable", "hooks", "--disable", "goals",
                "-c", "model_provider=\"chatgpt_plan\"",
                "-c", "mcp_servers.dicekeeper.url=" + json.writeValueAsString(mcpUrl),
                "-c", "mcp_servers.dicekeeper.bearer_token_env_var=\"DICEKEEPER_MCP_ACCESS_TOKEN\"");
        builder.directory(home.toFile()).redirectError(ProcessBuilder.Redirect.DISCARD);
        Map<String, String> env = builder.environment();
        env.clear();
        env.put("HOME", home.toString());
        env.put("CODEX_HOME", home.toString());
        env.put("TMPDIR", home.toString());
        env.put("PATH", "/usr/local/bin:/usr/bin:/bin");
        env.put("ACCESS_TOKEN", access.chatGpt());
        env.put("DICEKEEPER_MCP_ACCESS_TOKEN", access.dicekeeper());
        return builder.start();
    }

    private void removeHome(Path home) {
        if (home == null) {
            return;
        }
        try (Stream<Path> paths = Files.walk(home)) {
            for (Path path : paths.sorted(Comparator.reverseOrder()).toList()) {
                Files.deleteIfExists(path);
            }
        } catch (IOException e) {
            LOG.warn("Could not remove temporary Codex workspace");
        }
    }
}
