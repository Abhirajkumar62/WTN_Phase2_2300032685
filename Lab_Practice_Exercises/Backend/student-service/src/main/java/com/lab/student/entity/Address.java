package com.lab.student.entity;
import jakarta.persistence.*;
/** OneToOne target: one student has one address. */
@Entity @Table(name="address")
public class Address {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 private String city; private String state; private String pincode;
 public Address(){} public Address(String c,String s,String p){city=c;state=s;pincode=p;}
 public Long getId(){return id;} public void setId(Long id){this.id=id;}
 public String getCity(){return city;} public void setCity(String c){city=c;}
 public String getState(){return state;} public void setState(String s){state=s;}
 public String getPincode(){return pincode;} public void setPincode(String p){pincode=p;}
}
