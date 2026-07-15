package com.market.management.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductDTO implements Serializable {

	private static final long serialVersionUID = 8933299572472148348L;

	private Long id;

	private String productCode;

	private String productName;

	private Long categoryId;

	private Long unitId;

	private Boolean activeStatus;

	private Long createdBy;

	private Long modifiedBy;

	private LocalDateTime createdDate;

	private LocalDateTime modifiedDate;

	private Long version;
	
	private String categoryCode;
	
	private String unitCode;

}