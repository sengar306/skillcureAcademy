package com.skillcure.crm;

import com.skillcure.leads.Lead;
import com.skillcure.leads.LeadRepository;
import com.skillcure.meta.MetaIntegrationSettings;
import com.skillcure.meta.MetaIntegrationSettingsRepository;
import com.skillcure.users.Role;
import com.skillcure.users.User;
import com.skillcure.users.UserRepository;
import com.skillcure.users.UserType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LeadAssignmentService {

    private final UserRepository userRepository;
    private final LeadRepository leadRepository;
    private final MetaIntegrationSettingsRepository settingsRepository;
    private final CrmAuditLogRepository auditLogRepository;

    public LeadAssignmentService(
            UserRepository userRepository,
            LeadRepository leadRepository,
            MetaIntegrationSettingsRepository settingsRepository,
            CrmAuditLogRepository auditLogRepository
    ) {
        this.userRepository = userRepository;
        this.leadRepository = leadRepository;
        this.settingsRepository = settingsRepository;
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional
    public void autoAssignNewLead(Lead lead) {
        MetaIntegrationSettings settings = settingsRepository.findById(1L).orElse(null);
        if (settings == null) {
            return;
        }

        User assignee = null;
        if (Boolean.TRUE.equals(settings.getRoundRobinEnabled())) {
            List<User> counsellors = userRepository
                    .findAllByUserTypeAndRoleAndIsActiveTrueAndAvailableForAssignmentTrueOrderByIdAsc(
                            UserType.STAFF, Role.COUNSELLOR
                    );
            if (!counsellors.isEmpty()) {
                Long lastId = settings.getLastRoundRobinUserId();
                assignee = counsellors.get(0);
                if (lastId != null) {
                    for (User candidate : counsellors) {
                        if (candidate.getId() > lastId) {
                            assignee = candidate;
                            break;
                        }
                    }
                }
                settings.setLastRoundRobinUserId(assignee.getId());
                settingsRepository.save(settings);
            }
        }

        if (assignee == null && settings.getDefaultAssigneeUser() != null) {
            User def = userRepository.findById(settings.getDefaultAssigneeUser().getId()).orElse(null);
            if (def != null && Boolean.TRUE.equals(def.getIsActive())) {
                assignee = def;
            }
        }

        if (assignee != null) {
            lead.setAssignedToUser(assignee);
            if (assignee.getManager() != null) {
                lead.setManager(assignee.getManager());
            }
        }
    }

    @Transactional
    public void assignLead(Lead lead, User targetStaff, User actor) {
        if (targetStaff.getUserType() != UserType.STAFF || !Boolean.TRUE.equals(targetStaff.getIsActive())) {
            throw new IllegalArgumentException("Leads can only be assigned to active staff members.");
        }
        String previousName = lead.getAssignedToUser() != null ? lead.getAssignedToUser().getFullName() : "Unassigned";
        lead.setAssignedToUser(targetStaff);
        if (targetStaff.getRole() == Role.MANAGER) {
            lead.setManager(targetStaff);
        } else if (targetStaff.getManager() != null) {
            lead.setManager(targetStaff.getManager());
        }
        leadRepository.save(lead);

        CrmAuditLog log = new CrmAuditLog();
        log.setStaff(actor);
        log.setAction("LEAD_ASSIGNED");
        log.setEntityType("LEAD");
        log.setEntityId(lead.getId());
        log.setDetails("Assigned from " + previousName + " to " + targetStaff.getFullName());
        auditLogRepository.save(log);
    }
}
