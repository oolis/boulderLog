package com.boulderlog.climb;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "climbs")
public class Climb {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String grade;
    private int attempts;
    private boolean completed;
    private String climbType;
    private LocalDateTime dateLogged;

    // JPA needs a no-argument constructor.
    public Climb() {
    }

    @PrePersist
    public void setDateLoggedBeforeSaving() {
        if (dateLogged == null) {
            dateLogged = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getGrade() {
        return grade;
    }

    public void setGrade(String grade) {
        this.grade = grade;
    }

    public int getAttempts() {
        return attempts;
    }

    public void setAttempts(int attempts) {
        this.attempts = attempts;
    }

    public boolean isCompleted() {
        return completed;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }

    public String getClimbType() {
        return climbType;
    }

    public void setClimbType(String climbType) {
        this.climbType = climbType;
    }

    public LocalDateTime getDateLogged() {
        return dateLogged;
    }
}
