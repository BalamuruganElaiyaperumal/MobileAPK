package com.market.management.service;

import com.market.management.common.BaseDTO;
import com.market.management.dto.UserDTO;

public interface UserService {

	/**
	 * @param userDTO
	 * @return
	 */
	BaseDTO saveAndUpdate(UserDTO userDTO);

	/**
	 * @param userDTO
	 * @return
	 */
	BaseDTO login(UserDTO userDTO);

	/**
	 * @param userDTO
	 * @return
	 */
	BaseDTO checkUser(UserDTO userDTO);

	
	/**
	 * Update Profile
	 *
	 * @param userDTO
	 * @return
	 */
	BaseDTO updateProfile(UserDTO userDTO);
	
	
	/**
	 * @param userDTO
	 * @return
	 */
	BaseDTO validateSession(UserDTO userDTO);
   
}
