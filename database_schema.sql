-- PostgreSQL Database Schema for API Rate Limiter + Analytics System

-- 1. Create Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    api_key VARCHAR(255) UNIQUE
);

-- 2. Create Rate Limit Rules Table
CREATE TABLE rate_limit_rules (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    endpoint VARCHAR(255) NOT NULL,
    limit_count INTEGER NOT NULL,
    time_window INTEGER NOT NULL -- in seconds
);

-- 3. Create Request Logs Table
CREATE TABLE request_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    endpoint VARCHAR(255) NOT NULL,
    method VARCHAR(50) NOT NULL,
    status INTEGER NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional: Create an index on api_key for faster searches
CREATE INDEX idx_user_api_key ON users(api_key);

-- Optional: Create an index on logs for faster analytics filtering
CREATE INDEX idx_logs_user_timestamp ON request_logs(user_id, timestamp DESC);
