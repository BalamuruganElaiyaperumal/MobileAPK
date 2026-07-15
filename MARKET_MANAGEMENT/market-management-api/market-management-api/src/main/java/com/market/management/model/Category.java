package com.market.management.model;

import java.io.Serializable;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "categories")
@Data
public class Category implements Serializable {

	/**
	 * 
	 */
	private static final long serialVersionUID = 7429282954449981952L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "category_code", nullable = false, unique = true, length = 20)
	private String categoryCode;

	@Column(name = "category_name", nullable = false, unique = true, length = 100)
	private String categoryName;

	@Column(name = "active_status")
	private Boolean activeStatus;

	@Column(name = "created_by")
	private Long createdBy;

	@Column(name = "modified_by")
	private Long modifiedBy;

	@Column(name = "created_date")
	private LocalDateTime createdDate;

	@Column(name = "modified_date")
	private LocalDateTime modifiedDate;

	@Column(name = "version")
	private Long version;
}