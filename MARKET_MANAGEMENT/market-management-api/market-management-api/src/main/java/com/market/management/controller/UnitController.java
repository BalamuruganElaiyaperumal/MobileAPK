package com.market.management.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.market.management.common.BaseDTO;
import com.market.management.dto.UnitDTO;
import com.market.management.service.UnitService;

import lombok.extern.log4j.Log4j2;

@Log4j2
@RestController
@RequestMapping("/units")
public class UnitController {

	@Autowired
	private UnitService unitService;

	@PostMapping("/save")
	public BaseDTO saveAndUpdate(@RequestBody UnitDTO unitDTO) {

		log.info("Unit saveAndUpdate - START");

		BaseDTO baseDTO = unitService.saveAndUpdate(unitDTO);

		log.info("Unit saveAndUpdate - END");

		return baseDTO;
	}
}