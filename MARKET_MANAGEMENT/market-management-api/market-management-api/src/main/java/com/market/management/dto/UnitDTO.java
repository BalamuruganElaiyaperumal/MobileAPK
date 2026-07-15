package com.market.management.dto;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class UnitDTO implements Serializable{

	/**
	 * 
	 */
	private static final long serialVersionUID = -3366249698319790803L;

	private Long id;

	private String unitCode;

	private String unitName;

	private Boolean activeStatus;

	private Long createdBy;

	private Long modifiedBy;

	private LocalDateTime createdDate;

	private LocalDateTime modifiedDate;

	private Long version;
}