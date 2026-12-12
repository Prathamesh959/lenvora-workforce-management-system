-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: ems_db
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int NOT NULL,
  `attendance_date` date NOT NULL,
  `check_in` datetime DEFAULT NULL,
  `check_out` datetime DEFAULT NULL,
  `status` enum('PRESENT','ABSENT','LATE','HALF_DAY') DEFAULT 'PRESENT',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `employee_id` (`employee_id`,`attendance_date`),
  CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` VALUES (1,4,'2026-10-04','2026-10-04 12:38:45',NULL,'PRESENT','2026-10-04 07:08:45'),(2,2,'2026-10-04','2026-10-04 13:16:47','2026-10-04 13:16:55','PRESENT','2026-10-04 07:46:47'),(3,2,'2026-10-17','2026-10-17 10:27:48',NULL,'PRESENT','2026-10-17 04:57:48'),(4,2,'2026-10-25','2026-10-25 12:20:18',NULL,'PRESENT','2026-10-25 06:50:18'),(5,2,'2026-12-06','2026-12-06 11:19:29','2026-12-06 20:38:06','PRESENT','2026-12-06 05:49:29'),(6,3,'2026-12-06','2026-12-06 11:49:30','2026-12-06 12:31:55','PRESENT','2026-12-06 06:19:30'),(7,5,'2026-12-06','2026-12-06 20:05:37',NULL,'PRESENT','2026-12-06 14:35:37'),(8,6,'2026-12-06','2026-12-06 20:10:04','2026-12-06 20:10:13','PRESENT','2026-12-06 14:40:04'),(9,2,'2026-12-07','2026-12-07 13:40:11','2026-12-07 13:40:24','PRESENT','2026-12-07 08:10:11'),(10,6,'2026-12-10','2026-12-10 10:57:38',NULL,'LATE','2026-12-10 05:27:38');
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `action` varchar(100) NOT NULL,
  `entity_type` varchar(50) NOT NULL,
  `entity_id` int DEFAULT NULL,
  `description` varchar(500) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `audit_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=75 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (1,4,'CREATE_DEPARTMENT','DEPARTMENT',6,'Department Testing created','2026-10-09 04:50:51'),(2,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:50'),(3,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:54'),(4,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:55'),(5,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:55'),(6,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:55'),(7,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:56'),(8,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:56'),(9,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:56'),(10,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:56'),(11,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:56'),(12,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:57'),(13,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:57'),(14,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:57'),(15,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:57'),(16,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:57'),(17,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:57'),(18,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:58'),(19,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:58'),(20,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:58'),(21,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:58'),(22,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:58'),(23,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:59'),(24,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:59'),(25,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:59'),(26,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:59'),(27,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:28:59'),(28,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:00'),(29,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:00'),(30,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:00'),(31,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:01'),(32,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:01'),(33,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:01'),(34,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:02'),(35,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:02'),(36,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:02'),(37,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:03'),(38,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:03'),(39,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:03'),(40,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:03'),(41,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:03'),(42,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:04'),(43,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:29:04'),(44,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:21'),(45,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:21'),(46,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:22'),(47,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:22'),(48,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:22'),(49,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:22'),(50,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:22'),(51,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:23'),(52,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:23'),(53,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:23'),(54,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:23'),(55,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:25'),(56,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:25'),(57,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:25'),(58,4,'UPDATE_EMPLOYEE','EMPLOYEE',4,'Employee 4 updated: designation','2026-10-09 07:32:25'),(59,4,'CREATE_EMPLOYEE','EMPLOYEE',5,'Employee EMP-005 created','2026-10-09 08:04:00'),(60,10,'UPDATE_EMPLOYEE','EMPLOYEE',5,'Employee 5 updated: phone, designation','2026-10-09 08:11:50'),(61,10,'UPDATE_EMPLOYEE','EMPLOYEE',5,'Employee 5 updated: phone, designation','2026-10-09 08:13:34'),(62,4,'APPROVE_LEAVE','LEAVE',7,'Leave request approved','2026-12-06 06:32:05'),(63,10,'DELETE_DEPARTMENT','DEPARTMENT',6,'Department 6 deleted','2026-12-06 14:33:28'),(64,10,'CREATE_DEPARTMENT','DEPARTMENT',7,'Department Testing created','2026-12-06 14:34:23'),(65,10,'UPDATE_DEPARTMENT','DEPARTMENT',7,'Department 7 updated: name, description','2026-12-06 14:34:28'),(66,10,'ACTIVATE_EMPLOYEE','EMPLOYEE',3,'Employee 3 activated','2026-12-06 14:35:09'),(67,10,'CREATE_EMPLOYEE','EMPLOYEE',6,'Employee EMP-006 created','2026-12-06 14:37:34'),(68,10,'UPDATE_EMPLOYEE','EMPLOYEE',1,'Employee 1 updated: phone, designation, joining_date, status, department_id','2026-12-06 14:38:07'),(69,10,'UPDATE_EMPLOYEE','EMPLOYEE',2,'Employee 2 updated: phone, designation, joining_date, status, department_id','2026-12-06 14:38:12'),(70,4,'REJECT_LEAVE','LEAVE',8,'Leave request rejected','2026-12-06 14:41:42'),(71,4,'UPDATE_EMPLOYEE','EMPLOYEE',6,'Employee 6 updated: phone, designation, joining_date, status, department_id','2026-12-06 14:52:07'),(72,4,'ACTIVATE_EMPLOYEE','EMPLOYEE',6,'Employee 6 activated','2026-12-06 14:52:31'),(73,4,'REJECT_LEAVE','LEAVE',10,'Leave request rejected','2026-12-10 06:01:54'),(74,4,'REJECT_LEAVE','LEAVE',9,'Leave request rejected','2026-12-10 06:10:50');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` VALUES (1,'Software Engineering','Software development and technology','2026-10-03 07:36:45','2026-10-03 07:36:45'),(2,'HR','Human resources and employee management','2026-10-03 07:36:45','2026-10-03 07:36:45'),(3,'Finance','Financial operations and accounting','2026-10-03 07:36:45','2026-10-03 07:36:45'),(4,'Marketing','Marketing and business promotion','2026-10-03 07:36:45','2026-10-03 07:36:45'),(5,'Sales','Sales and business development','2026-10-03 07:58:11','2026-10-03 07:58:11'),(7,'Testing','Test software applications end to end.','2026-12-06 14:34:23','2026-12-06 14:34:23');
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employees`
--

