package com.seminar.chat.model;

public class RegisterRequest {

    private String email;
    private String password;
    private UserRole role; // HOST or GUEST (optional, defaults to GUEST)

    public RegisterRequest() {}

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public UserRole getRole() { return role; }
    public void setRole(UserRole role) { this.role = role; }
}
