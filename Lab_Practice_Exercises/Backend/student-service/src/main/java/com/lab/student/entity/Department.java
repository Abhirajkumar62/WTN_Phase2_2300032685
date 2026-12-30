package com.lab.student.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*; import java.util.*;
/** OneToMany: one department has many students. */
@Entity @Table(name="department")
public class Department {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(unique=true,nullable=false) private String name;
 @OneToMany(mappedBy="departmentEntity",cascade=CascadeType.ALL) @JsonIgnore private List<Student> students=new ArrayList<>();
 public Department(){} public Department(String n){name=n;}
 public Long getId(){return id;} public void setId(Long id){this.id=id;}
 public String getName(){return name;} public void setName(String n){name=n;}
 public List<Student> getStudents(){return students;} public void setStudents(List<Student> s){students=s;}
}
