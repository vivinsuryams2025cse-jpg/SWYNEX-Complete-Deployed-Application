package com.skillbridge.dto;

import java.util.List;

public class StudentDirectoryResponse {

    private Long id;
    private String fullName;
    private String collegeName;
    private String department;
    private Integer yearOfStudy;
    private String bio;
    private List<SkillResponse> teachSkills;
    private List<SkillResponse> learnSkills;

    public StudentDirectoryResponse(
            Long id,
            String fullName,
            String collegeName,
            String department,
            Integer yearOfStudy,
            String bio,
            List<SkillResponse> teachSkills,
            List<SkillResponse> learnSkills
    ) {
        this.id = id;
        this.fullName = fullName;
        this.collegeName = collegeName;
        this.department = department;
        this.yearOfStudy = yearOfStudy;
        this.bio = bio;
        this.teachSkills = teachSkills;
        this.learnSkills = learnSkills;
    }

    public Long getId() { return id; }
    public String getFullName() { return fullName; }
    public String getCollegeName() { return collegeName; }
    public String getDepartment() { return department; }
    public Integer getYearOfStudy() { return yearOfStudy; }
    public String getBio() { return bio; }
    public List<SkillResponse> getTeachSkills() { return teachSkills; }
    public List<SkillResponse> getLearnSkills() { return learnSkills; }
}
