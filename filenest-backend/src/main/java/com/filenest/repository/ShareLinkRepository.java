package com.filenest.repository;

import com.filenest.entity.ShareLink;
import com.filenest.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ShareLinkRepository extends JpaRepository<ShareLink, Long> {

    @Query("SELECT s FROM ShareLink s JOIN FETCH s.file WHERE s.token = :token")
    Optional<ShareLink> findByToken(@Param("token") String token);

    List<ShareLink> findByCreatedByOrderByExpiryDateDesc(User user);
}
