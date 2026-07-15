package com.market.management.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.market.management.model.ProductUnit;

@Repository
public interface ProductUnitRepository extends JpaRepository<ProductUnit, Long> {

    /**
     * @param productId
     * @param unitId
     * @return
     */
    Optional<ProductUnit> findByProductIdAndUnitId(Long productId, Long unitId);

    /**
     * @param productId
     * @param unitId
     * @return
     */
    boolean existsByProductIdAndUnitId(Long productId, Long unitId);

}