DROP TABLE IF EXISTS `employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employees` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` varchar(20) NOT NULL,
  `user_id` int NOT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `department_id` int DEFAULT NULL,
  `designation` varchar(100) DEFAULT NULL,
  `joining_date` date DEFAULT NULL,
  `manager_id` int DEFAULT NULL,
  `status` enum('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `employee_id` (`employee_id`),
  UNIQUE KEY `user_id` (`user_id`),
  KEY `fk_employee_department` (`department_id`),
  CONSTRAINT `employees_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_employee_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employees`
--

LOCK TABLES `employees` WRITE;
/*!40000 ALTER TABLE `employees` DISABLE KEYS */;
INSERT INTO `employees` VALUES (1,'EMP-001',2,'9876543210',3,'Software Developer','2026-09-29',NULL,'ACTIVE','2026-09-30 06:46:37','2026-09-30 06:46:37'),(2,'EMP-002',4,'9876543211',4,'Administrator','2026-09-29',NULL,'ACTIVE','2026-10-02 05:59:49','2026-10-02 05:59:49'),(3,'EMP-003',6,'9876543212',1,'Software Developer','2026-10-02',NULL,'ACTIVE','2026-10-03 06:05:20','2026-10-03 06:05:20'),(4,'EMP-004',7,'9999999999',1,'Software Developer','2026-10-03',NULL,'ACTIVE','2026-10-03 09:17:04','2026-10-03 09:17:04'),(5,'EMP-005',10,'9876543210',1,'Senior HR Executive','2026-10-09',NULL,'ACTIVE','2026-10-09 08:04:00','2026-10-09 08:04:00'),(6,'EMP-006',11,'0124568782',1,'Software Engineer','2026-12-06',NULL,'ACTIVE','2026-12-06 14:37:34','2026-12-06 14:37:34');
/*!40000 ALTER TABLE `employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_balances`
--

DROP TABLE IF EXISTS `leave_balances`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_balances` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int NOT NULL,
  `leave_type` enum('CASUAL','SICK','PAID','UNPAID') NOT NULL,
  `year` year NOT NULL,
  `total_days` int NOT NULL,
  `used_days` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `employee_id` (`employee_id`,`leave_type`,`year`),
  CONSTRAINT `leave_balances_ibfk_1` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_balances`
--

LOCK TABLES `leave_balances` WRITE;
/*!40000 ALTER TABLE `leave_balances` DISABLE KEYS */;
INSERT INTO `leave_balances` VALUES (1,2,'CASUAL',2026,12,2,'2026-10-05 05:41:39','2026-12-06 06:32:05'),(2,2,'SICK',2026,8,0,'2026-10-05 05:41:39','2026-10-05 05:41:39'),(3,2,'PAID',2026,15,0,'2026-10-05 05:41:39','2026-10-05 05:41:39'),(4,2,'UNPAID',2026,30,0,'2026-10-05 05:41:39','2026-10-05 05:41:39');
/*!40000 ALTER TABLE `leave_balances` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leaves`
--

