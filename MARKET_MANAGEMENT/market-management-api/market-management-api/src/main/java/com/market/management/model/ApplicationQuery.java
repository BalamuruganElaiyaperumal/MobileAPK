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
@Table(name = "application_queries")
@Data
public class ApplicationQuery implements Serializable {

	/**
	 * 
	 */
	private static final long serialVersionUID = 6011657925917624893L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "query_name")
	private String queryName;

	@Column(name = "query_content")
	private String queryContent;

	@Column(name = "description")
	private String description;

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