
package com.example.WaterSupplyManagementSystem.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.example.WaterSupplyManagementSystem.model.WaterConnection;

@Repository
public interface WaterConnectionRepository extends JpaRepository<WaterConnection, Long> {
}
