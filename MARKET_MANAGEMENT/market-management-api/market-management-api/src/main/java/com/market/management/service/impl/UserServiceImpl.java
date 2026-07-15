package com.market.management.service.impl;

import java.time.LocalDate;
import java.time.LocalTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.market.management.common.BaseDTO;
import com.market.management.common.ResponseBuilder;
import com.market.management.common.service.MessageService;
import com.market.management.common.service.PasswordService;
import com.market.management.dto.UserDTO;
import com.market.management.exception.MarketManagementException;
import com.market.management.model.User;
import com.market.management.repository.UserRepository;
import com.market.management.security.JwtUtil;
import com.market.management.service.UserService;

import io.micrometer.common.util.StringUtils;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
public class UserServiceImpl implements UserService {

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private MessageService messageService;

	@Autowired
	private JwtUtil jwtUtil;

	@Autowired
	private PasswordService passwordService;

	/**
	 * Save User
	 */
	@Override
	public BaseDTO saveAndUpdate(UserDTO userDTO) {

		log.info("Inside saveAndUpdate() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateSaveAndUpdate(userDTO);

		} catch (MarketManagementException ex) {

			errorMessage = ex.getMessage();
			log.error("MarketManagementException in saveAndUpdate: {}", errorMessage);

		} catch (Exception ex) {

			errorMessage = messageService.getMessage("error.something.went.wrong");
			log.error("Exception in saveAndUpdate()", ex);
		}

		if (StringUtils.isBlank(errorMessage) && baseDTO == null) {
			errorMessage = messageService.getMessage("error.something.went.wrong");
		}

		if (StringUtils.isNotBlank(errorMessage)) {
			baseDTO = ResponseBuilder.error(errorMessage);
		}

		log.info("Inside saveAndUpdate() - END");

		return baseDTO;
	}

	/**
	 * @param userDTO
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateSaveAndUpdate(UserDTO userDTO) throws Exception {

		log.info("Inside validateSaveAndUpdate() - START");

		/**
		 * Required field validation
		 */
		if (StringUtils.isBlank(userDTO.getEmail())) {
			throw new MarketManagementException(messageService.getMessage("error.email.required"));
		}

		if (!userDTO.getEmail().matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$")) {

			throw new MarketManagementException(messageService.getMessage("error.email.invalid"));
		}

		if (StringUtils.isBlank(userDTO.getPassword())) {
			throw new MarketManagementException(messageService.getMessage("error.password.required"));
		}

		if (StringUtils.isBlank(userDTO.getOwnerName())) {
			throw new MarketManagementException(messageService.getMessage("error.owner.name.required"));
		}

		if (StringUtils.isBlank(userDTO.getBusinessName())) {
			throw new MarketManagementException(messageService.getMessage("error.business.name.required"));
		}

		if (StringUtils.isBlank(userDTO.getMobileNo())) {
			throw new MarketManagementException(messageService.getMessage("error.mobile.required"));
		}

		if (StringUtils.isBlank(userDTO.getAddress())) {
			throw new MarketManagementException(messageService.getMessage("error.address.required"));
		}

		if (!userDTO.getMobileNo().matches("^[0-9]{10}$")) {
			throw new MarketManagementException(messageService.getMessage("error.mobile.invalid"));
		}

		if (StringUtils.isBlank(userDTO.getRole())) {
			throw new MarketManagementException(messageService.getMessage("error.role.required"));
		}

		User user = null;

