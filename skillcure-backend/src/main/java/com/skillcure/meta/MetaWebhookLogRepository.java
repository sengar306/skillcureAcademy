package com.skillcure.meta;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MetaWebhookLogRepository extends JpaRepository<MetaWebhookLog, Long> {
    List<MetaWebhookLog> findTop50ByOrderByReceivedAtDesc();
}
