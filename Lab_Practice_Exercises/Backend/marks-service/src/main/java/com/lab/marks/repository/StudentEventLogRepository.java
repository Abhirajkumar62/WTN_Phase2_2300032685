package com.lab.marks.repository;
import com.lab.marks.entity.StudentEventLog; import org.springframework.data.jpa.repository.JpaRepository;
public interface StudentEventLogRepository extends JpaRepository<StudentEventLog,Long>{}
