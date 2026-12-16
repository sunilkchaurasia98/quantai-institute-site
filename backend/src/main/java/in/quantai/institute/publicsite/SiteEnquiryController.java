package in.quantai.institute.publicsite;

import in.quantai.institute.common.ApiExceptionHandler.ApiProblem;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.web.bind.annotation.*;

import java.sql.Statement;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class SiteEnquiryController {
    private final JdbcTemplate db;
    public SiteEnquiryController(JdbcTemplate db) { this.db = db; }

    @PostMapping("/public/site-enquiries")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> submit(@Valid @RequestBody NewEnquiry request) {
        KeyHolder key = new GeneratedKeyHolder();
        db.update(connection -> {
            var statement = connection.prepareStatement("INSERT INTO site_enquiries(enquiry_type,full_name,email,mobile,course_name,branch_name,message) VALUES(?,?,?,?,?,?,?)", Statement.RETURN_GENERATED_KEYS);
            statement.setString(1, request.type); statement.setString(2, request.name); statement.setString(3, request.email);
            statement.setString(4, request.mobile); statement.setString(5, request.course); statement.setString(6, request.branch);
            statement.setString(7, request.message); return statement;
        }, key);
        return Map.of("id", key.getKey().longValue(), "message", "Thanks. The institute team will contact you soon.");
    }

    @GetMapping("/admin/site-enquiries")
    public List<Map<String, Object>> list() {
        return db.queryForList("SELECT id,enquiry_type AS enquiryType,full_name AS fullName,email,mobile,course_name AS courseName,branch_name AS branchName,message,status,submitted_at AS submittedAt FROM site_enquiries ORDER BY submitted_at DESC");
    }

    @PatchMapping("/admin/site-enquiries/{id}/status")
    public Map<String, Object> updateStatus(@PathVariable long id, @Valid @RequestBody StatusUpdate request) {
        int updated = db.update("UPDATE site_enquiries SET status=? WHERE id=?", request.status, id);
        if (updated == 0) throw new ApiProblem(HttpStatus.NOT_FOUND, "Enquiry not found");
        return db.queryForMap("SELECT id,status FROM site_enquiries WHERE id=?", id);
    }

    public record NewEnquiry(@NotBlank @Pattern(regexp="ADMISSION|CONTACT") String type,
                             @NotBlank @Size(max=140) String name,
                             @Email @Size(max=254) String email,
                             @NotBlank @Pattern(regexp="[+0-9 ()-]{7,30}") String mobile,
                             @Size(max=140) String course, @Size(max=140) String branch,
                             @Size(max=2000) String message) { }
    public record StatusUpdate(@NotBlank @Pattern(regexp="NEW|CONTACTED|ADMITTED|CLOSED") String status) { }
}
