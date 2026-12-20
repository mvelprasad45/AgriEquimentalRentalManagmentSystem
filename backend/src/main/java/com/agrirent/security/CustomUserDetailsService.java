package com.agrirent.security;

import com.agrirent.entity.AppUser;
import com.agrirent.repository.UserRepository;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {
    private final UserRepository users;

    public CustomUserDetailsService(UserRepository users) {
        this.users = users;
    }

    @Override
    public UserDetails loadUserByUsername(String identifier) throws UsernameNotFoundException {
        AppUser user = users.findByEmailIgnoreCase(identifier)
                .or(() -> users.findByPhone(identifier))
                .filter(AppUser::isActive)
                .orElseThrow(() -> new UsernameNotFoundException("User not found or inactive"));
        return User.withUsername(identifier)
                .password(user.getPasswordHash())
                .roles(user.getRole().name())
                .disabled(!user.isActive())
                .build();
    }
}
