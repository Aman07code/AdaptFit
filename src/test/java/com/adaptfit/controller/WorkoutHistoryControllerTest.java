package com.adaptfit.controller;

import com.adaptfit.entity.Exercise;
import com.adaptfit.entity.IntensityLevel;
import com.adaptfit.entity.User;
import com.adaptfit.entity.Workout;
import com.adaptfit.entity.WorkoutHistory;
import com.adaptfit.entity.WorkoutType;
import com.adaptfit.exception.GlobalExceptionHandler;
import com.adaptfit.repository.ExerciseRepository;
import com.adaptfit.repository.UserRepository;
import com.adaptfit.repository.WorkoutHistoryRepository;
import com.adaptfit.repository.WorkoutRepository;
import com.adaptfit.service.WorkoutHistoryService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Optional;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyIterable;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class WorkoutHistoryControllerTest {

    private static final String EXPECTED_ERROR_MESSAGE =
            "Workout must be at least 60 seconds long with at least one completed exercise.";

    @Mock
    private WorkoutHistoryRepository workoutHistoryRepository;
    @Mock
    private WorkoutRepository workoutRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private ExerciseRepository exerciseRepository;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        WorkoutHistoryService service = new WorkoutHistoryService(
                workoutHistoryRepository,
                workoutRepository,
                userRepository,
                exerciseRepository
        );
        WorkoutHistoryController controller = new WorkoutHistoryController(service);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void rejectsWorkoutShorterThan60Seconds() throws Exception {
        String payload = """
                {
                  "userId": 1,
                  "workoutName": "Quick Test",
                  "goal": "MUSCLE_GAIN",
                  "workoutType": "STRENGTH",
                  "exerciseIds": [1],
                  "actualDurationMinutes": 1,
                  "durationSeconds": 5,
                  "completedExercises": 1,
                  "completedSets": 1
                }
                """;

        mockMvc.perform(post("/api/workout-history")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(EXPECTED_ERROR_MESSAGE));

        verify(workoutHistoryRepository, never()).save(any());
    }

    @Test
    void rejectsWorkoutWithZeroCompletedExercisesAndSets() throws Exception {
        String payload = """
                {
                  "userId": 1,
                  "workoutName": "Empty Session",
                  "goal": "FAT_LOSS",
                  "workoutType": "CARDIO",
                  "exerciseIds": [1],
                  "actualDurationMinutes": 2,
                  "durationSeconds": 120,
                  "completedExercises": 0,
                  "completedSets": 0
                }
                """;

        mockMvc.perform(post("/api/workout-history")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(EXPECTED_ERROR_MESSAGE));

        verify(workoutHistoryRepository, never()).save(any());
    }

    @Test
    void rejectsWorkoutMissingDurationSecondsAndCompletedCounts() throws Exception {
        String payload = """
                {
                  "userId": 1,
                  "workoutName": "Bypass Attempt",
                  "goal": "ENDURANCE",
                  "workoutType": "MIXED",
                  "exerciseIds": [1],
                  "actualDurationMinutes": 10
                }
                """;

        mockMvc.perform(post("/api/workout-history")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(EXPECTED_ERROR_MESSAGE));

        verify(workoutHistoryRepository, never()).save(any());
    }

    @Test
    void rejectsWorkoutShorterThan30PercentOfGeneratedWorkoutTime() throws Exception {
        User user = new User();
        user.setId(1L);

        Exercise exercise1 = new Exercise(
                "Push-Ups",
                "Chest bodyweight push-ups",
                WorkoutType.STRENGTH,
                "NONE",
                "Chest",
                10,
                IntensityLevel.MODERATE,
                80
        );
        exercise1.setId(1L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(exerciseRepository.findAllById(anyIterable())).thenReturn(List.of(exercise1));

        // Generated duration = 10 min (600s); 30% = 180s (03:00). 120s should be rejected.
        String payload = """
                {
                  "userId": 1,
                  "workoutName": "Too Short For 10m Plan",
                  "goal": "MUSCLE_GAIN",
                  "workoutType": "STRENGTH",
                  "exerciseIds": [1],
                  "actualDurationMinutes": 2,
                  "durationSeconds": 120,
                  "completedExercises": 1,
                  "completedSets": 1
                }
                """;

        mockMvc.perform(post("/api/workout-history")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(containsString("at least 30% of the generated workout time (03:00 minimum)")));

        verify(workoutHistoryRepository, never()).save(any());
    }

    @Test
    void acceptsValidWorkoutMeeting30PercentDurationAndTracksSkippedExercises() throws Exception {
        User user = new User();
        user.setId(1L);
        user.setName("Test User");

        Exercise exercise1 = new Exercise(
                "Push-Ups",
                "Chest bodyweight push-ups",
                WorkoutType.STRENGTH,
                "NONE",
                "Chest",
                5,
                IntensityLevel.MODERATE,
                50
        );
        exercise1.setId(1L);

        Exercise exercise2 = new Exercise(
                "Lunges",
                "Alternating lunges",
                WorkoutType.STRENGTH,
                "NONE",
                "Legs",
                5,
                IntensityLevel.MODERATE,
                60
        );
        exercise2.setId(2L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(exerciseRepository.findAllById(anyIterable())).thenReturn(List.of(exercise1, exercise2));
        when(workoutRepository.save(any(Workout.class))).thenAnswer(invocation -> {
            Workout w = invocation.getArgument(0);
            w.setId(10L);
            return w;
        });
        when(workoutHistoryRepository.save(any(WorkoutHistory.class))).thenAnswer(invocation -> {
            WorkoutHistory h = invocation.getArgument(0);
            h.setId(20L);
            return h;
        });

        // Total generated = 10 min -> 30% = 180s.
        String payload = """
                {
                  "userId": 1,
                  "workoutName": "Strength Builder",
                  "goal": "MUSCLE_GAIN",
                  "workoutType": "STRENGTH",
                  "exerciseIds": [1, 2],
                  "actualDurationMinutes": 3,
                  "durationSeconds": 180,
                  "completedExercises": 1,
                  "completedSets": 1,
                  "skippedExercises": 1,
                  "skippedExerciseNames": ["Lunges"],
                  "anyExerciseSkipped": true,
                  "energyLevel": "HIGH",
                  "recoveryLevel": "HIGH",
                  "notes": "Felt solid"
                }
                """;

        mockMvc.perform(post("/api/workout-history")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(20))
                .andExpect(jsonPath("$.userId").value(1))
                .andExpect(jsonPath("$.workoutName").value("Strength Builder"))
                .andExpect(jsonPath("$.actualDurationMinutes").value(3))
                .andExpect(jsonPath("$.anyExerciseSkipped").value(true))
                .andExpect(jsonPath("$.notes").value("Felt solid | [Skipped 1: Lunges]"));
    }

    @Test
    void acceptsValidWorkoutWithCompletedSetsAndDerivesMinutesWhenOmitted() throws Exception {
        User user = new User();
        user.setId(1L);

        Exercise exercise = new Exercise(
                "Squats",
                "Bodyweight squats",
                WorkoutType.STRENGTH,
                "NONE",
                "Legs",
                5,
                IntensityLevel.MODERATE,
                60
        );
        exercise.setId(2L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(exerciseRepository.findAllById(anyIterable())).thenReturn(List.of(exercise));
        when(workoutRepository.save(any(Workout.class))).thenAnswer(invocation -> {
            Workout w = invocation.getArgument(0);
            w.setId(11L);
            return w;
        });
        when(workoutHistoryRepository.save(any(WorkoutHistory.class))).thenAnswer(invocation -> {
            WorkoutHistory h = invocation.getArgument(0);
            h.setId(21L);
            return h;
        });

        // Generated = 5 min -> 30% = 90s; sending 95s passes and derives 2 min.
        String payload = """
                {
                  "userId": 1,
                  "workoutName": "Leg Focus",
                  "goal": "MUSCLE_GAIN",
                  "workoutType": "STRENGTH",
                  "exerciseIds": [2],
                  "durationSeconds": 95,
                  "completedSets": 2
                }
                """;

        mockMvc.perform(post("/api/workout-history")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(21))
                .andExpect(jsonPath("$.actualDurationMinutes").value(2))
                .andExpect(jsonPath("$.anyExerciseSkipped").value(false));
    }
}
