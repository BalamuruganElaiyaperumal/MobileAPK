package com.market.management.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.market.management.common.BaseDTO;
import com.market.management.dto.CategoryDTO;
import com.market.management.service.CategoryService;

import lombok.extern.log4j.Log4j2;

@Log4j2
@RestController
@RequestMapping("/categories")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    /**
     * @param categoryDTO
     * @return
     */
    @PostMapping("/save")
    public BaseDTO saveAndUpdate(@RequestBody CategoryDTO categoryDTO) {

        log.info("Category saveAndUpdate - START");

        BaseDTO baseDTO = categoryService.saveAndUpdate(categoryDTO);

        log.info("Category saveAndUpdate - END");

        return baseDTO;

    }

}