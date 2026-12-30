package com.lab.marks.kafka;
import com.lab.marks.entity.StudentEventLog;
import com.lab.marks.repository.StudentEventLogRepository;
import org.slf4j.*; import org.springframework.kafka.annotation.KafkaListener; import org.springframework.stereotype.Component;
/** Kafka consumer: listens to student-events published by student-service.
 *  autoStartup is controlled by lab.kafka.enabled so the app/tests start without a broker. */
@Component
public class StudentEventConsumer{
 private static final Logger log=LoggerFactory.getLogger(StudentEventConsumer.class);
 private final StudentEventLogRepository events;
 public StudentEventConsumer(StudentEventLogRepository e){events=e;}
 @KafkaListener(topics="${lab.kafka.topic:student-events}",groupId="marks-service-group",
                autoStartup="${lab.kafka.enabled:true}")
 public void consumeStudentEvent(String message){
   log.info("Received student-event from Kafka: {}",message);
   events.save(new StudentEventLog(message));
 }
}
