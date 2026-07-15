package com.market.management.service;

import com.market.management.common.BaseDTO;
import com.market.management.dto.MenuRequestDTO;

public interface MenuService {

    /**
     * @param menuRequestDTO
     * @return
     */
    BaseDTO getMenusByRole(MenuRequestDTO menuRequestDTO);
}