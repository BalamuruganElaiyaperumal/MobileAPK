package com.market.management.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.market.management.model.Category;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    /**
     * @param categoryCode
     * @return
     */
    Optional<Category> findByCategoryCode(String categoryCode);

    /**
     * @param categoryName
     * @return
     */
    Optional<Category> findByCategoryName(String categoryName);

    /**
     * @param categoryCode
     * @return
     */
    boolean existsByCategoryCode(String categoryCode);

    /**
     * @param categoryName
     * @return
     */
    boolean existsByCategoryName(String categoryName);
}