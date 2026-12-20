package com.agrirent.repository;

import com.agrirent.entity.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByPhone(String phone);
    Optional<AppUser> findByEmailIgnoreCase(String email);
    Optional<AppUser> findByPhoneOrEmailIgnoreCase(String phone, String email);
    boolean existsByPhone(String phone);
    boolean existsByEmailIgnoreCase(String email);
}
