package co.oasys.common.dto;

import java.io.Serializable;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
@Schema(description = "Base response structure for all API responses")
public class BaseDTO implements Serializable {

	/**
	 *
	 */
	private static final long serialVersionUID = 1622138902443355380L;

	@Schema(description = "Status code (0 for success, 1 for error)", example = "0")
	private Integer statusCode;

	@Schema(description = "Message if any information to be passed", example = "Record Created", nullable = true)
	private String message;

	@Schema(description = "Error message if any error occurs", example = "Invalid request", nullable = true)
	private String errorDescription;

	@Schema(description = "Response content", nullable = true)
	private Object responseContent;

}
