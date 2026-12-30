package com.lab.course.config;
import com.lab.course.entity.Course; import com.lab.course.repository.CourseRepository;
import org.springframework.boot.CommandLineRunner; import org.springframework.context.annotation.*; import java.util.*;
@Configuration public class DataSeeder{
 @Bean CommandLineRunner seed(CourseRepository r){return a->{if(r.count()>0)return;
  r.saveAll(List.of(new Course("Java Programming","CS201",4,"CSE"),
   new Course("Spring Boot","CS305",3,"CSE"),new Course("DBMS","CS210",4,"CSE"),
   new Course("Data Structures","CS202",4,"CSE"),new Course("Digital Electronics","EC201",3,"ECE")));};}
}
