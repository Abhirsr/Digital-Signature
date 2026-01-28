package com.digi.model;

import jakarta.persistence.*;
import lombok.Data;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "signing_profiles")
@Data
public class SigningProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String alias; // e.g., "Personal", "Work", "Legal"
    private String organization;
    private String designation;

    @Lob
    @Column(name = "keystore_file")
    @JsonIgnore // Don't expose keystore bytes in API responses
    private byte[] keystore;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    // Manual getters/setters in case Lombok is not working in IDE
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getAlias() { return alias; }
    public void setAlias(String alias) { this.alias = alias; }
    public String getOrganization() { return organization; }
    public void setOrganization(String organization) { this.organization = organization; }
    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }
    public byte[] getKeystore() { return keystore; }
    public void setKeystore(byte[] keystore) { this.keystore = keystore; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
}
