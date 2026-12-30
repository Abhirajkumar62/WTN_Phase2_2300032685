package com.lab.course.service;
import com.lab.course.entity.Course; import com.lab.course.exception.CourseNotFoundException;
import com.lab.course.repository.CourseRepository; import org.springframework.stereotype.Service; import java.util.*;
@Service
public class CourseService{
 private final CourseRepository repo; public CourseService(CourseRepository r){repo=r;}
 public List<Course> getAll(){return repo.findAll();}
 public Course getById(Long id){return repo.findById(id).orElseThrow(()->new CourseNotFoundException("Course not found with id: "+id));}
 public Course create(Course c){ if(repo.existsByCode(c.getCode())) throw new IllegalStateException("Course code already exists: "+c.getCode()); c.setId(null); return repo.save(c);}
 public Course update(Long id,Course in){Course c=getById(id);c.setName(in.getName());c.setCode(in.getCode());c.setCredits(in.getCredits());c.setDepartment(in.getDepartment());return repo.save(c);}
 public void delete(Long id){repo.delete(getById(id));}
 public List<Course> byDepartment(String d){return repo.findByDepartment(d);}
}
