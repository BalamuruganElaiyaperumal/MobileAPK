package com.market.management.service;

import com.market.management.common.BaseDTO;
import com.market.management.dto.UnitDTO;

public interface UnitService {

	/**
	 * @param unitDTO
	 * @return
	 */
	BaseDTO saveAndUpdate(UnitDTO unitDTO);

}