package com.skillcure.users;

public enum Role {
    STUDENT,
    SUPER_ADMIN,
    ADMIN,
    MANAGER,
    COUNSELLOR,
    TRAINER,
    PLACEMENT_MANAGER;

    public boolean isStaffRole() {
        return this != STUDENT;
    }

    public boolean isAdminLevel() {
        return this == SUPER_ADMIN || this == ADMIN;
    }
}

