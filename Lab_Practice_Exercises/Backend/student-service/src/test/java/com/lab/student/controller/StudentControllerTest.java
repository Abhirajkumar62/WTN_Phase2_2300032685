package com.lab.student.controller;
import com.lab.student.client.CourseClient;
import com.lab.student.entity.Student;
import com.lab.student.exception.StudentNotFoundException;
import com.lab.student.service.StudentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import java.util.List;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
/** MockMvc integration tests for the REST layer. Service is mocked, so no MySQL needed. */
@WebMvcTest(StudentController.class)
class StudentControllerTest {
 @Autowired MockMvc mockMvc;
 @MockBean StudentService service;
 @MockBean CourseClient courseClient;

 @Test void getAllStudents_ok() throws Exception {
   Student s=new Student("Abhiraj Kumar","abhiraj@example.com","CSE",92); s.setId(1L);
   when(service.getAllStudents()).thenReturn(List.of(s));
   mockMvc.perform(get("/students")).andExpect(status().isOk())
     .andExpect(jsonPath("$[0].studentName").value("Abhiraj Kumar"))
     .andExpect(jsonPath("$[0].marks").value(92));
 }
 @Test void getStudentById_notFound_404() throws Exception {
   when(service.getStudentById(99L)).thenThrow(new StudentNotFoundException("Student not found with id: 99"));
   mockMvc.perform(get("/students/99")).andExpect(status().isNotFound())
     .andExpect(jsonPath("$.message").value("Student not found with id: 99"));
 }
 @Test void createStudent_created201() throws Exception {
   Student s=new Student("Priya Sharma","priya@example.com","CSE",88); s.setId(2L);
   when(service.createStudent(any())).thenReturn(s);
   mockMvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON)
     .content("{\"studentName\":\"Priya Sharma\",\"email\":\"priya@example.com\",\"department\":\"CSE\",\"marks\":88}"))
     .andExpect(status().isCreated()).andExpect(jsonPath("$.id").value(2));
 }
 @Test void createStudent_validationFails_400() throws Exception {
   mockMvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON)
     .content("{\"studentName\":\"\",\"email\":\"not-an-email\",\"department\":\"CSE\",\"marks\":150}"))
     .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors").exists());
 }
 @Test void deleteStudent_noContent204() throws Exception {
   mockMvc.perform(delete("/students/1")).andExpect(status().isNoContent());
 }
}
