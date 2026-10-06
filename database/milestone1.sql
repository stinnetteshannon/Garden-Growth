CREATE DATABASE IF NOT EXISTS garden_growth

USE garden_growth;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,

    email_verified BOOLEAN DEFAULT FALSE,

    verification_token VARCHAR(255) NULL,
    verification_expires_at DATETIME NULL,

    twofa_token VARCHAR(255) NULL,
    twofa_expires_at DATETIME NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS email_otp (
    email VARCHAR(255) PRIMARY KEY,
    otp VARCHAR(10) NOT NULL,
    expires_at DATETIME NOT NULL
);
