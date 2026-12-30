package com.lab.student.kafka;
import org.slf4j.*; import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate; import org.springframework.stereotype.Component;
/** Kafka producer: publishes "student-events" when a student registers.
 *  Failures are logged, never break registration if the broker is down. */
@Component
public class StudentEventProducer {
 private static final Logger log=LoggerFactory.getLogger(StudentEventProducer.class);
 private final KafkaTemplate<String,String> kafka;
 @Value("${lab.kafka.topic:student-events}") private String topic;
 @Value("${lab.kafka.enabled:true}") private boolean enabled;
 public StudentEventProducer(KafkaTemplate<String,String> kafka){this.kafka=kafka;}
 public void publishStudentRegistered(Long id,String name,String email){
   String event="{\"event\":\"STUDENT_REGISTERED\",\"studentId\":"+id+",\"name\":\""+name+"\",\"email\":\""+email+"\"}";
   if(!enabled){log.info("[Kafka disabled] Would publish to {}: {}",topic,event);return;}
   try{ kafka.send(topic,String.valueOf(id),event)
        .whenComplete((r,ex)->{ if(ex!=null) log.warn("Kafka publish failed (broker down?): {}",ex.getMessage());
                               else log.info("Published to {}: {}",topic,event); });
   }catch(Exception e){ log.warn("Kafka publish failed (broker down?): {}",e.getMessage()); }
 }
}
