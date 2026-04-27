package com.seminar.chat.controller;

import com.seminar.chat.model.LoginRequest;
import com.seminar.chat.model.RegisterRequest;
import com.seminar.chat.model.User;
import com.seminar.chat.model.UserRole;
import com.seminar.chat.repository.UserRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;

    public AuthController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Email already exists"));
        }

        UserRole role = (request.getRole() != null) ? request.getRole() : UserRole.GUEST;
        
        // Basic requirement: Only one HOST allowed
        if (role == UserRole.HOST && userRepository.findAll().stream().anyMatch(u -> u.getRole() == UserRole.HOST)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "A host already exists. Only one host is allowed."));
        }

        User user = new User(request.getEmail(), request.getPassword(), role);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "User registered successfully", "role", role));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request, HttpSession session) {
        String email = request.getEmail();
        String password = request.getPassword();

        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isPresent() && userOpt.get().getPassword().equals(password)) {
            User user = userOpt.get();
            session.setAttribute("user", user.getEmail());
            session.setAttribute("role", user.getRole().name());
            
            return ResponseEntity.ok(Map.of(
                    "message", "Login successful",
                    "email", user.getEmail(),
                    "role", user.getRole()
            ));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Invalid email or password"));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    @GetMapping("/me")
    public ResponseEntity<?> currentUser(HttpSession session) {
        String user = (String) session.getAttribute("user");
        String role = (String) session.getAttribute("role");
        if (user != null) {
            return ResponseEntity.ok(Map.of("email", user, "role", role));
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Not logged in"));
    }

    @GetMapping("/users")
    public ResponseEntity<?> listUsers() {
        var users = userRepository.findAll().stream()
                .map(u -> Map.of("id", u.getId(), "email", u.getEmail(), "role", u.getRole()))
                .toList();
        return ResponseEntity.ok(users);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id, HttpSession session) {
        String role = (String) session.getAttribute("role");
        if (!"HOST".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Only host can remove users"));
        }

        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "User not found"));
        }

        if (userOpt.get().getRole() == UserRole.HOST) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Cannot delete host user"));
        }

        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "User removed successfully"));
    }
}
