package com.market.management.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.market.management.model.Unit;

public interface UnitRepository extends JpaRepository<Unit, Long> {

	/**
	 * @param unitCode
	 * @return
	 */
	Optional<Unit> findByUnitCode(String unitCode);

	/**
	 * @param unitName
	 * @return
	 */
	Optional<Unit> findByUnitName(String unitName);
	

}