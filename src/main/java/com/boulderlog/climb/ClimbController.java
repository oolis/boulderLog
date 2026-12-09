package com.boulderlog.climb;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/climbs")
public class ClimbController {

    private final ClimbRepository climbRepository;

    public ClimbController(ClimbRepository climbRepository) {
        this.climbRepository = climbRepository;
    }

    // GET /api/climbs - return every logged climb.
    @GetMapping
    public List<Climb> getAllClimbs() {
        return climbRepository.findAll();
    }

    // POST /api/climbs - save a new climb.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Climb createClimb(@Valid @RequestBody ClimbRequest request) {
        Climb climb = new Climb();
        applyRequest(climb, request);
        return climbRepository.save(climb);
    }

    // PUT /api/climbs/1 - replace the editable details of one climb.
    @PutMapping("/{id}")
    public Climb updateClimb(@PathVariable Long id,
                             @Valid @RequestBody ClimbRequest request) {
        Climb climb = climbRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Climb not found"));

        applyRequest(climb, request);
        return climbRepository.save(climb);
    }

    // DELETE /api/climbs/1 - delete one climb.
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteClimb(@PathVariable Long id) {
        if (!climbRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Climb not found");
        }
        climbRepository.deleteById(id);
    }

    private void applyRequest(Climb climb, ClimbRequest request) {
        climb.setName(request.name());
        climb.setGrade(request.grade());
        climb.setAttempts(request.attempts());
        climb.setCompleted(request.completed());
        climb.setClimbType(request.climbType());
    }
}
