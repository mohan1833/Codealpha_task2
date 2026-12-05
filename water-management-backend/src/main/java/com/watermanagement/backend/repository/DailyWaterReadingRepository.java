package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.DailyWaterReading;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DailyWaterReadingRepository extends JpaRepository<DailyWaterReading, Long> {
    List<DailyWaterReading> findByCommunityNameOrderByReadingDateDesc(String communityName);
    List<DailyWaterReading> findByCommunityNameAndReadingDateBetweenOrderByReadingDateAsc(String communityName, LocalDate startDate, LocalDate endDate);
    boolean existsByCommunityNameAndReadingDate(String communityName, LocalDate readingDate);
    List<DailyWaterReading> findByDeletedFalse();
    List<DailyWaterReading> findByDeletedTrue();
}
