package com.market.management.common.service.impl;

import java.util.Locale;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.stereotype.Service;

import com.market.management.common.service.MessageService;

import lombok.extern.log4j.Log4j2;

/**
 * 
 */
@Service
@Log4j2
public class MessageServiceImpl implements MessageService {

	@Autowired
	private MessageSource messageSource;

	/**
	 *
	 */
	@Override
	public String getMessage(String key) {
		return messageSource.getMessage(key, null, Locale.getDefault());
	}

	/**
	 *
	 */
	@Override
	public String getMessage(String key, Object[] params) {
		return messageSource.getMessage(key, params, Locale.getDefault());
	}

}
