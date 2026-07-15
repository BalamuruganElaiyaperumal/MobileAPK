package com.market.management.common.service;

public interface PasswordService {

	/**
	 * @param password
	 * @return
	 */
	String encryptPassword(String password);

    /**
     * @param rawPassword
     * @param encryptedPassword
     * @return
     */
    boolean verifyPassword(String rawPassword, String encryptedPassword);


}