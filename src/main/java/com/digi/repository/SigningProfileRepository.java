package com.digi.repository;

import com.digi.model.SigningProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SigningProfileRepository extends JpaRepository<SigningProfile, Long> {
    List<SigningProfile> findByUserId(Long userId);
}
