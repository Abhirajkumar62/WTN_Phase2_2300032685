package com.lab.marks.config;
import com.lab.marks.entity.MarksRecord; import com.lab.marks.repository.MarksRepository;
import org.springframework.boot.CommandLineRunner; import org.springframework.context.annotation.*; import java.util.*;
@Configuration public class DataSeeder{
 @Bean CommandLineRunner seed(MarksRepository r){return a->{if(r.count()>0)return;
  r.saveAll(List.of(new MarksRecord(1L,"Java",92),new MarksRecord(1L,"Spring Boot",90),
   new MarksRecord(2L,"Java",88),new MarksRecord(3L,"DBMS",76),new MarksRecord(4L,"Java",95)));};}
}
