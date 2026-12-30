package com.lab.student.entity;
import jakarta.persistence.*; import jakarta.validation.constraints.*; import java.util.*;
/** Student entity mapped to MySQL table `student` in studentdb. */
@Entity @Table(name="student")
public class Student {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @NotBlank(message="Student name must not be empty") private String studentName;
 @NotBlank @Email(message="Email must be valid") @Column(unique=true,nullable=false) private String email;
 /** Plain department name kept for simple derived queries (findByDepartment). */
 private String department;
 @Min(value=0,message="Marks must be between 0 and 100") @Max(value=100,message="Marks must be between 0 and 100") private int marks;
 @OneToOne(cascade=CascadeType.ALL) @JoinColumn(name="address_id") private Address address;
 @ManyToOne @JoinColumn(name="department_id") private Department departmentEntity;
 @ManyToMany(cascade={CascadeType.PERSIST,CascadeType.MERGE})
 @JoinTable(name="student_course",joinColumns=@JoinColumn(name="student_id"),inverseJoinColumns=@JoinColumn(name="course_id"))
 private Set<Course> courses=new HashSet<>();
 public Student(){}
 public Student(String n,String e,String d,int m){studentName=n;email=e;department=d;marks=m;}
 public Long getId(){return id;} public void setId(Long id){this.id=id;}
 public String getStudentName(){return studentName;} public void setStudentName(String n){studentName=n;}
 public String getEmail(){return email;} public void setEmail(String e){email=e;}
 public String getDepartment(){return department;} public void setDepartment(String d){department=d;}
 public int getMarks(){return marks;} public void setMarks(int m){marks=m;}
 public Address getAddress(){return address;} public void setAddress(Address a){address=a;}
 public Department getDepartmentEntity(){return departmentEntity;} public void setDepartmentEntity(Department d){departmentEntity=d;}
 public Set<Course> getCourses(){return courses;} public void setCourses(Set<Course> c){courses=c;}
}
