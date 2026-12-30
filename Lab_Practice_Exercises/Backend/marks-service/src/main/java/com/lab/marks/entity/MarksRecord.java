package com.lab.marks.entity;
import jakarta.persistence.*; import jakarta.validation.constraints.*;
@Entity @Table(name="marks_record")
public class MarksRecord{
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @NotNull private Long studentId;
 @NotBlank private String subject;
 @Min(0) @Max(100) private int marks;
 public MarksRecord(){} public MarksRecord(Long s,String sub,int m){studentId=s;subject=sub;marks=m;}
 public Long getId(){return id;} public void setId(Long id){this.id=id;}
 public Long getStudentId(){return studentId;} public void setStudentId(Long s){studentId=s;}
 public String getSubject(){return subject;} public void setSubject(String s){subject=s;}
 public int getMarks(){return marks;} public void setMarks(int m){marks=m;}
 public String getGrade(){return marks>=90?"A":marks>=75?"B":marks>=60?"C":marks>=40?"D":"F";}
}
