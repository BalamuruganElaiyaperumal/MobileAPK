package com.market.management.controller;

import com.market.management.common.BaseDTO;
import com.market.management.dto.UserDTO;
import com.market.management.service.UserService;

import lombok.extern.log4j.Log4j2;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Log4j2
@RestController
@RequestMapping("/users")
public class UserController {
	
	@Autowired
	private UserService userService;

	/**
	 * Single endpoint that creates a user (when {@code id} is null in the body) or
	 * updates an existing one (when {@code id} is provided).
	 */
	@PostMapping("/save")
	public BaseDTO saveAndUpdate(@RequestBody UserDTO userDTO) {

		log.info("saveAndUpdate - START");

		BaseDTO baseDTO = userService.saveAndUpdate(userDTO);

		log.info("saveAndUpdate - END");
		
		return  baseDTO;

	}

	/**
	 * @param userDTO
	 * @return
	 */
	@PostMapping("/login")
	public BaseDTO login(@RequestBody UserDTO userDTO) {

		log.info("login - START");

		BaseDTO baseDTO = userService.login(userDTO);

		log.info("login - END");

		return baseDTO;
	}
	
	
	/**
	 * @param userDTO
	 * @return
	 */
	@PostMapping("/check")
	public BaseDTO checkUser(@RequestBody UserDTO userDTO) {

		log.info("checkUser - START");

		BaseDTO baseDTO = userService.checkUser(userDTO);

		log.info("checkUser - END");

		return baseDTO;
	}
	
	/**
	 * Update Profile
	 *
	 * @param userDTO
	 * @return
	 */
	@PostMapping("/updateprofile")
	public BaseDTO updateProfile(@RequestBody UserDTO userDTO) {

		log.info("updateProfile - START");

		BaseDTO baseDTO = userService.updateProfile(userDTO);

		log.info("updateProfile - END");

		return baseDTO;
	}
	
	/**
	 * @param userDTO
	 * @return
	 */
	@PostMapping("/validatesession")
	public BaseDTO validateSession(@RequestBody UserDTO userDTO) {

		log.info("validateSession - START");

		BaseDTO baseDTO = userService.validateSession(userDTO);

		log.info("validateSession - END");

		return baseDTO;
	}
}
