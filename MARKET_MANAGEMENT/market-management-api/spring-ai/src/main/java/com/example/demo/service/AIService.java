package com.example.demo.service;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class AIService {

    private final ChatClient chatClient;

    public AIService(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    public String generateSQL(String question) {

        if (question == null || question.isBlank()) {
            throw new IllegalArgumentException("Question must not be empty.");
        }

        String prompt = """
                You are an expert MySQL SQL Generator.

                Database Name:
                warehouse_management

                Tables:

                products
                - id
                - product_code
                - product_name
                - category_id
                - unit_id
                - active_status

                categories
                - id
                - category_code
                - category_name
                - active_status

                units
                - id
                - unit_code
                - unit_name
                - active_status

                product_units
                - id
                - product_id
                - unit_id

                orders
                - id
                - order_no
                - user_id
                - order_date
                - status
                - total_price

                users
                - id
                - user_code
                - owner_name
                - business_name
                - email
                - mobile_no
                - role
                - active_status

                Rules:
                1. Return ONLY one valid MySQL SELECT statement.
                2. Do NOT return explanations, notes, or comments.
                3. Do NOT return markdown or code blocks.
                4. Do NOT use ```sql or ``` in your response.
                5. Use only the tables and columns listed above.
                6. Use JOIN only when the question explicitly needs data from multiple tables.
                7. For COUNT queries, query the table directly WITHOUT any JOIN.
                8. If active_status exists in the queried table, always filter WHERE active_status = 1.
                9. End the SQL with a semicolon ';'.
                10. Always use SELECT DISTINCT when fetching list data to avoid duplicate rows.
                11. Do NOT JOIN product_units unless user specifically asks about units of a product.
                12. Never use JOIN in COUNT queries unless explicitly asked to count across tables.
                13. Never produce duplicate rows under any circumstance.
                14. Your response must start with SELECT and contain nothing else.

                Question:
                """ + question;

        String sql = chatClient.prompt()
                .user(prompt)
                .call()
                .content();

        if (sql == null || sql.isBlank()) {
            throw new RuntimeException("AI returned an empty SQL response.");
        }

        // Clean markdown if model still adds it
        sql = sql.replace("```sql", "")
                 .replace("```", "")
                 .trim();

        // Extract SELECT if model adds prefix text
        if (sql.toUpperCase().contains("SELECT")) {
            int selectIndex = sql.toUpperCase().indexOf("SELECT");
            sql = sql.substring(selectIndex).trim();
        }

        // Remove anything after the first semicolon (extra explanation)
        if (sql.contains(";")) {
            sql = sql.substring(0, sql.indexOf(";") + 1).trim();
        }

        // Security: only allow SELECT
        if (!sql.toUpperCase().startsWith("SELECT")) {
            throw new SecurityException("Only SELECT statements permitted. Got: " + sql);
        }

        System.out.println("Final SQL: " + sql);

        return sql;
    }
}