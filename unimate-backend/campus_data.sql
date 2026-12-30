-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: unimate_db
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Dumping data for table `campus_buildings`
--

LOCK TABLES `campus_buildings` WRITE;
/*!40000 ALTER TABLE `campus_buildings` DISABLE KEYS */;
INSERT INTO `campus_buildings` VALUES (1,'Building A','A','','Main GJU Campus','Provides campus internet and network services.','','Administrative','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/8_3.jpg?itok=_xVggLMz',NULL,NULL,'https://www.gju.edu.jo/content/building-3158'),(3,'Building C','C','','Main GJU Campus','Three wings with laboratories, classrooms, workshops and a theater.','5 stories','Academic','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/15_2.jpg?itok=IJ3K3jXH',NULL,NULL,'https://www.gju.edu.jo/content/building-c-3157'),(6,'Building B','B','','Main GJU Campus','Campus academic building; official page describes two main buildings and a multipurpose hall.','','Academic','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/19_1.jpg?itok=1slchrfA',NULL,NULL,'https://www.gju.edu.jo/content/building-b-3164'),(7,'Building D','D','','Main GJU Campus','','','Administrative','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/6_4.jpg?itok=A3qc-obk',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(8,'Building E','E','','Main GJU Campus','','','Administrative','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/5_3.jpg?itok=S8gwUABh',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(9,'Building F','F','','Main GJU Campus','','','Administrative','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/9_3.jpg?itok=6tENeaRz',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(10,'Building G','G','','Main GJU Campus','','','Administrative','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/7_2.jpg?itok=Q-tz6rTN',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(11,'Building H','H','','Main GJU Campus','','','Academic','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/20_1.jpg?itok=rUnRGWmT',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(12,'Building L','L','','Main GJU Campus','University Library.','','Library','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/3_7.jpg?itok=GsHLYm3Z',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(13,'Building M','M','','Main GJU Campus','','','Academic','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/1_6.jpg?itok=bFKyvffK',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(14,'Building S','S','','Main GJU Campus','Listed in the official GJU Campus Directory; department and facility details are not specified.','','Other','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/13_1.jpg?itok=jHMAGm-c',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(15,'Health Care Center','HEALTH','','Main GJU Campus','','','Medical','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/10_2.jpg?itok=DuVnE8Jb',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(16,'Sports Hall','SPORTS','','Main GJU Campus','','','Sports','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/4_4.jpg?itok=RrIyqfcg',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(17,'Civil Engineering Labs','CIVIL-LABS','','Main GJU Campus','','','Laboratories','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/12_3.jpg?itok=MjglmOPG',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(18,'Cairo Amman Bank Building','CAB','','Main GJU Campus','','','Student Services','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/21_2.jpg?itok=571Fbr-F',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(19,'Nursery','NURSERY','','Main GJU Campus','','','Student Services','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/11_2.jpg?itok=ZqYh0_-x',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(20,'Parking Areas','PARKING','','Main GJU Campus','','','Student Services','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/18_1.jpg?itok=qPHCgTAg',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(21,'Campus Gates','GATES','','Main GJU Campus','','','Student Services','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/16_2.jpg?itok=rIzY8aYq',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(22,'Caravans Areas','CARAVANS','','Main GJU Campus','','','Student Services','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/17_1.jpg?itok=bwBPuJfD',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(23,'Daret Othman Bdeir','Daret Othman Bdeir','','Jabal Amman Campus','','','Academic','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/screen_shot_2015-09-13_at_12.38.34_pm_1.png?itok=ZGOAAgsL',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216'),(24,'Water Tank','WATER','','Main GJU Campus','','','Other','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/2_6.jpg?itok=eupDuTmP',NULL,NULL,'https://www.gju.edu.jo/content/campus-directory-1216');
/*!40000 ALTER TABLE `campus_buildings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `campus_building_departments`
--

LOCK TABLES `campus_building_departments` WRITE;
/*!40000 ALTER TABLE `campus_building_departments` DISABLE KEYS */;
INSERT INTO `campus_building_departments` VALUES (1,3,'School of Applied Technical Sciences',0),(2,3,'School of Sustainable Systems Engineering',0),(3,1,'School of Applied Humanities and Social Sciences (SAHSS)',0),(4,1,'School Of Applied Medical Sciences',0),(5,1,'School of Applied Technical Sciences',0),(6,3,'School of Applied Medical Sciences',0),(7,3,'School Of Computing (SC)',0),(8,3,'School of Sustainable Systems Engineering (SSSE)',0),(9,6,'Business School',0),(10,6,'School of Applied Humanities and Social Sciences (SAHSS)',0),(11,11,'School of Applied Humanities and Social Sciences (SAHSS)',0),(12,11,'School of Computing (SC)',0),(13,12,'German Language Center',0),(14,12,'School of Applied Humanities and Social Sciences (SAHSS)',0),(15,13,'Deanship of Student Affairs',0),(16,13,'School of Applied Medical Sciences',0),(17,13,'School Of Computing (SC)\r\n',0),(18,13,'School of Computing (SC)',0),(19,13,'School of Nursing (SN)',0),(20,13,'School of Sustainable Systems Engineering (SSSE)',0),(21,14,'Deanship of Student Affairs',0),(22,14,'School Of Computing (SC)',0);
/*!40000 ALTER TABLE `campus_building_departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `campus_building_facilities`
--

LOCK TABLES `campus_building_facilities` WRITE;
/*!40000 ALTER TABLE `campus_building_facilities` DISABLE KEYS */;
INSERT INTO `campus_building_facilities` VALUES (1,3,'Engineering laboratories',0),(2,3,'Computer laboratories',0),(3,3,'Workshops',0),(4,3,'Classrooms',0),(5,3,'Auditorium',0);
/*!40000 ALTER TABLE `campus_building_facilities` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-23 22:53:12
