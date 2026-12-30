package com.lab.student.config;
import com.lab.student.entity.*;
import com.lab.student.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;
import java.util.*;
/** Seeds sample students/courses so GET /students returns data on first run. */
@Configuration
public class DataSeeder {
 @Bean CommandLineRunner seed(StudentRepository students,DepartmentRepository depts,CourseRepository courses){
  return args->{ if(students.count()>0) return;
   Department cse=depts.save(new Department("CSE"));
   Department ece=depts.save(new Department("ECE"));
   Course java=courses.save(new Course("Java Programming","CS201",4));
   Course spring=courses.save(new Course("Spring Boot","CS305",3));
   Course dbms=courses.save(new Course("DBMS","CS210",4));
   Student a=new Student("Abhiraj Kumar","abhiraj@example.com","CSE",92);
   a.setAddress(new Address("Vijayawada","Andhra Pradesh","520001")); a.setDepartmentEntity(cse);
   a.setCourses(new HashSet<>(List.of(java,spring)));
   Student b=new Student("Priya Sharma","priya@example.com","CSE",88);
   b.setAddress(new Address("Hyderabad","Telangana","500001")); b.setDepartmentEntity(cse);
   b.setCourses(new HashSet<>(List.of(java,dbms)));
   Student c=new Student("Rahul Verma","rahul@example.com","ECE",76);
   c.setAddress(new Address("Chennai","Tamil Nadu","600001")); c.setDepartmentEntity(ece);
   c.setCourses(new HashSet<>(List.of(dbms)));
   Student d=new Student("Sneha Reddy","sneha@example.com","CSE",95);
   d.setAddress(new Address("Bengaluru","Karnataka","560001")); d.setDepartmentEntity(cse);
   d.setCourses(new HashSet<>(List.of(spring,dbms)));
   students.saveAll(List.of(a,b,c,d));
  }; }
}