		/**
		 * UPDATE
		 */
		if (userDTO.getId() != null) {

			user = userRepository.findById(userDTO.getId()).orElseThrow(
					() -> new MarketManagementException(messageService.getMessage("error.user.not.found")));

			/**
			 * Email duplicate check
			 */
			User existingUser = userRepository.findByEmail(userDTO.getEmail()).orElse(null);

			if (existingUser != null && !existingUser.getId().equals(userDTO.getId())) {
				throw new MarketManagementException(messageService.getMessage("error.email.exists"));
			}
			user.setVersion(user.getVersion() + 1);
			user.setModifiedBy(1L);
			user.setModifiedDate(LocalDate.now().atTime(LocalTime.now()));

		} else {

			/**
			 * SAVE
			 */
			if (userRepository.findByEmail(userDTO.getEmail()).isPresent()) {
				throw new MarketManagementException(messageService.getMessage("error.email.exists"));
			}

			user = new User();
			user.setCreatedBy(1L);
			user.setCreatedDate(LocalDate.now().atTime(LocalTime.now()));
		}

		user.setEmail(userDTO.getEmail());
		user.setPassword(passwordService.encryptPassword(userDTO.getPassword()));
		user.setUserCode(userDTO.getId() == null ? generateUserCode() : user.getUserCode());
		user.setOwnerName(userDTO.getOwnerName());
		user.setBusinessName(userDTO.getBusinessName());
		user.setMobileNo(userDTO.getMobileNo());
		user.setAddress(userDTO.getAddress());
		user.setRole(userDTO.getRole());
		user.setActiveStatus(userDTO.getActiveStatus() != null ? userDTO.getActiveStatus() : true);

		userRepository.save(user);

		log.info("Inside validateSaveAndUpdate() - END");

