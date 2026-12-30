package com.lab.student.service;
import com.lab.student.dto.StudentRequest;
import com.lab.student.entity.*;
import com.lab.student.exception.*;
import com.lab.student.kafka.StudentEventProducer;
import com.lab.student.repository.*;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
/** Business logic layer between controller and repository. */
@Service
public class StudentService {
 private final StudentRepository students;
 private final DepartmentRepository departments;
 private final StudentEventProducer producer;
 public StudentService(StudentRepository s,DepartmentRepository d,StudentEventProducer p){students=s;departments=d;producer=p;}

 @Transactional
 public Student createStudent(StudentRequest req){
   validateMarks(req.marks());
   if(students.existsByEmail(req.email()))
     throw new DuplicateStudentException("Student already exists with email: "+req.email());
   Student s=new Student(req.studentName(),req.email(),req.department(),req.marks());
   if(req.city()!=null) s.setAddress(new Address(req.city(),req.state(),req.pincode())); // OneToOne
   s.setDepartmentEntity(departments.findByName(req.department())
        .orElseGet(()->departments.save(new Department(req.department())))); // OneToMany side
   Student saved=students.save(s);
   producer.publishStudentRegistered(saved.getId(),saved.getStudentName(),saved.getEmail()); // Kafka event
   return saved;
 }
 public List<Student> getAllStudents(){return students.findAll();}
 public Student getStudentById(Long id){
   return students.findById(id).orElseThrow(()->new StudentNotFoundException("Student not found with id: "+id));}
 @Transactional
 public Student updateStudent(Long id,StudentRequest req){
   validateMarks(req.marks());
   Student s=getStudentById(id);
   students.findByEmail(req.email()).ifPresent(other->{
     if(!other.getId().equals(id)) throw new DuplicateStudentException("Email already used by another student: "+req.email());});
   s.setStudentName(req.studentName()); s.setEmail(req.email());
   s.setDepartment(req.department()); s.setMarks(req.marks());
   if(req.city()!=null){ if(s.getAddress()==null) s.setAddress(new Address());
     s.getAddress().setCity(req.city()); s.getAddress().setState(req.state()); s.getAddress().setPincode(req.pincode()); }
   return students.save(s);
 }
 public void deleteStudent(Long id){ Student s=getStudentById(id); students.delete(s); }
 public List<Student> getByDepartment(String d){return students.findByDepartment(d);}
 public List<Student> getByName(String n){return students.findByStudentName(n);}
 public List<Student> searchByName(String k){return students.findByStudentNameContainingIgnoreCase(k);}
 public List<Student> getByMarksGreaterThan(int m){return students.findByMarksGreaterThan(m);}
 public List<Student> getTopStudents(int min){return students.findTopStudents(min);}
 /** Pagination + sorting: e.g. page=0,size=5,sortBy=marks,direction=desc */
 public Page<Student> getStudentsPaged(int page,int size,String sortBy,String direction){
   Sort sort=direction.equalsIgnoreCase("desc")?Sort.by(sortBy).descending():Sort.by(sortBy).ascending();
   return students.findAll(PageRequest.of(page,size,sort)); }
 public List<Map<String,Object>> departmentStats(){
   return students.departmentStats().stream().map(r->Map.<String,Object>of(
     "department",r[0],"studentCount",r[1],"averageMarks",r[2])).toList(); }
 private void validateMarks(int marks){
   if(marks<0||marks>100) throw new InvalidMarksException("Marks must be between 0 and 100, got: "+marks); }
}
