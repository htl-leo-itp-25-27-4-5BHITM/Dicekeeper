package web;

import io.quarkus.test.junit.QuarkusTest;
import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.allOf;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;

/** Frontend-Module dürfen nicht einen Tag lang im Browser hängen bleiben (keine Versionsnummer im Namen). */
@QuarkusTest
class StaticResourceCachingTest {

    @Test
    void frontendModulesAreCachedOnlyBriefly() {
        for (String path : new String[] {"/app/main.js", "/app/views/StoryWikiView.js"}) {
            given().when().get(path)
                    .then().statusCode(200)
                    .header("Cache-Control", allOf(containsString("max-age=60"), not(containsString("86400"))));
        }
    }
}
