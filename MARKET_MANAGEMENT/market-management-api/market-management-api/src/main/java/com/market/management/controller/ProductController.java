package com.market.management.controller;

import com.market.management.common.BaseDTO;
import com.market.management.dto.ProductDTO;
import com.market.management.service.ProductService;

import lombok.extern.log4j.Log4j2;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Log4j2
@RestController
@RequestMapping("/products")
public class ProductController {
    
    @Autowired
    private ProductService productService;

    /**
     * @param productDTO
     * @return
     */
    @PostMapping("/save")
    public BaseDTO saveAndUpdate(@RequestBody ProductDTO productDTO) {

        log.info("Product saveAndUpdate - START");

        BaseDTO baseDTO = productService.saveAndUpdate(productDTO);

        log.info("Product saveAndUpdate - END");

        return baseDTO;

    }

}
