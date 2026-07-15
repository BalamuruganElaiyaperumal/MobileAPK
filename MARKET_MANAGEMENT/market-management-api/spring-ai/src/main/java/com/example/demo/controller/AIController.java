package com.example.demo.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;

import com.example.demo.service.AIService;
import com.example.demo.service.DatabaseService;

@RestController
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class AIController {

    private final AIService aiService;
    private final DatabaseService databaseService;

    public AIController(AIService aiService, DatabaseService databaseService) {
        this.aiService = aiService;
        this.databaseService = databaseService;
    }

    @GetMapping("/ask")
    public ResponseEntity<?> ask(@RequestParam("prompt") String prompt) {

        if (prompt == null || prompt.isBlank()) {
            return ResponseEntity.badRequest().body("Prompt must not be empty.");
        }

        try {
            long startTime = System.currentTimeMillis();

            String sql = aiService.generateSQL(prompt);
            System.out.println("Generated SQL: " + sql);

            Object result = databaseService.executeSQL(sql);

            long timeTaken = System.currentTimeMillis() - startTime;
            System.out.println("Total time taken: " + timeTaken + "ms");

            return ResponseEntity.ok(result);

        } catch (SecurityException e) {
            return ResponseEntity.badRequest()
                    .body("Invalid query: " + e.getMessage());

        } catch (Exception e) {
            System.err.println("Error: " + e.getMessage());
            return ResponseEntity.internalServerError()
                    .body("Failed to process request: " + e.getMessage());
        }
    }
}