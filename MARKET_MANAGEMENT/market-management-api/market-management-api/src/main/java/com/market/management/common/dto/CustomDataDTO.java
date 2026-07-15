package com.market.management.common.dto;

import java.io.Serializable;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class CustomDataDTO implements Serializable {

	/**
	 * 
	 */
	private static final long serialVersionUID = 3878040581975768652L;

	private String dataCode;

	private String serviceCode;

	private String entityCode;

	private String dbNameKey;

	private Object[] params;

	private String loginUsername;

	private Map<String, String> placeholderKeyValueMap;

}
