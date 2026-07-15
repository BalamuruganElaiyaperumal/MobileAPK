package com.market.management.service.impl;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.market.management.common.BaseDTO;
import com.market.management.common.ResponseBuilder;
import com.market.management.common.service.MessageService;
import com.market.management.dto.CategoryDTO;
import com.market.management.exception.MarketManagementException;
import com.market.management.model.Category;
import com.market.management.repository.CategoryRepository;
import com.market.management.service.CategoryService;

import io.micrometer.common.util.StringUtils;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
public class CategoryServiceImpl implements CategoryService {

	@Autowired
	private CategoryRepository categoryRepository;

	@Autowired
	private MessageService messageService;

	@Override
	public BaseDTO saveAndUpdate(CategoryDTO categoryDTO) {

		log.info("Inside Category saveAndUpdate() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateSaveAndUpdate(categoryDTO);

		} catch (MarketManagementException ex) {

			errorMessage = ex.getMessage();
			log.error("MarketManagementException in saveAndUpdate: {}", errorMessage);

		} catch (Exception ex) {

			errorMessage = messageService.getMessage("error.something.went.wrong");
			log.error("Exception in saveAndUpdate()", ex);
		}

		if (StringUtils.isBlank(errorMessage) && baseDTO == null) {
			errorMessage = messageService.getMessage("error.something.went.wrong");
		}

		if (StringUtils.isNotBlank(errorMessage)) {
			baseDTO = ResponseBuilder.error(errorMessage);
		}

		log.info("Inside Category saveAndUpdate() - END");

		return baseDTO;
	}

	/**
	 * @param categoryDTO
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateSaveAndUpdate(CategoryDTO categoryDTO) throws Exception {

		log.info("Inside Category validateSaveAndUpdate() - START");

		if (StringUtils.isBlank(categoryDTO.getCategoryCode())) {
			throw new MarketManagementException(messageService.getMessage("error.category.code.required"));
		}

		if (StringUtils.isBlank(categoryDTO.getCategoryName())) {
			throw new MarketManagementException(messageService.getMessage("error.category.name.required"));
		}

		Category category = null;

		if (categoryDTO.getId() != null) {

			category = categoryRepository.findById(categoryDTO.getId()).orElseThrow(
					() -> new MarketManagementException(messageService.getMessage("error.record.not.found")));

			Optional<Category> existingCategory = categoryRepository.findByCategoryName(categoryDTO.getCategoryName());

			if (existingCategory.isPresent() && !existingCategory.get().getId().equals(categoryDTO.getId())) {

				throw new MarketManagementException(messageService.getMessage("error.record.already.exists"));
			}

			category.setModifiedDate(LocalDateTime.now());
			category.setModifiedBy(categoryDTO.getModifiedBy());
			category.setVersion(category.getVersion() + 1);

		} else {

			if (categoryRepository.findByCategoryCode(categoryDTO.getCategoryCode()).isPresent()) {
				throw new MarketManagementException(messageService.getMessage("error.record.already.exists"));
			}

			if (categoryRepository.findByCategoryName(categoryDTO.getCategoryName()).isPresent()) {
				throw new MarketManagementException(messageService.getMessage("error.record.already.exists"));
			}

			category = new Category();
			category.setCreatedDate(LocalDateTime.now());
			category.setCreatedBy(categoryDTO.getCreatedBy());
			category.setVersion(1L);
		}

		category.setCategoryCode(categoryDTO.getCategoryCode());
		category.setCategoryName(categoryDTO.getCategoryName());
		category.setActiveStatus(categoryDTO.getActiveStatus() != null ? categoryDTO.getActiveStatus() : true);

		categoryRepository.save(category);

		log.info("Inside Category validateSaveAndUpdate() - END");

		return ResponseBuilder.success(categoryDTO.getId() == null ? messageService.getMessage("success.record.saved")
				: messageService.getMessage("success.record.updated"));
	}
}