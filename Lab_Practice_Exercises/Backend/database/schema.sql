-- WTN Lab Backend: database-per-service schemas + sample data
CREATE DATABASE IF NOT EXISTS studentdb;
CREATE DATABASE IF NOT EXISTS coursedb;
CREATE DATABASE IF NOT EXISTS marksdb;

USE studentdb;
CREATE TABLE IF NOT EXISTS department (id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) UNIQUE NOT NULL);
CREATE TABLE IF NOT EXISTS address (id BIGINT AUTO_INCREMENT PRIMARY KEY, city VARCHAR(100), state VARCHAR(100), pincode VARCHAR(10));
CREATE TABLE IF NOT EXISTS course (id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150), code VARCHAR(20) UNIQUE, credits INT);
CREATE TABLE IF NOT EXISTS student (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_name VARCHAR(150) NOT NULL,
  email VARCHAR(200) UNIQUE NOT NULL,
  department VARCHAR(100),
  marks INT CHECK (marks BETWEEN 0 AND 100),
  address_id BIGINT, department_id BIGINT,
  FOREIGN KEY (address_id) REFERENCES address(id),
  FOREIGN KEY (department_id) REFERENCES department(id));
CREATE TABLE IF NOT EXISTS student_course (
  student_id BIGINT, course_id BIGINT,
  PRIMARY KEY (student_id, course_id),
  FOREIGN KEY (student_id) REFERENCES student(id),
  FOREIGN KEY (course_id) REFERENCES course(id));
INSERT IGNORE INTO department(name) VALUES ('CSE'),('ECE');
INSERT IGNORE INTO course(name,code,credits) VALUES
 ('Java Programming','CS201',4),('Spring Boot','CS305',3),('DBMS','CS210',4);
INSERT IGNORE INTO student(student_name,email,department,marks) VALUES
 ('Abhiraj Kumar','abhiraj@example.com','CSE',92),
 ('Priya Sharma','priya@example.com','CSE',88),
 ('Rahul Verma','rahul@example.com','ECE',76),
 ('Sneha Reddy','sneha@example.com','CSE',95);

USE coursedb;
CREATE TABLE IF NOT EXISTS course (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150) NOT NULL,
  code VARCHAR(20) UNIQUE NOT NULL, credits INT, department VARCHAR(100));
INSERT IGNORE INTO course(name,code,credits,department) VALUES
 ('Java Programming','CS201',4,'CSE'),('Spring Boot','CS305',3,'CSE'),
 ('DBMS','CS210',4,'CSE'),('Data Structures','CS202',4,'CSE'),
 ('Digital Electronics','EC201',3,'ECE');

USE marksdb;
CREATE TABLE IF NOT EXISTS marks_record (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, student_id BIGINT NOT NULL,
  subject VARCHAR(100) NOT NULL, marks INT CHECK (marks BETWEEN 0 AND 100));
CREATE TABLE IF NOT EXISTS student_event_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, payload VARCHAR(1000), received_at DATETIME);
INSERT INTO marks_record(student_id,subject,marks) VALUES
 (1,'Java',92),(1,'Spring Boot',90),(2,'Java',88),(3,'DBMS',76),(4,'Java',95);
