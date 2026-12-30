package com.lab.marks.service;
import com.lab.marks.entity.MarksRecord; import com.lab.marks.repository.MarksRepository;
import org.springframework.stereotype.Service; import java.util.*;
@Service
public class MarksService{
 private final MarksRepository repo; public MarksService(MarksRepository r){repo=r;}
 public List<MarksRecord> getAll(){return repo.findAll();}
 public MarksRecord getById(Long id){return repo.findById(id).orElseThrow(()->new NoSuchElementException("Marks record not found with id: "+id));}
 public MarksRecord create(MarksRecord m){m.setId(null);return repo.save(m);}
 public MarksRecord update(Long id,MarksRecord in){MarksRecord m=getById(id);m.setStudentId(in.getStudentId());m.setSubject(in.getSubject());m.setMarks(in.getMarks());return repo.save(m);}
 public void delete(Long id){repo.delete(getById(id));}
 public List<MarksRecord> byStudent(Long id){return repo.findByStudentId(id);}
 public Map<String,Object> summary(Long studentId){
   Double avg=repo.averageForStudent(studentId);
   return Map.of("studentId",studentId,"records",repo.findByStudentId(studentId).size(),
                 "averageMarks",avg==null?0:avg); }
}
