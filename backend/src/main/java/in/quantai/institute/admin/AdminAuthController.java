package in.quantai.institute.admin;

import in.quantai.institute.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import in.quantai.institute.common.ApiExceptionHandler.ApiProblem;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/auth")
public class AdminAuthController {
    private final JwtService jwt;
    private final String username;
    private final String password;

    public AdminAuthController(JwtService jwt, @Value("${app.admin.username}") String username,
                               @Value("${app.admin.password}") String password) {
        this.jwt = jwt; this.username = username; this.password = password;
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest request) {
        if (!same(username, request.username) || !same(password, request.password)) {
            throw new ApiProblem(HttpStatus.UNAUTHORIZED, "Email or password is incorrect");
        }
        return Map.of("accessToken", jwt.issueAdmin(username), "role", "ADMIN", "expiresInSeconds", 28800);
    }

    private boolean same(String expected, String supplied) {
        return MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), supplied.getBytes(StandardCharsets.UTF_8));
    }

    public record LoginRequest(@NotBlank String username, @NotBlank String password) { }
}