		return ResponseBuilder.success(userDTO.getId() == null ? messageService.getMessage("success.user.saved")
				: messageService.getMessage("success.user.updated"));
	}

	/**
	 * @return
	 */
	private String generateUserCode() {

		User lastUser = userRepository.findTopByOrderByIdDesc();

		if (lastUser == null || StringUtils.isBlank(lastUser.getUserCode())) {
			return "USER001";
		}

		String lastCode = lastUser.getUserCode();
		int number = Integer.parseInt(lastCode.replace("USER", ""));

		return String.format("USER%03d", number + 1);
	}

	/**
	 *
	 */
	@Override
	public BaseDTO login(UserDTO userDTO) {

		log.info("Inside login() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateLogin(userDTO);

		} catch (MarketManagementException ex) {

			errorMessage = ex.getMessage();
			log.error("MarketManagementException in login: {}", errorMessage);

		} catch (Exception ex) {

			errorMessage = messageService.getMessage("error.something.went.wrong");
			log.error("Exception in login()", ex);
		}

		if (StringUtils.isBlank(errorMessage) && baseDTO == null) {
			errorMessage = messageService.getMessage("error.something.went.wrong");
		}

		if (StringUtils.isNotBlank(errorMessage)) {
			baseDTO = ResponseBuilder.error(errorMessage);
		}

		log.info("Inside login() - END");

		return baseDTO;
	}

	/**
	 * @param userDTO
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateLogin(UserDTO userDTO) throws Exception {

		log.info("Inside validateLogin() - START");

		if (StringUtils.isBlank(userDTO.getEmail())) {
			throw new MarketManagementException(messageService.getMessage("error.email.required"));
		}

		if (!userDTO.getEmail().matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$")) {
			throw new MarketManagementException(messageService.getMessage("error.email.invalid"));
		}

		if (StringUtils.isBlank(userDTO.getPassword())) {
			throw new MarketManagementException(messageService.getMessage("error.password.required"));
		}

		User user = userRepository.findByEmail(userDTO.getEmail())
				.orElseThrow(() -> new MarketManagementException(messageService.getMessage("error.user.not.found")));

		if (!Boolean.TRUE.equals(user.getActiveStatus())) {
			throw new MarketManagementException("Your account is inactive. Please contact administrator.");
		}
		
		if (!passwordService.verifyPassword(userDTO.getPassword(), user.getPassword())) {

			throw new MarketManagementException(messageService.getMessage("error.invalid.password"));
		}

		log.info("Inside validateLogin() - END");

		String token = jwtUtil.generateToken(user.getEmail());

		UserDTO responseDTO = new UserDTO();
		responseDTO.setUserCode(user.getUserCode());
		responseDTO.setEmail(user.getEmail());
		responseDTO.setOwnerName(user.getOwnerName());
		responseDTO.setRole(user.getRole());
		responseDTO.setToken(token);

		return ResponseBuilder.success(messageService.getMessage("success.login"), responseDTO);
	}

	/**
	 * Check User
	 *
	 * @param userDTO
	 * @return
	 */
	@Override
	public BaseDTO checkUser(UserDTO userDTO) {

		log.info("Inside checkUser() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateCheckUser(userDTO);

		} catch (MarketManagementException ex) {

			errorMessage = ex.getMessage();

			log.error("MarketManagementException in checkUser : {}", errorMessage);

		} catch (Exception ex) {

			errorMessage = messageService.getMessage("error.something.went.wrong");

			log.error("Exception in checkUser()", ex);
		}

		if (StringUtils.isBlank(errorMessage) && baseDTO == null) {

			errorMessage = messageService.getMessage("error.something.went.wrong");
		}

		if (StringUtils.isNotBlank(errorMessage)) {

			baseDTO = ResponseBuilder.error(errorMessage);
		}

		log.info("Inside checkUser() - END");

		return baseDTO;
	}

	/**
	 * Validate Check User
	 *
	 * @param userDTO
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateCheckUser(UserDTO userDTO) throws Exception {

		log.info("Inside validateCheckUser() - START");

		/*
		 * Request validation
		 */
		if (userDTO == null) {

			throw new MarketManagementException(messageService.getMessage("error.invalid.request"));
		}

		/*
		 * User Code validation
		 */
		if (StringUtils.isBlank(userDTO.getUserCode())) {

			throw new MarketManagementException(messageService.getMessage("error.user.required"));
		}

		/*
		 * Find user from DB
		 */
		User user = userRepository.findByUserCode(userDTO.getUserCode())
				.orElseThrow(() -> new MarketManagementException(messageService.getMessage("error.user.not.found")));

		/*
		 * Check Active Status
		 */
		if (user.getActiveStatus() == null || !user.getActiveStatus()) {

			throw new MarketManagementException(messageService.getMessage("error.user.not.found"));
		}

		/*
		 * Response DTO
		 */
		UserDTO responseDTO = new UserDTO();

		responseDTO.setUserCode(user.getUserCode());

		responseDTO.setEmail(user.getEmail());

		responseDTO.setOwnerName(user.getOwnerName());

		responseDTO.setBusinessName(user.getBusinessName());

		responseDTO.setMobileNo(user.getMobileNo());

		responseDTO.setAddress(user.getAddress());

		responseDTO.setRole(user.getRole());

		responseDTO.setActiveStatus(user.getActiveStatus());

		log.info("Inside validateCheckUser() - END");

		return ResponseBuilder.success("User Exists", responseDTO);
	}

	/**
	 * Update Profile
	 */
	@Override
	public BaseDTO updateProfile(UserDTO userDTO) {

		log.info("Inside updateProfile() - START");

		BaseDTO baseDTO = null;

		String errorMessage = null;

		try {

			baseDTO = validateUpdateProfile(userDTO);

		} catch (MarketManagementException ex) {

			errorMessage = ex.getMessage();

			log.error("MarketManagementException in updateProfile: {}", errorMessage);

		} catch (Exception ex) {

			errorMessage = messageService.getMessage("error.something.went.wrong");

			log.error("Exception in updateProfile()", ex);
		}

		if (StringUtils.isBlank(errorMessage) && baseDTO == null) {

			errorMessage = messageService.getMessage("error.something.went.wrong");
		}

		if (StringUtils.isNotBlank(errorMessage)) {

			baseDTO = ResponseBuilder.error(errorMessage);
		}

		log.info("Inside updateProfile() - END");

		return baseDTO;
	}

	/**
	 * Validate and Update Profile
	 *
	 * @param userDTO
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateUpdateProfile(UserDTO userDTO) throws Exception {

		log.info("Inside validateUpdateProfile() - START");

		/*
		 * Request Validation
		 */

		if (userDTO == null) {

			throw new MarketManagementException(messageService.getMessage("error.invalid.request"));
		}

		/*
		 * User Code Validation
		 */

		if (StringUtils.isBlank(userDTO.getUserCode())) {

			throw new MarketManagementException(messageService.getMessage("error.user.required"));
		}

		/*
		 * Owner Name Validation
		 */

		if (StringUtils.isBlank(userDTO.getOwnerName())) {

			throw new MarketManagementException(messageService.getMessage("error.owner.name.required"));
		}

		/*
		 * Business Name Validation
		 */

		if (StringUtils.isBlank(userDTO.getBusinessName())) {

			throw new MarketManagementException(messageService.getMessage("error.business.name.required"));
		}

		/*
		 * Mobile Validation
		 */

		if (StringUtils.isBlank(userDTO.getMobileNo())) {

			throw new MarketManagementException(messageService.getMessage("error.mobile.required"));
		}

		if (!userDTO.getMobileNo().matches("^[0-9]{10}$")) {

			throw new MarketManagementException(messageService.getMessage("error.mobile.invalid"));
		}

		/*
		 * Address Validation
		 */

		if (StringUtils.isBlank(userDTO.getAddress())) {

			throw new MarketManagementException(messageService.getMessage("error.address.required"));
		}

		/*
		 * Find User
		 */

		User user = userRepository.findByUserCode(userDTO.getUserCode())
				.orElseThrow(() -> new MarketManagementException(messageService.getMessage("error.user.not.found")));

		/*
		 * Update Editable Fields Only
		 */

		user.setOwnerName(userDTO.getOwnerName());

		user.setBusinessName(userDTO.getBusinessName());

		user.setMobileNo(userDTO.getMobileNo());

		user.setAddress(userDTO.getAddress());

		/*
		 * Audit Fields
		 */

		user.setModifiedDate(LocalDate.now().atTime(LocalTime.now()));

		user.setModifiedBy(user.getId());

		/*
		 * Save
		 */

		userRepository.save(user);

		log.info("Inside validateUpdateProfile() - END");

		return ResponseBuilder.success("Profile Updated Successfully");
	}

	/**
	 *
	 */
	@Override
	public BaseDTO validateSession(UserDTO userDTO) {

		log.info("Inside validateSession() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateValidateSession(userDTO);

		} catch (MarketManagementException ex) {

			errorMessage = ex.getMessage();

			log.error("MarketManagementException : {}", errorMessage);

		} catch (Exception ex) {

			errorMessage = messageService.getMessage("error.something.went.wrong");

			log.error("Exception in validateSession()", ex);

		}

		if (StringUtils.isBlank(errorMessage) && baseDTO == null) {

			errorMessage = messageService.getMessage("error.something.went.wrong");

		}

		if (StringUtils.isNotBlank(errorMessage)) {

			baseDTO = ResponseBuilder.error(errorMessage);

		}

		log.info("Inside validateSession() - END");

		return baseDTO;
	}

	/**
	 * @param userDTO
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateValidateSession(UserDTO userDTO) throws Exception {

		log.info("Inside validateValidateSession() - START");

		if (StringUtils.isBlank(userDTO.getUserCode())) {

			throw new MarketManagementException(messageService.getMessage("error.user.code.required"));

		}

		User user = userRepository.findByUserCode(userDTO.getUserCode())
				.orElseThrow(() -> new MarketManagementException(messageService.getMessage("error.user.not.found")));

		if (!Boolean.TRUE.equals(user.getActiveStatus())) {

			throw new MarketManagementException("Your account has been deactivated. Please contact administrator.");

		}

		log.info("Inside validateValidateSession() - END");

		return ResponseBuilder.success("Session Valid");

	}
}