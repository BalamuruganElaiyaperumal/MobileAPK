package com.market.management.common.service.impl;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import com.market.management.common.BaseDTO;
import com.market.management.common.ResponseBuilder;
import com.market.management.common.dto.CustomDataDTO;
import com.market.management.common.service.CustomDataService;
import com.market.management.exception.MarketManagementException;
import com.market.management.model.ApplicationQuery;
import com.market.management.repository.ApplicationQueryRepository;

import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
public class CustomDataServiceImpl implements CustomDataService {

	@Autowired
	private JdbcTemplate jdbcTemplate;

	@Autowired
	private ApplicationQueryRepository applicationQueryRepository;

	/**
	 *
	 */
	@Override
	public BaseDTO getData(CustomDataDTO customDataDTO) {

		log.info("Inside getData() - START");

		try {

			if (customDataDTO == null || customDataDTO.getDataCode() == null) {
				throw new MarketManagementException("Data code is required");
			}

			ApplicationQuery applicationQuery = applicationQueryRepository
					.findByQueryNameAndActiveStatus(customDataDTO.getDataCode(), true)
					.orElseThrow(() -> new MarketManagementException(
							"Query not found for data code : " + customDataDTO.getDataCode()));

			String query = applicationQuery.getQueryContent();

			log.info("Executing Query : {}", customDataDTO.getDataCode());

			List<Map<String, Object>> responseList;

			/**
			 * Query With Parameters
			 */
			if (customDataDTO.getParams() != null && customDataDTO.getParams().length > 0) {

				responseList = jdbcTemplate.queryForList(query, customDataDTO.getParams());

			} else {

				responseList = jdbcTemplate.queryForList(query);
			}

			log.info("Inside getData() - END");

			return ResponseBuilder.success("Data fetched successfully", responseList);

		} catch (MarketManagementException ex) {

			log.error("MarketManagementException : {}", ex.getMessage());

			return ResponseBuilder.error(ex.getMessage());

		} catch (Exception ex) {

			log.error("Exception in getData()", ex);

			return ResponseBuilder.error("Something went wrong");
		}
	}
}
