package com.market.management.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.market.management.model.MenuMaster;

@Repository
public interface MenuMasterRepository extends JpaRepository<MenuMaster, Long> {

	@Query(value = """
			SELECT mm.*
			FROM menu_master mm
			INNER JOIN menu_role_mapping mrm
			    ON mrm.menu_id = mm.id
			WHERE mrm.role = :role
			  AND mrm.active_status = 1
			  AND mm.active_status = 1
			ORDER BY mm.display_order ASC
			""", nativeQuery = true)
	List<MenuMaster> findMenusByRole(@Param("role") String role);
}