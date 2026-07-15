/**
 *
 */
package co.oasys.common.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 *
 */
@Schema(description = "Response builder for all API responses")
public class ResponseBuilder {

	/**
	 * @param responseContent
	 * @return
	 */
	public static BaseDTO success(Object responseContent) {
		return BaseDTO.builder().statusCode(0).responseContent(responseContent).build();
	}

	/**
	 * @param message
	 * @param responseContent
	 * @return
	 */
	public static BaseDTO success(String message, Object responseContent) {
		return BaseDTO.builder().statusCode(0).message(message).responseContent(responseContent).build();
	}

	/**
	 * @param message
	 * @return
	 */
	public static BaseDTO success(String message) {
		return BaseDTO.builder().statusCode(0).message(message).build();
	}

	/**
	 * @param errorMessage
	 * @return
	 */
	public static BaseDTO error(String errorMessage) {
		return BaseDTO.builder().statusCode(1).errorDescription(errorMessage).build();
	}

	/**
	 * @param errorMessage
	 * @param responseContent
	 * @return
	 */
	public static BaseDTO error(String errorMessage, Object responseContent) {
		return BaseDTO.builder().statusCode(1).errorDescription(errorMessage).responseContent(responseContent).build();
	}
}