DROP TABLE IF EXISTS `leaves`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leaves` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int NOT NULL,
  `leave_type` enum('CASUAL','SICK','PAID','UNPAID') NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `reason` varchar(500) DEFAULT NULL,
  `status` enum('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING',
  `reviewed_by` int DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `employee_id` (`employee_id`),
  KEY `reviewed_by` (`reviewed_by`),
  CONSTRAINT `leaves_ibfk_1` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`),
  CONSTRAINT `leaves_ibfk_2` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leaves`
--

LOCK TABLES `leaves` WRITE;
/*!40000 ALTER TABLE `leaves` DISABLE KEYS */;
INSERT INTO `leaves` VALUES (1,2,'SICK','2026-10-10','2026-10-12','Not feeling well','APPROVED',4,'2026-10-04 17:24:18','2026-10-04 11:25:20','2026-10-04 11:25:20'),(2,3,'UNPAID','2026-10-10','2026-10-15','Vacation','REJECTED',4,'2026-10-04 17:29:54','2026-10-04 11:59:40','2026-10-04 11:59:40'),(3,3,'UNPAID','2026-10-12','2026-10-15','Vacation','PENDING',NULL,NULL,'2026-10-05 05:13:19','2026-10-05 05:13:19'),(4,2,'UNPAID','2026-10-16','2026-10-20','Vacation','APPROVED',4,'2026-10-05 10:53:01','2026-10-05 05:18:14','2026-10-05 05:23:01'),(5,3,'SICK','2026-10-20','2026-10-25','Not feeling well','PENDING',NULL,NULL,'2026-10-05 13:55:13','2026-10-05 13:55:13'),(6,3,'SICK','2026-11-20','2026-11-25','Not feeling well','PENDING',NULL,NULL,'2026-10-05 13:58:50','2026-10-05 13:58:50'),(7,2,'CASUAL','2026-12-06','2026-12-07',NULL,'APPROVED',4,'2026-12-06 12:02:05','2026-12-06 06:31:55','2026-12-06 06:32:05'),(8,6,'UNPAID','2026-12-07','2026-12-10',NULL,'REJECTED',4,'2026-12-06 20:11:42','2026-12-06 14:40:50','2026-12-06 14:41:42'),(9,5,'PAID','2026-12-11','2026-12-15','Vacation','REJECTED',4,'2026-12-10 11:40:50','2026-12-10 05:56:47','2026-12-10 06:10:50'),(10,5,'CASUAL','2026-12-16','2026-12-16',NULL,'REJECTED',4,'2026-12-10 11:31:54','2026-12-10 06:01:06','2026-12-10 06:01:54'),(11,5,'CASUAL','2026-12-08','2026-12-10',NULL,'PENDING',NULL,NULL,'2026-12-10 06:12:16','2026-12-10 06:12:16');
/*!40000 ALTER TABLE `leaves` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(150) NOT NULL,
  `message` varchar(500) NOT NULL,
  `type` enum('LEAVE','ATTENDANCE','SYSTEM') NOT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,4,'New Leave Request','A new leave request has been submitted for review.','LEAVE',1,'2026-10-05 13:58:50'),(2,4,'New Leave Request','A new leave request has been submitted for review.','LEAVE',1,'2026-12-06 06:31:55'),(3,10,'New Leave Request','A new leave request has been submitted for review.','LEAVE',1,'2026-12-06 06:31:55'),(4,4,'Leave Approved','Your leave request has been approved.','LEAVE',1,'2026-12-06 06:32:05'),(5,4,'New Leave Request','A new leave request has been submitted for review.','LEAVE',1,'2026-12-06 14:40:50'),(6,10,'New Leave Request','A new leave request has been submitted for review.','LEAVE',1,'2026-12-06 14:40:50'),(7,11,'Leave Rejected','Your leave request has been rejected.','LEAVE',1,'2026-12-06 14:41:42'),(8,4,'New Leave Request','A new leave request has been submitted for review.','LEAVE',1,'2026-12-10 05:56:47'),(9,10,'New Leave Request','A new leave request has been submitted for review.','LEAVE',1,'2026-12-10 05:56:47'),(10,4,'New Leave Request','A new leave request has been submitted for review.','LEAVE',1,'2026-12-10 06:01:06'),(11,10,'New Leave Request','A new leave request has been submitted for review.','LEAVE',1,'2026-12-10 06:01:06'),(12,10,'Leave Rejected','Your leave request has been rejected.','LEAVE',1,'2026-12-10 06:01:54'),(13,10,'Leave Rejected','Your leave request has been rejected.','LEAVE',1,'2026-12-10 06:10:50'),(14,4,'New Leave Request','A new leave request has been submitted for review.','LEAVE',1,'2026-12-10 06:12:16'),(15,10,'New Leave Request','A new leave request has been submitted for review.','LEAVE',0,'2026-12-10 06:12:16');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('ADMIN','HR','MANAGER','EMPLOYEE') NOT NULL DEFAULT 'EMPLOYEE',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Prathamesh Chaudhari','prathamesh@gmail.com','temppass','EMPLOYEE','2026-09-26 09:15:18','2026-09-26 09:15:18'),(2,'Rahul','rahul@gmail.com','$2b$10$3sLmm6q18iMUAEAgjU/GNeIOvMQtXMeGS4.fT5Ey1laS0Gug6Cm2a','EMPLOYEE','2026-09-28 06:55:01','2026-09-28 06:55:01'),(4,'Rohit Chauhan','admin@ems.com','$2b$10$GZkG9YhjkRF/PCUTSgFbRuDB3ple3hTori6TT5M5sT6CGZhMd5hmO','ADMIN','2026-09-30 09:40:34','2026-09-30 09:40:34'),(6,'Amit','amit@ems.com','$2b$10$1aMVU3SXk0VYKxJAGJ70AODCMKlvHqZHubw2qaB/hQ6zajQzWbcbW','EMPLOYEE','2026-10-03 06:05:20','2026-10-03 06:05:20'),(7,'Test Employee','testemployee@gmail.com','$2b$10$YEEDhOV9O4qDyRWlJPfh0uKc2rR9WrUHU.yhMyGBlPNnS44kvxC9a','EMPLOYEE','2026-10-03 09:17:04','2026-10-03 09:17:04'),(9,'Security Test','securitytest@example.com','$2b$10$paQm/5JAejBkgQoKTlgEL.1n1ivbPR6zSGaLFqy0n0FCLLUFja7ie','EMPLOYEE','2026-10-09 05:32:22','2026-10-09 05:32:22'),(10,'Rahul Sharma','rahul.hr@ems.com','$2b$10$.PwhNMz/eBNmdqknkKPH7eOwA7GROvz.vHSh0scZ3Ma.bDMCk49VO','HR','2026-10-09 08:04:00','2026-10-09 08:04:00'),(11,'Prathamesh Chaudhari','prathamesh@lenvora.online','$2b$10$Xe9NGcTF/DOiq9JIIRhcbOmXsLQ1GkyYgQaauWLb8I8IJadU/ZCSq','EMPLOYEE','2026-12-06 14:37:34','2026-12-06 14:37:34');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-10 12:42:35
