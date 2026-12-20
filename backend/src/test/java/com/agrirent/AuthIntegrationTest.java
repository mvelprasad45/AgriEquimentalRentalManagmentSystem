package com.agrirent;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.*;

import java.util.Map;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "spring.datasource.url=jdbc:h2:mem:agrirent;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;DATABASE_TO_LOWER=TRUE",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
        "app.jwt.secret=Integration-Test-Secret-At-Least-32-Bytes",
        "app.upload-dir=./target/test-uploads"
})
class AuthIntegrationTest {
    @Autowired
    private TestRestTemplate http;

    @Test
    void seededFarmerCanLoginAndRoleGuardBlocksAdminApi() {
        ResponseEntity<Map> login = http.postForEntity("/api/auth/login",
                Map.of("identifier", "9876543210", "password", "farmer123", "role", "FARMER"), Map.class);

        assertThat(login.getStatusCode()).isEqualTo(HttpStatus.OK);
        Map<?, ?> user = (Map<?, ?>) login.getBody().get("user");
        assertThat(user.get("name")).isEqualTo("Ravi Patil");
        String token = (String) login.getBody().get("token");

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        ResponseEntity<Map> profile = http.exchange("/api/farmer/profile", HttpMethod.GET,
                new HttpEntity<>(headers), Map.class);
        ResponseEntity<Map> forbidden = http.exchange("/api/admin/dashboard", HttpMethod.GET,
                new HttpEntity<>(headers), Map.class);

        assertThat(profile.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(forbidden.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
    }

    @Test
    void loginRejectsMismatchedRole() {
        ResponseEntity<Map> response = http.postForEntity("/api/auth/login",
                Map.of("identifier", "9876543210", "password", "farmer123", "role", "ADMIN"), Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void openApiIsPublicAndDeclaresJwtBearerAuthentication() {
        ResponseEntity<String> response = http.getForEntity("/v3/api-docs", String.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).contains("bearerAuth", "/api/farmer/bookings", "/api/operator/jobs");
    }

    @Test
    void farmerRegistrationCreatesProfileAndRejectsDuplicatePhone() {
        Map<String, Object> request = Map.of(
                "name", "New Farmer",
                "phone", "9876501234",
                "village", "New Village",
                "landAcres", 2.5,
                "cropType", "Wheat",
                "preferredLanguage", "MR",
                "password", "newfarmer123");
        ResponseEntity<Map> response = http.postForEntity("/api/auth/register", request, Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        String token = (String) response.getBody().get("token");
        assertThat(get(token, "/api/farmer/profile").get("village")).isEqualTo("New Village");
        assertThat(http.postForEntity("/api/auth/register", request, Map.class).getStatusCode())
                .isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void bookingAssignmentWorkBillingAndPaymentFlowEnforcesTimeOverlap() {
        String farmerToken = login("9876543210", "farmer123", "FARMER");
        Map<?, ?> field = firstItem(get(farmerToken, "/api/farmer/fields"));
        Map<?, ?> equipmentPage = get(farmerToken, "/api/farmer/equipment");
        Long seedDrillId = equipmentByName(equipmentPage, "Seed Drill").get("id") instanceof Number id ? id.longValue() : null;
        Long tractor2Id = equipmentByName(equipmentPage, "Tractor 2").get("id") instanceof Number id ? id.longValue() : null;

        LocalDate workDate = LocalDate.now().plusDays(10);
        Map<String, Object> firstCreated = post(farmerToken, "/api/farmer/bookings", Map.of(
                "fieldId", field.get("id"), "equipmentId", seedDrillId,
                "bookingDate", workDate.toString(), "timeSlot", "08:00 AM", "declaredAcres", 3.0, "notes", "Integration test"));
        Map<?, ?> firstBooking = (Map<?, ?>) firstCreated.get("booking");
        String confirmationCode = (String) firstCreated.get("confirmationCode");

        Map<String, Object> secondCreated = post(farmerToken, "/api/farmer/bookings", Map.of(
                "fieldId", field.get("id"), "equipmentId", tractor2Id,
                "bookingDate", workDate.toString(), "timeSlot", "09:00 AM", "declaredAcres", 2.0, "notes", "Conflict test"));
        Map<?, ?> secondBooking = (Map<?, ?>) secondCreated.get("booking");

        String adminToken = login("admin@agrirent.com", "admin123", "ADMIN");
        put(adminToken, "/api/admin/bookings/" + firstBooking.get("id") + "/approve", null);
        put(adminToken, "/api/admin/bookings/" + secondBooking.get("id") + "/approve", null);
        Map<?, ?> equipmentItem = equipmentByName(get(adminToken, "/api/admin/equipment"), "Tractor 1");
        Map<?, ?> operatorItem = firstItem(get(adminToken, "/api/admin/operators"));

        put(adminToken, "/api/admin/bookings/" + firstBooking.get("id") + "/assign",
                Map.of("equipmentId", equipmentItem.get("id"), "operatorId", operatorItem.get("id")));
        ResponseEntity<Map> conflictingAssignment = exchange(adminToken,
                "/api/admin/bookings/" + secondBooking.get("id") + "/assign", HttpMethod.PUT,
                Map.of("equipmentId", equipmentByName(get(adminToken, "/api/admin/equipment"), "Tractor 2").get("id"),
                        "operatorId", operatorItem.get("id")));
        assertThat(conflictingAssignment.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);

        String operatorToken = login("9123456780", "operator123", "OPERATOR");
        post(operatorToken, "/api/operator/jobs/" + firstBooking.get("id") + "/start",
                Map.of("startEngineHour", 1248.6));
        Map<String, Object> completion = post(operatorToken,
                "/api/operator/jobs/" + firstBooking.get("id") + "/complete",
                Map.of("endEngineHour", 1250.6, "actualAcres", 2.5,
                        "farmerConfirmationCode", confirmationCode));
        Map<?, ?> generatedBill = (Map<?, ?>) completion.get("bill");
        Long billId = ((Number) generatedBill.get("id")).longValue();
        assertThat(completion.get("acreageVarianceWarning")).isEqualTo(Boolean.TRUE);

        post(farmerToken, "/api/farmer/bills/" + billId + "/confirm-work", Map.of());
        Map<String, Object> paidBill = post(farmerToken, "/api/farmer/bills/" + billId + "/pay",
                Map.of("amount", generatedBill.get("totalAmount"), "method", "UPI"));
        assertThat(paidBill.get("status")).isEqualTo("PAID");
    }

    private String login(String identifier, String password, String role) {
        ResponseEntity<Map> response = http.postForEntity("/api/auth/login",
                Map.of("identifier", identifier, "password", password, "role", role), Map.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        return (String) response.getBody().get("token");
    }

    private Map get(String token, String path) {
        return exchange(token, path, HttpMethod.GET, null).getBody();
    }

    private Map<String, Object> post(String token, String path, Map<String, ?> body) {
        ResponseEntity<Map> response = exchange(token, path, HttpMethod.POST, body);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        return response.getBody();
    }

    private Map<String, Object> put(String token, String path, Map<String, ?> body) {
        ResponseEntity<Map> response = exchange(token, path, HttpMethod.PUT, body);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        return response.getBody();
    }

    private ResponseEntity<Map> exchange(String token, String path, HttpMethod method, Map<String, ?> body) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        if (body != null) headers.setContentType(MediaType.APPLICATION_JSON);
        return http.exchange(path, method, new HttpEntity<>(body, headers), Map.class);
    }

    private Map<?, ?> firstItem(Map<?, ?> page) {
        return (Map<?, ?>) ((java.util.List<?>) page.get("content")).get(0);
    }

    private Map<?, ?> equipmentByName(Map<?, ?> page, String namePart) {
        return ((java.util.List<Map<?, ?>>) page.get("content")).stream()
                .filter(item -> item.get("name").toString().contains(namePart)).findFirst().orElseThrow();
    }
}
