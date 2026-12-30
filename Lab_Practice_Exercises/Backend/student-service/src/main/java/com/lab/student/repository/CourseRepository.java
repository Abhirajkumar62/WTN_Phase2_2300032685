package com.lab.student.repository;
import com.lab.student.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
public interface CourseRepository extends JpaRepository<Course,Long> { java.util.Optional<Course> findByCode(String code); }
