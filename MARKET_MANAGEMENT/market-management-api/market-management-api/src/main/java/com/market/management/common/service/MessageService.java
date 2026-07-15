package com.market.management.common.service;

public interface MessageService {

	/**
	 * @param key
	 * @return
	 */
	String getMessage(String key);

	/**
	 * @param key
	 * @param params
	 * @return
	 */
	String getMessage(String key, Object[] params);
	
	
}
