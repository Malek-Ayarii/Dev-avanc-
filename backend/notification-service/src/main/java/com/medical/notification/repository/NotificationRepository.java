package com.medical.notification.repository;

import com.medical.notification.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findTop50ByRecipientEmailIgnoreCaseOrderByCreatedAtDesc(String email);

    long countByRecipientEmailIgnoreCaseAndReadFalse(String email);

    @Modifying
    @Query("update Notification n set n.read = true where lower(n.recipientEmail) = lower(:email) and n.read = false")
    int markAllRead(@Param("email") String email);
}
