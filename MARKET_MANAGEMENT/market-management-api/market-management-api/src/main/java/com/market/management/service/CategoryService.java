package com.market.management.service;

import com.market.management.common.BaseDTO;
import com.market.management.dto.CategoryDTO;

public interface CategoryService {

	/**
	 * @param categoryDTO
	 * @return
	 */
	BaseDTO saveAndUpdate(CategoryDTO categoryDTO);
	

}
