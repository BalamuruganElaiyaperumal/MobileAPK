package com.market.management.service;

import com.market.management.common.BaseDTO;
import com.market.management.dto.ProductDTO;

public interface ProductService {

    /**
     * @param productDTO
     * @return
     */
    BaseDTO saveAndUpdate(ProductDTO productDTO);

}
