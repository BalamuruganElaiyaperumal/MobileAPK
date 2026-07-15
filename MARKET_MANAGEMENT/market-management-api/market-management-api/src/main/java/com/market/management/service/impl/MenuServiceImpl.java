package com.market.management.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.market.management.common.BaseDTO;
import com.market.management.common.ResponseBuilder;
import com.market.management.common.service.MessageService;
import com.market.management.dto.MenuDTO;
import com.market.management.dto.MenuRequestDTO;
import com.market.management.exception.MarketManagementException;
import com.market.management.model.MenuMaster;
import com.market.management.repository.MenuMasterRepository;
import com.market.management.service.MenuService;

import io.micrometer.common.util.StringUtils;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
public class MenuServiceImpl implements MenuService {

	@Autowired
	private MenuMasterRepository menuMasterRepository;

	@Autowired
	private MessageService messageService;

	/**
	 * @param menuRequestDTO
	 * @return
	 */
	@Override
	public BaseDTO getMenusByRole(MenuRequestDTO menuRequestDTO) {

		log.info("Inside Menu getMenusByRole() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateGetMenusByRole(menuRequestDTO);

		} catch (MarketManagementException ex) {

			errorMessage = ex.getMessage();

			log.error("MarketManagementException in getMenusByRole: {}", errorMessage);

		} catch (Exception ex) {

			errorMessage = messageService.getMessage("error.something.went.wrong");

			log.error("Exception in getMenusByRole()", ex);
		}

		if (StringUtils.isBlank(errorMessage) && baseDTO == null) {

			errorMessage = messageService.getMessage("error.something.went.wrong");
		}

		if (StringUtils.isNotBlank(errorMessage)) {

			baseDTO = ResponseBuilder.error(errorMessage);
		}

		log.info("Inside Menu getMenusByRole() - END");

		return baseDTO;
	}

	/**
	 * @param menuRequestDTO
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateGetMenusByRole(MenuRequestDTO menuRequestDTO) throws Exception {

		log.info("Inside Menu validateGetMenusByRole() - START");

		if (menuRequestDTO == null || StringUtils.isBlank(menuRequestDTO.getRole())) {

			throw new MarketManagementException("Role is required");
		}

		String role = menuRequestDTO.getRole().trim().toUpperCase();

		List<MenuMaster> menuList = menuMasterRepository.findMenusByRole(role);

		List<MenuDTO> menuDTOList = menuList.stream()
				.map(menu -> MenuDTO.builder().id(menu.getId()).menuCode(menu.getMenuCode())
						.menuName(menu.getMenuName()).menuPath(menu.getMenuPath()).displayOrder(menu.getDisplayOrder())
						.build())
				.collect(Collectors.toList());

		log.info("Inside Menu validateGetMenusByRole() - END");

		return ResponseBuilder.success(menuDTOList);
	}
}