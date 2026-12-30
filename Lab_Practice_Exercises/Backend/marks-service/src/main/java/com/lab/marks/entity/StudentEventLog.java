package com.lab.marks.entity;
import jakarta.persistence.*; import java.time.LocalDateTime;
/** Audit row written by the Kafka consumer for every student-events message. */
@Entity @Table(name="student_event_log")
public class StudentEventLog{
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(length=1000) private String payload; private LocalDateTime receivedAt=LocalDateTime.now();
 public StudentEventLog(){} public StudentEventLog(String p){payload=p;}
 public Long getId(){return id;} public String getPayload(){return payload;} public LocalDateTime getReceivedAt(){return receivedAt;}
}
