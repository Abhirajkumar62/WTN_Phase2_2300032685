package com.lab.student.repository;
import com.lab.student.entity.Student;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;
/** Spring Data JPA repository: CRUD + pagination/sorting come free from JpaRepository. */
public interface StudentRepository extends JpaRepository<Student,Long> {
 // Derived query methods (Spring generates SQL from the method name)
 List<Student> findByDepartment(String department);
 List<Student> findByStudentName(String studentName);
 List<Student> findByStudentNameContainingIgnoreCase(String keyword);
 List<Student> findByMarksGreaterThan(int marks);
 Optional<Student> findByEmail(String email);
 boolean existsByEmail(String email);
 Page<Student> findByDepartment(String department, Pageable pageable);
 // Custom JPQL queries
 @Query("SELECT s FROM Student s WHERE s.marks >= :min ORDER BY s.marks DESC")
 List<Student> findTopStudents(@Param("min") int minMarks);
 @Query("SELECT s.department, COUNT(s), AVG(s.marks) FROM Student s GROUP BY s.department")
 List<Object[]> departmentStats();
 @Query("SELECT AVG(s.marks) FROM Student s WHERE s.department = :dept")
 Double averageMarksByDepartment(@Param("dept") String department);
 @Query(value="SELECT * FROM student WHERE marks > :marks", nativeQuery=true)
 List<Student> findByMarksNative(@Param("marks") int marks);
}
