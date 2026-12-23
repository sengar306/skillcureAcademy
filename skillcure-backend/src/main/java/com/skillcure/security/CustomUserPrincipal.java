package com.skillcure.security;

import com.skillcure.users.Role;
import com.skillcure.users.User;
import com.skillcure.users.UserType;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

public class CustomUserPrincipal implements UserDetails {

    private final Long userId;
    private final UserType userType;
    private final Role role;
    private final String fullName;
    private final String email;
    private final String phone;
    private final String passwordHash;
    private final boolean active;
    private final boolean onboardingCompleted;

    public CustomUserPrincipal(User user) {
        this.userId = user.getId();
        this.userType = user.getUserType();
        this.role = user.getRole();
        this.fullName = user.getFullName();
        this.email = user.getEmail();
        this.phone = user.getPhone();
        this.passwordHash = user.getPasswordHash() == null ? "" : user.getPasswordHash();
        this.active = Boolean.TRUE.equals(user.getIsActive());
        this.onboardingCompleted = Boolean.TRUE.equals(user.getOnboardingCompleted());
    }

    public Long getUserId() { return userId; }
    public UserType getUserType() { return userType; }
    public Role getRole() { return role; }
    public String getFullName() { return fullName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public boolean isOnboardingCompleted() { return onboardingCompleted; }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() { return passwordHash; }

    @Override
    public String getUsername() {
        return email != null ? email : (phone != null ? phone : String.valueOf(userId));
    }

    @Override
    public boolean isAccountNonExpired() { return true; }

    @Override
    public boolean isAccountNonLocked() { return active; }

    @Override
    public boolean isCredentialsNonExpired() { return true; }

    @Override
    public boolean isEnabled() { return active; }
}

