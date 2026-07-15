package com.market.management.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Global CORS configuration so the React UI (Vite dev server) can call the API
 * across origins during development.
 */
//@Configuration
public class WebConfig implements WebMvcConfigurer {

	@Override
	public void addCorsMappings(CorsRegistry registry) {
		registry.addMapping("/**")
				// allowedOriginPatterns (not allowedOrigins) is required when
				// allowCredentials is true and we want a wildcard port match.
				.allowedOriginPatterns(
						"http://localhost:*",
						"http://127.0.0.1:*")
				.allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
				.allowedHeaders("*")
				.allowCredentials(true);
	}
}
