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
public class CategoryDTO implements Serializable {

	/**
	 * 
	 */
	private static final long serialVersionUID = -8534677590162102921L;

	private Long id;

	private String categoryCode;

	private String categoryName;

	private Boolean activeStatus;

	private Long createdBy;

	private Long modifiedBy;

	private LocalDateTime createdDate;

	private LocalDateTime modifiedDate;

	private Long version;

}