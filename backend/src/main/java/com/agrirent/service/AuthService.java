package com.agrirent.service;

import com.agrirent.dto.ApiDtos.*;
import com.agrirent.entity.*;
import com.agrirent.entity.DomainEnums.Language;
import com.agrirent.entity.DomainEnums.Role;
import com.agrirent.exception.ApiException;
import com.agrirent.repository.FarmFieldRepository;
import com.agrirent.repository.FarmerRepository;
import com.agrirent.repository.UserRepository;
import com.agrirent.security.JwtUtil;
import com.agrirent.util.DtoMapper;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AuthService {
    private final AuthenticationManager authenticationManager;
    private final UserRepository users;
    private final FarmerRepository farmers;
    private final FarmFieldRepository fields;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwt;
    private final CurrentUserService currentUser;

    public AuthService(AuthenticationManager authenticationManager, UserRepository users, FarmerRepository farmers,
                       FarmFieldRepository fields, PasswordEncoder passwordEncoder, JwtUtil jwt,
                       CurrentUserService currentUser) {
        this.authenticationManager = authenticationManager;
        this.users = users;
        this.farmers = farmers;
        this.fields = fields;
        this.passwordEncoder = passwordEncoder;
        this.jwt = jwt;
        this.currentUser = currentUser;
    }

    public AuthResponse login(LoginRequest request) {
        String identifier = normalizeIdentifier(request.identifier());
        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(identifier, request.password()));
        } catch (AuthenticationException exception) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials for this role");
        }
        AppUser user = findUser(identifier);
        if (user.getRole() != request.role()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials for this role");
        }
        return new AuthResponse(jwt.generateToken(user), DtoMapper.user(user));
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String phone = normalizePhone(request.phone());
        if (users.existsByPhone(phone)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this phone number already exists");
        }

        AppUser user = new AppUser();
        user.setName(request.name().trim());
        user.setPhone(phone);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.FARMER);
        user = users.save(user);

        Farmer farmer = new Farmer();
        farmer.setUser(user);
        farmer.setVillage(request.village().trim());
        farmer.setPreferredLanguage(request.preferredLanguage() == null ? Language.EN : request.preferredLanguage());
        farmer = farmers.save(farmer);

        FarmField field = new FarmField();
        field.setFarmer(farmer);
        field.setPlotName("My Field");
        field.setAreaAcres(request.landAcres());
        field.setCropType(request.cropType().trim());
        fields.save(field);
        return new AuthResponse(jwt.generateToken(user), DtoMapper.user(user));
    }

    public UserResponse me() {
        return DtoMapper.user(currentUser.user());
    }

    private AppUser findUser(String identifier) {
        return users.findByEmailIgnoreCase(identifier).or(() -> users.findByPhone(identifier))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials for this role"));
    }

    private String normalizeIdentifier(String identifier) {
        String value = identifier.trim();
        return value.contains("@") ? value.toLowerCase() : normalizePhone(value);
    }

    private String normalizePhone(String phone) {
        String digits = phone.replaceAll("\\D", "");
        return digits.length() > 10 ? digits.substring(digits.length() - 10) : digits;
    }
}
