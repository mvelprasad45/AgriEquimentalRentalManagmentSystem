package com.agrirent.service;

import com.agrirent.entity.AppUser;
import com.agrirent.exception.ApiException;
import com.agrirent.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {
    private final UserRepository users;

    public CurrentUserService(UserRepository users) {
        this.users = users;
    }

    public AppUser user() {
        String identifier = SecurityContextHolder.getContext().getAuthentication().getName();
        return users.findByEmailIgnoreCase(identifier).or(() -> users.findByPhone(identifier))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Authenticated account no longer exists"));
    }
}
