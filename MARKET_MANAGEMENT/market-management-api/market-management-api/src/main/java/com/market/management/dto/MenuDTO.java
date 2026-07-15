package com.market.management.dto;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class MenuDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    private String menuCode;

    private String menuName;

    private String menuPath;

    private Integer displayOrder;
}