package com.digi.service;

import com.digi.model.User;
import com.digi.repository.UserRepository;
import com.digi.util.KeystoreGenerator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.digi.repository.SigningProfileRepository profileRepository;

    @Transactional
    public User getOrCreateUser(String email, String fullName) {
        return userRepository.findByEmail(email)
            .orElseGet(() -> {
                User newUser = new User();
                newUser.setEmail(email);
                newUser.setFullName(fullName);
                return userRepository.save(newUser);
            });
    }

    @Transactional
    public com.digi.model.SigningProfile createProfile(Long userId, String alias, String organization, String designation) throws Exception {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new Exception("User not found"));
            
        // Generate keystore logic moved here
        byte[] keystore = KeystoreGenerator.generateKeystore(user.getFullName(), organization);
        
        com.digi.model.SigningProfile profile = new com.digi.model.SigningProfile();
        profile.setUser(user);
        profile.setAlias(alias);
        profile.setOrganization(organization);
        profile.setDesignation(designation);
        profile.setKeystore(keystore);
        
        return profileRepository.save(profile);
    }
    
    @Transactional(readOnly = true)
    public java.util.List<com.digi.model.SigningProfile> getUserProfiles(Long userId) {
        return profileRepository.findByUserId(userId);
    }

    @Transactional
    public void deleteProfile(Long profileId) {
        profileRepository.deleteById(profileId);
    }
}
