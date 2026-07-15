package com.market.management.service.impl;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.market.management.common.BaseDTO;
import com.market.management.common.ResponseBuilder;
import com.market.management.common.service.MessageService;
import com.market.management.dto.ProductDTO;
import com.market.management.exception.MarketManagementException;
import com.market.management.model.Category;
import com.market.management.model.Product;
import com.market.management.model.Unit;
import com.market.management.repository.CategoryRepository;
import com.market.management.repository.ProductRepository;
import com.market.management.repository.UnitRepository;
import com.market.management.service.ProductService;

import io.micrometer.common.util.StringUtils;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
public class ProductServiceImpl implements ProductService {

	@Autowired
	private ProductRepository productRepository;

	@Autowired
	private CategoryRepository categoryRepository;

	@Autowired
	private MessageService messageService;

	@Autowired
	private UnitRepository unitRepository;

	/**
	 *
	 */
	@Override
	public BaseDTO saveAndUpdate(ProductDTO productDTO) {

		log.info("Inside Product saveAndUpdate() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateSaveAndUpdate(productDTO);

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

		log.info("Inside Product saveAndUpdate() - END");

		return baseDTO;
	}

	/**
	 * @param productDTO
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateSaveAndUpdate(ProductDTO productDTO) throws Exception {

		log.info("Inside Product validateSaveAndUpdate() - START");

		if (StringUtils.isBlank(productDTO.getProductCode())) {
			throw new MarketManagementException(messageService.getMessage("error.product.code.required"));
		}

		if (StringUtils.isBlank(productDTO.getProductName())) {
			throw new MarketManagementException(messageService.getMessage("error.product.name.required"));
		}

		if (StringUtils.isBlank(productDTO.getCategoryCode())) {
			throw new MarketManagementException(messageService.getMessage("error.category.code.required"));
		}

		if (StringUtils.isBlank(productDTO.getUnitCode())) {
			throw new MarketManagementException(messageService.getMessage("error.unit.code.required"));
		}
		
		Category category = categoryRepository.findByCategoryCode(productDTO.getCategoryCode()).orElseThrow(
				() -> new MarketManagementException(messageService.getMessage("error.invalid.category.code")));

		Unit unit = unitRepository.findByUnitCode(productDTO.getUnitCode())
				.orElseThrow(() -> new MarketManagementException(messageService.getMessage("error.invalid.unit.code")));

		Product product = null;

		if (productDTO.getId() != null) {

			product = productRepository.findById(productDTO.getId()).orElseThrow(
					() -> new MarketManagementException(messageService.getMessage("error.record.not.found")));

			Optional<Product> existingProductCode = productRepository.findByProductCode(productDTO.getProductCode());

			if (existingProductCode.isPresent() && !existingProductCode.get().getId().equals(productDTO.getId())) {

				throw new MarketManagementException(messageService.getMessage("error.record.already.exists"));
			}

			Optional<Product> existingProduct = productRepository.findByProductName(productDTO.getProductName());

			if (existingProduct.isPresent() && !existingProduct.get().getId().equals(productDTO.getId())) {

				throw new MarketManagementException(messageService.getMessage("error.record.already.exists"));
			}

			product.setModifiedDate(LocalDateTime.now());
			product.setModifiedBy(productDTO.getModifiedBy());
			product.setVersion(product.getVersion() + 1);

		} else {

			if (productRepository.findByProductCode(productDTO.getProductCode()).isPresent()) {
				throw new MarketManagementException(messageService.getMessage("error.record.already.exists"));
			}

			if (productRepository.findByProductName(productDTO.getProductName()).isPresent()) {
				throw new MarketManagementException(messageService.getMessage("error.record.already.exists"));
			}

			product = new Product();
			product.setCreatedDate(LocalDateTime.now());
			product.setCreatedBy(productDTO.getCreatedBy());
			product.setVersion(1L);
		}
		product.setProductCode(productDTO.getProductCode());
		product.setProductName(productDTO.getProductName());
		product.setCategoryId(category.getId());
		product.setUnitId(unit.getId());
		product.setActiveStatus(productDTO.getActiveStatus() != null ? productDTO.getActiveStatus() : true);

		productRepository.save(product);

		log.info("Inside Product validateSaveAndUpdate() - END");

		return ResponseBuilder.success(productDTO.getId() == null ? messageService.getMessage("success.record.saved")
				: messageService.getMessage("success.record.updated"));
	}
}