package com.lab.student.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*; import java.util.*;
/** ManyToMany: students enrol in many courses; a course has many students. */
@Entity @Table(name="course")
public class Course {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 private String name; @Column(unique=true) private String code; private int credits;
 @ManyToMany(mappedBy="courses") @JsonIgnore private Set<Student> students=new HashSet<>();
 public Course(){} public Course(String n,String c,int cr){name=n;code=c;credits=cr;}
 public Long getId(){return id;} public void setId(Long id){this.id=id;}
 public String getName(){return name;} public void setName(String n){name=n;}
 public String getCode(){return code;} public void setCode(String c){code=c;}
 public int getCredits(){return credits;} public void setCredits(int c){credits=c;}
 public Set<Student> getStudents(){return students;}
}
