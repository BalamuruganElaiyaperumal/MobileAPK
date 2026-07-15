package com.market.management.common;

import java.io.Serializable;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonPropertyOrder({ "statusCode", "message", "errorDescription", "responseContent" })
public class BaseDTO implements Serializable {

	/**
	 * 
	 */
	private static final long serialVersionUID = -3462978224180252365L;
	private Integer statusCode;
	private String message;
	private String errorDescription;
	private Object responseContent;

}