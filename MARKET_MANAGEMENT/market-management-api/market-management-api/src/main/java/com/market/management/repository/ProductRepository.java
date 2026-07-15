package com.market.management.repository;

import com.market.management.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

	/**
	 * @param productName
	 * @return
	 */
	Optional<Product> findByProductName(String productName);

	/**
	 * @param productCode
	 * @return
	 */
	Optional<Product> findByProductCode(String productCode);
	

	
}
