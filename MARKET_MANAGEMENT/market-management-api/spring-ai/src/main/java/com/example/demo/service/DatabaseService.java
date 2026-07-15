package com.example.demo.service;

import java.util.List;
import java.util.Map;

import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class DatabaseService {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Map<String, Object>> executeSQL(String sql) {

        if (sql == null || sql.isBlank()) {
            throw new IllegalArgumentException("SQL must not be empty.");
        }

        try {
            return jdbcTemplate.queryForList(sql);
        } catch (DataAccessException e) {
            throw new RuntimeException("Database query failed: " + e.getMessage(), e);
        }
    }
}