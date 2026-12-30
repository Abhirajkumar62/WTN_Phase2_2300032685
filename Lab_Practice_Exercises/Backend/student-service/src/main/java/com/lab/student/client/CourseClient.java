package com.lab.student.client;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;
import java.util.*;
/** OpenFeign declarative client. "course-service" is resolved via Eureka +
 *  Spring Cloud LoadBalancer (no hard-coded host/port). */
@FeignClient(name="course-service")
public interface CourseClient {
 @GetMapping("/courses") List<Map<String,Object>> getAllCourses();
 @GetMapping("/courses/{id}") Map<String,Object> getCourse(@PathVariable Long id);
}
