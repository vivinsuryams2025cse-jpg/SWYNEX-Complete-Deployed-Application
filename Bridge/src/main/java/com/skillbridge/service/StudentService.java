package com.skillbridge.service;

import com.skillbridge.dto.ConnectionResponse;
import com.skillbridge.dto.StudentDirectoryResponse;
import com.skillbridge.dto.SkillResponse;
import com.skillbridge.dto.StudentRequest;
import com.skillbridge.dto.StudentResponse;
import com.skillbridge.entity.Connection;
import com.skillbridge.entity.Student;
import com.skillbridge.entity.StudentSkill;
import com.skillbridge.enums.SkillType;
import com.skillbridge.enums.UserRole;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.repository.ConnectionRepository;
import com.skillbridge.repository.StudentRepository;
import com.skillbridge.repository.StudentSkillRepository;
import com.skillbridge.util.DtoMapper;
import com.skillbridge.util.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final StudentSkillRepository studentSkillRepository;
    private final ConnectionRepository connectionRepository;

    public StudentService(
            StudentRepository studentRepository,
            StudentSkillRepository studentSkillRepository,
            ConnectionRepository connectionRepository
    ) {
        this.studentRepository = studentRepository;
        this.studentSkillRepository = studentSkillRepository;
        this.connectionRepository = connectionRepository;
    }

    @Transactional(readOnly = true)
    public StudentResponse getCurrentStudentProfile() {
        Long currentStudentId = SecurityUtils.getCurrentStudentId();
        return getStudentById(currentStudentId);
    }

    @Transactional
    public StudentResponse updateCurrentStudentProfile(StudentRequest request) {
        Long currentStudentId = SecurityUtils.getCurrentStudentId();
        Student student = studentRepository.findById(currentStudentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

        student.setFullName(request.getFullName().trim());
        student.setCollegeName(request.getCollegeName().trim());
        student.setDepartment(request.getDepartment().trim());
        student.setYearOfStudy(request.getYearOfStudy());
        student.setBio(request.getBio() != null ? request.getBio().trim() : null);

        Student updated = studentRepository.save(student);
        List<StudentSkill> skills = studentSkillRepository.findByStudentId(currentStudentId);
        return DtoMapper.toStudentResponse(updated, skills);
    }

    @Transactional(readOnly = true)
    public StudentResponse getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + id));
        List<StudentSkill> skills = studentSkillRepository.findByStudentId(id);
        return DtoMapper.toStudentResponse(student, skills);
    }

    @Transactional(readOnly = true)
    public Page<StudentDirectoryResponse> getStudents(Pageable pageable) {
        Long currentStudentId = SecurityUtils.getCurrentStudentId();
        Page<Student> students = studentRepository.findByRoleAndEnabledTrueAndIdNot(
                UserRole.STUDENT, currentStudentId, pageable
        );
        List<Long> studentIds = students.getContent().stream().map(Student::getId).toList();
        Map<Long, List<StudentSkill>> skillsByStudent = studentIds.isEmpty()
                ? Map.of()
                : studentSkillRepository.findByStudentIdIn(studentIds).stream()
                .collect(Collectors.groupingBy(skill -> skill.getStudent().getId()));

        return students.map(student -> {
            List<StudentSkill> skills = skillsByStudent.getOrDefault(student.getId(), List.of());
            return new StudentDirectoryResponse(
                    student.getId(),
                    student.getFullName(),
                    student.getCollegeName(),
                    student.getDepartment(),
                    student.getYearOfStudy(),
                    student.getBio(),
                    skills.stream()
                            .filter(skill -> skill.getSkillType() == SkillType.TEACH)
                            .map(DtoMapper::toSkillResponse)
                            .toList(),
                    skills.stream()
                            .filter(skill -> skill.getSkillType() == SkillType.LEARN)
                            .map(DtoMapper::toSkillResponse)
                            .toList()
            );
        });
    }

    @Transactional(readOnly = true)
    public List<SkillResponse> getCurrentStudentSkills() {
        Long currentStudentId = SecurityUtils.getCurrentStudentId();
        return studentSkillRepository.findByStudentId(currentStudentId)
                .stream()
                .map(DtoMapper::toSkillResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ConnectionResponse> getCurrentStudentConnections() {
        Long currentStudentId = SecurityUtils.getCurrentStudentId();
        List<Connection> connections = connectionRepository.findAllByStudentId(currentStudentId);
        return connections.stream()
                .map(c -> DtoMapper.toConnectionResponse(c, currentStudentId))
                .toList();
    }
}
