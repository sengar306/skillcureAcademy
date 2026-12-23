package com.skillcure.auth;

import com.skillcure.users.Role;
import com.skillcure.users.User;
import com.skillcure.users.UserRepository;
import com.skillcure.users.UserType;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class Phase2DemoSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(Phase2DemoSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean seedDemoUsers;

    public Phase2DemoSeeder(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.auth.seed-demo-users:true}") boolean seedDemoUsers
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedDemoUsers = seedDemoUsers;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!seedDemoUsers) {
            return;
        }

        seedStaff("Super Admin", "superadmin@skillcureacademy.com", "Admin@123", Role.SUPER_ADMIN, null);
        seedStaff("Operations Admin", "admin@skillcureacademy.com", "Admin@123", Role.ADMIN, null);
        User manager = seedStaff("Vikram Manager", "manager@skillcureacademy.com", "Admin@123", Role.MANAGER, null);
        seedStaff("Riya Counsellor", "counsellor@skillcureacademy.com", "Admin@123", Role.COUNSELLOR, manager);
        seedStaff("Aarav Trainer", "trainer@skillcureacademy.com", "Admin@123", Role.TRAINER, null);
        seedStaff("Neha Placement", "placement@skillcureacademy.com", "Admin@123", Role.PLACEMENT_MANAGER, null);
    }

    private User seedStaff(String name, String email, String rawPassword, Role role, User manager) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            User staff = new User();
            staff.setUserType(UserType.STAFF);
            staff.setRole(role);
            staff.setFullName(name);
            staff.setEmail(email);
            staff.setPasswordHash(passwordEncoder.encode(rawPassword));
            staff.setIsActive(true);
            staff.setAvailableForAssignment(role == Role.COUNSELLOR || role == Role.MANAGER);
            staff.setManager(manager);
            staff.setOnboardingCompleted(true);
            User saved = userRepository.save(staff);
            log.info("Seeded demo staff account {} ({})", email, role);
            return saved;
        });
    }
}

