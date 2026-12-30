package com.lab.marks.repository;
import com.lab.marks.entity.MarksRecord; import org.springframework.data.jpa.repository.*; import org.springframework.data.repository.query.Param; import java.util.*;
public interface MarksRepository extends JpaRepository<MarksRecord,Long>{
 List<MarksRecord> findByStudentId(Long studentId);
 List<MarksRecord> findBySubject(String subject);
 @Query("SELECT AVG(m.marks) FROM MarksRecord m WHERE m.studentId=:id") Double averageForStudent(@Param("id") Long id);
}
