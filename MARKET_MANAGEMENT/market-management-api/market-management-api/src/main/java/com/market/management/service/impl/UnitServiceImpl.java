package com.market.management.service.impl;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.market.management.common.BaseDTO;
import com.market.management.common.ResponseBuilder;
import com.market.management.common.service.MessageService;
import com.market.management.dto.UnitDTO;
import com.market.management.exception.MarketManagementException;
import com.market.management.model.Unit;
import com.market.management.repository.UnitRepository;
import com.market.management.service.UnitService;

import io.micrometer.common.util.StringUtils;
import lombok.extern.log4j.Log4j2;

@Log4j2
@Service
public class UnitServiceImpl implements UnitService {

	@Autowired
	private UnitRepository unitRepository;

	@Autowired
	private MessageService messageService;

	@Override
	public BaseDTO saveAndUpdate(UnitDTO unitDTO) {

		log.info("Inside Unit saveAndUpdate() - START");

		BaseDTO baseDTO = null;
		String errorMessage = null;

		try {

			baseDTO = validateSaveAndUpdate(unitDTO);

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

		log.info("Inside Unit saveAndUpdate() - END");

		return baseDTO;
	}

	/**
	 * @param unitDTO
	 * @return
	 * @throws Exception
	 */
	private BaseDTO validateSaveAndUpdate(UnitDTO unitDTO) throws Exception {

		log.info("Inside Unit validateSaveAndUpdate() - START");

		if (StringUtils.isBlank(unitDTO.getUnitCode())) {
			throw new MarketManagementException(messageService.getMessage("error.unit.code.required"));
		}

		if (StringUtils.isBlank(unitDTO.getUnitName())) {
			throw new MarketManagementException(messageService.getMessage("error.unit.name.required"));
		}

		Unit unit = null;

		if (unitDTO.getId() != null) {

			unit = unitRepository.findById(unitDTO.getId()).orElseThrow(
					() -> new MarketManagementException(messageService.getMessage("error.record.not.found")));

			Optional<Unit> existingUnit = unitRepository.findByUnitName(unitDTO.getUnitName());

			if (existingUnit.isPresent() && !existingUnit.get().getId().equals(unitDTO.getId())) {

				throw new MarketManagementException(messageService.getMessage("error.record.already.exists"));
			}

			unit.setModifiedDate(LocalDateTime.now());
			unit.setModifiedBy(unitDTO.getModifiedBy());
			unit.setVersion(unit.getVersion() + 1);

		} else {

			if (unitRepository.findByUnitCode(unitDTO.getUnitCode()).isPresent()) {
				throw new MarketManagementException(messageService.getMessage("error.record.already.exists"));
			}

			if (unitRepository.findByUnitName(unitDTO.getUnitName()).isPresent()) {
				throw new MarketManagementException(messageService.getMessage("error.record.already.exists"));
			}

			unit = new Unit();
			unit.setCreatedDate(LocalDateTime.now());
			unit.setCreatedBy(unitDTO.getCreatedBy());
			unit.setVersion(1L);
		}

		unit.setUnitCode(unitDTO.getUnitCode());
		unit.setUnitName(unitDTO.getUnitName());
		unit.setActiveStatus(unitDTO.getActiveStatus() != null ? unitDTO.getActiveStatus() : true);

		unitRepository.save(unit);

		log.info("Inside Unit validateSaveAndUpdate() - END");

		return ResponseBuilder.success(unitDTO.getId() == null ? messageService.getMessage("success.record.saved")
				: messageService.getMessage("success.record.updated"));
	}
}