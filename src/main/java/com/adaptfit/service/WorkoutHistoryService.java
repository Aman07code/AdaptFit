package com.adaptfit.service;

import com.adaptfit.dto.SaveWorkoutHistoryRequest;
import com.adaptfit.dto.WorkoutHistoryResponse;
import com.adaptfit.entity.Exercise;
import com.adaptfit.entity.User;
import com.adaptfit.entity.Workout;
import com.adaptfit.entity.WorkoutHistory;
import com.adaptfit.exception.BadRequestException;
import com.adaptfit.exception.ResourceNotFoundException;
import com.adaptfit.repository.ExerciseRepository;
import com.adaptfit.repository.UserRepository;
import com.adaptfit.repository.WorkoutHistoryRepository;
import com.adaptfit.repository.WorkoutRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Service
public class WorkoutHistoryService {

    public static final int MIN_WORKOUT_DURATION_SECONDS = 60;
    public static final double MIN_GENERATED_DURATION_RATIO = 0.30;
    public static final String INVALID_COMPLETION_MESSAGE =
            "Workout must be at least 60 seconds long with at least one completed exercise.";

    private final WorkoutHistoryRepository workoutHistoryRepository;
    private final WorkoutRepository workoutRepository;
    private final UserRepository userRepository;
    private final ExerciseRepository exerciseRepository;

    public WorkoutHistoryService(WorkoutHistoryRepository workoutHistoryRepository,
                                 WorkoutRepository workoutRepository,
                                 UserRepository userRepository,
                                 ExerciseRepository exerciseRepository) {
        this.workoutHistoryRepository = workoutHistoryRepository;
        this.workoutRepository = workoutRepository;
        this.userRepository = userRepository;
        this.exerciseRepository = exerciseRepository;
    }

    @Transactional
    public WorkoutHistoryResponse saveWorkoutHistory(SaveWorkoutHistoryRequest request) {
        validateWorkoutCompletion(request);

        int resolvedDurationMinutes = resolveActualDurationMinutes(request);

        User user = userRepository.findById(request.userId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id " + request.userId()));

        Set<Long> requestedIds = new LinkedHashSet<>(request.exerciseIds());
        List<Exercise> exercises = exerciseRepository.findAllById(requestedIds);
        if (exercises.size() != requestedIds.size()) {
            throw new ResourceNotFoundException("One or more exercises were not found");
        }

        validateMinimumGeneratedDurationRatio(request.durationSeconds(), exercises);

        int skippedCount = request.skippedExercises() != null ? request.skippedExercises() : 0;
        if (skippedCount < 0) {
            throw new BadRequestException("Skipped exercises count cannot be negative");
        }

        String resolvedNotes = appendSkipTrackingToNotes(clean(request.notes()), request, skippedCount);

        Workout workout = new Workout();
        workout.setName(request.workoutName().trim());
        workout.setGoal(request.goal());
        workout.setWorkoutType(request.workoutType());
        workout.setTotalDurationMinutes(resolvedDurationMinutes);
        workout.setNotes(resolvedNotes);
        workout.setUser(user);
        workout.setExercises(exercises);

        Workout savedWorkout = workoutRepository.save(workout);

        WorkoutHistory history = new WorkoutHistory();
        history.setUser(user);
        history.setWorkout(savedWorkout);
        history.setActualDurationMinutes(resolvedDurationMinutes);
        history.setEnergyLevel(request.energyLevel());
        history.setRecoveryLevel(request.recoveryLevel());
        history.setPerformedAt(request.performedAt() == null ? LocalDateTime.now() : request.performedAt());
        history.setFeedback(clean(request.feedback()));
        history.setNotes(resolvedNotes);

        return WorkoutHistoryResponse.from(workoutHistoryRepository.save(history));
    }

    private void validateWorkoutCompletion(SaveWorkoutHistoryRequest request) {
        boolean hasValidDuration = request.durationSeconds() != null
                && request.durationSeconds() >= MIN_WORKOUT_DURATION_SECONDS;
        boolean hasCompletedExercises = request.completedExercises() != null && request.completedExercises() >= 1;
        boolean hasCompletedSets = request.completedSets() != null && request.completedSets() >= 1;
        boolean hasNegativeCount = (request.completedExercises() != null && request.completedExercises() < 0)
                || (request.completedSets() != null && request.completedSets() < 0);

        if (!hasValidDuration || hasNegativeCount || (!hasCompletedExercises && !hasCompletedSets)) {
            throw new BadRequestException(INVALID_COMPLETION_MESSAGE);
        }
    }

    private void validateMinimumGeneratedDurationRatio(int durationSeconds, List<Exercise> exercises) {
        int generatedMinutes = exercises.stream()
                .mapToInt(ex -> ex.getDurationMinutes() != null ? ex.getDurationMinutes() : 0)
                .sum();
        int thirtyPercentSeconds = (int) Math.ceil(generatedMinutes * 60.0 * MIN_GENERATED_DURATION_RATIO);
        int requiredSeconds = Math.max(MIN_WORKOUT_DURATION_SECONDS, thirtyPercentSeconds);

        if (durationSeconds < requiredSeconds) {
            throw new BadRequestException(
                    "Workout must be at least 30% of the generated workout time (" + formatDuration(requiredSeconds) + " minimum)."
            );
        }
    }

    private String appendSkipTrackingToNotes(String baseNotes, SaveWorkoutHistoryRequest request, int skippedCount) {
        List<String> skippedNames = request.skippedExerciseNames() == null
                ? List.of()
                : request.skippedExerciseNames().stream()
                        .filter(Objects::nonNull)
                        .map(String::trim)
                        .filter(name -> !name.isEmpty())
                        .toList();

        boolean anySkipped = Boolean.TRUE.equals(request.anyExerciseSkipped())
                || skippedCount > 0
                || !skippedNames.isEmpty();

        if (!anySkipped) {
            return baseNotes;
        }

        String skipTag = !skippedNames.isEmpty()
                ? "[Skipped " + skippedNames.size() + ": " + String.join(", ", skippedNames) + "]"
                : "[Skipped exercises: " + Math.max(1, skippedCount) + "]";

        if (baseNotes == null || baseNotes.isEmpty()) {
            return skipTag;
        }
        if (baseNotes.contains("[Skipped")) {
            return baseNotes;
        }
        return baseNotes + " | " + skipTag;
    }

    private String formatDuration(int totalSeconds) {
        int mins = totalSeconds / 60;
        int secs = totalSeconds % 60;
        return String.format("%02d:%02d", mins, secs);
    }

    private int resolveActualDurationMinutes(SaveWorkoutHistoryRequest request) {
        Integer minutes = request.actualDurationMinutes();
        if (minutes == null) {
            int computed = (int) Math.round(request.durationSeconds() / 60.0);
            return Math.max(1, Math.min(240, computed));
        }
        if (minutes < 1 || minutes > 240) {
            throw new BadRequestException("Actual duration must be between 1 and 240 minutes");
        }
        return minutes;
    }

    @Transactional(readOnly = true)
    public List<WorkoutHistoryResponse> getWorkoutHistory(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User not found with id " + userId);
        }

        return workoutHistoryRepository.findByUser_IdOrderByPerformedAtDesc(userId).stream()
                .map(WorkoutHistoryResponse::from)
                .toList();
    }

    private String clean(String value) {
        return value == null ? null : value.trim();
    }
}
