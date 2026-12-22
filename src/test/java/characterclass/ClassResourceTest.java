package characterclass;

import io.quarkus.test.junit.QuarkusTest;
import io.quarkus.test.security.TestSecurity;
import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.hasSize;

@QuarkusTest
class ClassResourceTest {
    @Test
    @TestSecurity(user = "class-test")
    void returnsBundledClassesWhenTheTestDatabaseStartsEmpty() {
        given().when().get("/api/classes").then().statusCode(200).body("", hasSize(10));
        given().when().get("/api/background/all").then().statusCode(200).body("", hasSize(1));
        given().when().get("/api/ability/all").then().statusCode(200).body("", hasSize(6));
    }
}
