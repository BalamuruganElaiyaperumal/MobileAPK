package com.market.management.repository;


import java.util.Optional;

import com.market.management.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {


	/**
	 * @param email
	 * @return
	 */
	Optional<User> findByEmail(String email);
	
	/**
	 * @return
	 */
	User findTopByOrderByIdDesc();

	/**
	 * @param userCode
	 * @return
	 */
	
	 Optional<User> findByUserCode(String userCode);

}
