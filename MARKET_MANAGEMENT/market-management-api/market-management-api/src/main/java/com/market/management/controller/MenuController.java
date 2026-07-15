package com.market.management.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.market.management.common.BaseDTO;
import com.market.management.dto.MenuRequestDTO;
import com.market.management.service.MenuService;

import lombok.extern.log4j.Log4j2;

@Log4j2
@RestController
@RequestMapping("/menus")
public class MenuController {

	@Autowired
	private MenuService menuService;

	@PostMapping("/getbyrole")
	public BaseDTO getMenusByRole(@RequestBody MenuRequestDTO menuRequestDTO) {

		log.info("Menu getMenusByRole - START");

		BaseDTO baseDTO = menuService.getMenusByRole(menuRequestDTO);

		log.info("Menu getMenusByRole - END");

		return baseDTO;
	}
}