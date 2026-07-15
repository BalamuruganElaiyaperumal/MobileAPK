package com.market.management.common.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.market.management.common.BaseDTO;
import com.market.management.common.dto.CustomDataDTO;
import com.market.management.common.service.CustomDataService;


/**
 * 
 *
 */
@RestController
@RequestMapping("/customdata")
@CrossOrigin
public class CustomDataController {

	@Autowired
	private CustomDataService customReportService;

	/**
	 * @param customDataDTO
	 * @return
	 */
	@PostMapping(value = "/getdata")
	public BaseDTO getData(@RequestBody CustomDataDTO customDataDTO) {
		
		BaseDTO baseDTO = null;

		baseDTO = customReportService.getData(customDataDTO);

		return baseDTO;

	}

}