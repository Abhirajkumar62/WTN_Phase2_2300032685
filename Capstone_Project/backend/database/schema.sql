-- Digital Library Management Platform - MySQL schema (reference DDL)
-- Hibernate (ddl-auto: update) creates/updates these tables automatically when
-- the services start, and AuthService seeds demo data. This file documents the
-- exact schema and can also be run manually in MySQL Workbench.

CREATE DATABASE IF NOT EXISTS library_db;
USE library_db;

CREATE TABLE IF NOT EXISTS users (
    id            BIGINT       NOT NULL AUTO_INCREMENT,
    name          VARCHAR(120) NOT NULL,
    email         VARCHAR(160) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL,               -- ADMIN | STUDENT | FACULTY
    phone         VARCHAR(30),
    department    VARCHAR(120),
    member_id     VARCHAR(60),
    is_active     BIT(1)       NOT NULL DEFAULT 1,
    created_at    DATETIME(6)  NOT NULL,
    updated_at    DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS categories (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    name        VARCHAR(120) NOT NULL,
    description VARCHAR(500),
    created_at  DATETIME(6)  NOT NULL,
    updated_at  DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_categories_name (name)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS books (
    id               BIGINT       NOT NULL AUTO_INCREMENT,
    title            VARCHAR(255) NOT NULL,
    author           VARCHAR(255) NOT NULL,
    isbn             VARCHAR(30)  NOT NULL,
    category_id      BIGINT,
    publisher        VARCHAR(160),
    published_year   INT,
    total_copies     INT          NOT NULL,
    available_copies INT          NOT NULL,
    description      VARCHAR(2000),
    cover_url        VARCHAR(500),
    shelf_location   VARCHAR(60),
    created_at       DATETIME(6)  NOT NULL,
    updated_at       DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_books_isbn (isbn),
    KEY idx_books_category (category_id),
    CONSTRAINT fk_books_category FOREIGN KEY (category_id) REFERENCES categories (id)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS issues (
    id            BIGINT        NOT NULL AUTO_INCREMENT,
    user_id       BIGINT        NOT NULL,
    book_id       BIGINT        NOT NULL,
    issue_date    DATE          NOT NULL,
    due_date      DATE          NOT NULL,
    return_date   DATE,
    status        VARCHAR(20)   NOT NULL,              -- ISSUED | RETURNED (OVERDUE is computed)
    renewed_count INT           NOT NULL DEFAULT 0,
    fine_amount   DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    created_at    DATETIME(6)   NOT NULL,
    updated_at    DATETIME(6)   NOT NULL,
    PRIMARY KEY (id),
    KEY idx_issues_user (user_id),
    KEY idx_issues_book (book_id),
    KEY idx_issues_status_due (status, due_date),
    CONSTRAINT fk_issues_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_issues_book FOREIGN KEY (book_id) REFERENCES books (id)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS reservations (
    id               BIGINT      NOT NULL AUTO_INCREMENT,
    user_id          BIGINT      NOT NULL,
    book_id          BIGINT      NOT NULL,
    reservation_date DATE        NOT NULL,
    pickup_deadline  DATE,
    status           VARCHAR(20) NOT NULL,             -- PENDING | APPROVED | COLLECTED | CANCELLED | EXPIRED | REJECTED
    created_at       DATETIME(6) NOT NULL,
    updated_at       DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    KEY idx_reservations_user (user_id),
    KEY idx_reservations_book (book_id),
    CONSTRAINT fk_reservations_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_reservations_book FOREIGN KEY (book_id) REFERENCES books (id)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS fines (
    id           BIGINT        NOT NULL AUTO_INCREMENT,
    user_id      BIGINT        NOT NULL,
    issue_id     BIGINT        NOT NULL,
    amount       DECIMAL(10,2) NOT NULL,
    days_overdue INT           NOT NULL,
    status       VARCHAR(20)   NOT NULL,               -- UNPAID | PAID | WAIVED
    paid_at      DATETIME(6),
    created_at   DATETIME(6)   NOT NULL,
    updated_at   DATETIME(6)   NOT NULL,
    PRIMARY KEY (id),
    KEY idx_fines_user (user_id),
    KEY idx_fines_issue (issue_id),
    CONSTRAINT fk_fines_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_fines_issue FOREIGN KEY (issue_id) REFERENCES issues (id)
) ENGINE = InnoDB;
