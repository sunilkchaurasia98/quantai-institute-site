package in.quantai.institute.health;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/health")
public class HealthController {
    private final JdbcTemplate jdbc;

    public HealthController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /** Aggregated health: application process plus MySQL connectivity. */
    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> checks = new LinkedHashMap<>();
        checks.put("application", Map.of("status", "UP"));
        Map<String, Object> database = checkDatabase();
        checks.put("mysql", database);

        boolean ready = "UP".equals(database.get("status"));
        Map<String, Object> result = Map.of(
                "service", "quantai-institute",
                "status", ready ? "UP" : "DOWN",
                "timestamp", Instant.now(),
                "checks", checks);
        return ResponseEntity.status(ready ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE).body(result);
    }

    /** Liveness says whether the Spring Boot process is responding. */
    @GetMapping("/live")
    public Map<String, Object> liveness() {
        return Map.of("service", "quantai-institute", "status", "UP", "timestamp", Instant.now());
    }

    /** Readiness requires the database to answer a lightweight query. */
    @GetMapping("/ready")
    public ResponseEntity<Map<String, Object>> readiness() {
        return health();
    }

    private Map<String, Object> checkDatabase() {
        try {
            Integer result = jdbc.queryForObject("SELECT 1", Integer.class);
            String database = jdbc.queryForObject("SELECT DATABASE()", String.class);
            if (result != null && result == 1) {
                return Map.of("status", "UP", "database", database == null ? "unknown" : database);
            }
            return Map.of("status", "DOWN", "message", "Database health query returned an unexpected result");
        } catch (Exception exception) {
            return Map.of("status", "DOWN", "message", "Database connection check failed");
        }
    }
}
