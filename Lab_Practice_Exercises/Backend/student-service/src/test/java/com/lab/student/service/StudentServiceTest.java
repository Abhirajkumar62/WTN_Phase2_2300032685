package com.lab.student.service;
import com.lab.student.dto.StudentRequest;
import com.lab.student.entity.Student;
import com.lab.student.exception.*;
import com.lab.student.kafka.StudentEventProducer;
import com.lab.student.repository.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
/** Unit tests: JUnit 5 + Mockito. No database needed - repository is mocked. */
@ExtendWith(org.mockito.junit.jupiter.MockitoExtension.class)
class StudentServiceTest {
 @Mock StudentRepository students;
 @Mock DepartmentRepository departments;
 @Mock StudentEventProducer producer;
 @InjectMocks StudentService service;
 private StudentRequest req;
 @BeforeEach void setUp(){ req=new StudentRequest("Abhiraj Kumar","abhiraj@example.com","CSE",92,"Vijayawada","AP","520001"); }

 @Test void createStudent_success(){
   when(students.existsByEmail(req.email())).thenReturn(false);
   when(departments.findByName("CSE")).thenReturn(Optional.empty());
   when(departments.save(any())).thenAnswer(i->i.getArgument(0));
   when(students.save(any(Student.class))).thenAnswer(i->{Student s=i.getArgument(0);s.setId(1L);return s;});
   Student saved=service.createStudent(req);
   assertEquals(1L,saved.getId()); assertEquals("Abhiraj Kumar",saved.getStudentName());
   verify(students,times(1)).save(any(Student.class));
   verify(producer,times(1)).publishStudentRegistered(1L,"Abhiraj Kumar","abhiraj@example.com");
 }
 @Test void createStudent_duplicateEmail_throws(){
   when(students.existsByEmail(req.email())).thenReturn(true);
   assertThrows(DuplicateStudentException.class,()->service.createStudent(req));
   verify(students,never()).save(any());
 }
 @Test void createStudent_invalidMarks_throws(){
   StudentRequest bad=new StudentRequest("X","x@example.com","CSE",150,null,null,null);
   assertThrows(InvalidMarksException.class,()->service.createStudent(bad));
 }
 @Test void getStudentById_found(){
   Student s=new Student("Priya","priya@example.com","CSE",88); s.setId(2L);
   when(students.findById(2L)).thenReturn(Optional.of(s));
   assertEquals("Priya",service.getStudentById(2L).getStudentName());
   verify(students).findById(2L);
 }
 @Test void getStudentById_notFound_throws(){
   when(students.findById(99L)).thenReturn(Optional.empty());
   StudentNotFoundException e=assertThrows(StudentNotFoundException.class,()->service.getStudentById(99L));
   assertTrue(e.getMessage().contains("99"));
 }
 @Test void deleteStudent_success(){
   Student s=new Student("Rahul","rahul@example.com","ECE",76); s.setId(3L);
   when(students.findById(3L)).thenReturn(Optional.of(s));
   service.deleteStudent(3L);
   verify(students,times(1)).delete(s);
 }
 @Test void getAllStudents_returnsList(){
   when(students.findAll()).thenReturn(List.of(new Student("A","a@x.com","CSE",80),new Student("B","b@x.com","ECE",70)));
   assertEquals(2,service.getAllStudents().size());
 }
}
