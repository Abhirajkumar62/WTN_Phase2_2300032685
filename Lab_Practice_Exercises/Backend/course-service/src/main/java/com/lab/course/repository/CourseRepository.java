package com.lab.course.repository;
import com.lab.course.entity.Course; import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface CourseRepository extends JpaRepository<Course,Long>{
 List<Course> findByDepartment(String department);
 Optional<Course> findByCode(String code);
 boolean existsByCode(String code);
}
