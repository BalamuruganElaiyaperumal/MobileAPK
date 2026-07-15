package com.market.management.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.market.management.model.ApplicationQuery;

@Repository
public interface ApplicationQueryRepository extends JpaRepository<ApplicationQuery, Long> {

	/**
	 * @param queryName
	 * @return
	 */
	Optional<ApplicationQuery> findByQueryName(String queryName);

	/**
	 * @param queryName
	 * @param activeStatus
	 * @return
	 */
	Optional<ApplicationQuery> findByQueryNameAndActiveStatus(String queryName, Boolean activeStatus);

}