package com.digi.controller;

import com.digi.model.SigningProfile;
import com.digi.service.PdfSignatureService;
import com.digi.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // Allow all origins for development
public class PdfSignatureController {

    @Autowired
    private PdfSignatureService pdfSignatureService;
    
    @Autowired
    private UserService userService;

    // 1. Sync User from Google Login
    @PostMapping("/users/auth")
    public ResponseEntity<?> authUser(@RequestBody Map<String, String> payload) {
        try {
            String email = payload.get("email");
            String fullName = payload.get("fullName");
            com.digi.model.User user = userService.getOrCreateUser(email, fullName);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage()));
        }
    }

    // 2. Create Signing Profile
    @PostMapping("/users/{userId}/profiles")
    public ResponseEntity<?> createProfile(@PathVariable Long userId,
                                         @RequestParam String alias,
                                         @RequestParam String organization,
                                         @RequestParam String designation) {
        try {
            SigningProfile profile = userService.createProfile(userId, alias, organization, designation);
            return ResponseEntity.ok(profile);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage()));
        }
    }

    // 3. Get User Profiles
    // 3. Get User Profiles
    @GetMapping("/users/{userId}/profiles")
    public ResponseEntity<?> getUserProfiles(@PathVariable Long userId) {
        return ResponseEntity.ok(userService.getUserProfiles(userId));
    }

    // 4. Delete Profile
    @DeleteMapping("/users/profiles/{profileId}")
    public ResponseEntity<?> deleteProfile(@PathVariable Long profileId) {
        try {
            userService.deleteProfile(profileId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(createErrorResponse("Failed to delete profile: " + e.getMessage()));
        }
    }

    // 5. Sign PDF with Specific Profile & Config
    @PostMapping(value = "/pdf/sign/{profileId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> signPdf(@PathVariable Long profileId, 
                                   @RequestParam("file") MultipartFile file,
                                   @RequestParam(name = "reason", defaultValue = "Digital Signature") String reason,
                                   @RequestParam(name = "location", defaultValue = "India") String location,
                                   @RequestParam(name = "llx", defaultValue = "100") float llx,
                                   @RequestParam(name = "lly", defaultValue = "100") float lly,
                                   @RequestParam(name = "urx", defaultValue = "300") float urx,
                                   @RequestParam(name = "ury", defaultValue = "200") float ury,
                                   @RequestParam(name = "fontSize", required = false) Float fontSize
                                   ) {
        try {
            // Validate file
            if (file.isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(createErrorResponse("File is empty"));
            }

            if (!file.getOriginalFilename().toLowerCase().endsWith(".pdf")) {
                return ResponseEntity.badRequest()
                    .body(createErrorResponse("Only PDF files are allowed"));
            }

            // Sign the PDF
            byte[] signedPdf = pdfSignatureService.signPdf(profileId, file.getBytes(), reason, location, llx, lly, urx, ury, fontSize);

            // Return signed PDF
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", 
                "signed_" + file.getOriginalFilename());
            headers.setContentLength(signedPdf.length);

            return new ResponseEntity<>(signedPdf, headers, HttpStatus.OK);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(createErrorResponse("Error signing PDF: " + e.getMessage()));
        }
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> healthCheck() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "UP");
        response.put("service", "PDF Digital Signature Service");
        return ResponseEntity.ok(response);
    }

    private Map<String, String> createErrorResponse(String message) {
        Map<String, String> error = new HashMap<>();
        error.put("error", message);
        return error;
    }
}
