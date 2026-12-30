package com.lab.course.entity;
import jakarta.persistence.*; import jakarta.validation.constraints.*;
@Entity @Table(name="course")
public class Course{
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @NotBlank(message="Course name is required") private String name;
 @NotBlank @Column(unique=true) private String code;
 @Min(1) @Max(6) private int credits; private String department;
 public Course(){} public Course(String n,String c,int cr,String d){name=n;code=c;credits=cr;department=d;}
 public Long getId(){return id;} public void setId(Long id){this.id=id;}
 public String getName(){return name;} public void setName(String n){name=n;}
 public String getCode(){return code;} public void setCode(String c){code=c;}
 public int getCredits(){return credits;} public void setCredits(int c){credits=c;}
 public String getDepartment(){return department;} public void setDepartment(String d){department=d;}
}
