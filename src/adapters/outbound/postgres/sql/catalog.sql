-- name: ListMuscleGroups :many
SELECT id, name, sort_order
FROM muscle_groups
ORDER BY sort_order;

-- name: ListExerciseFamilies :many
SELECT id, name, category
FROM exercise_families
ORDER BY name;

-- name: ListExerciseFamilyCoefficients :many
SELECT family_id, muscle, coefficient::float8 AS coefficient
FROM exercise_family_coefficients
ORDER BY family_id, muscle;

-- name: ListAllWorkoutTemplateExercises :many
SELECT id, template_id, exercise_id, position, programmed_sets, method, target_rep_range
FROM workout_template_exercises
ORDER BY template_id, position;

-- name: ListAllLoggedSets :many
SELECT session_id, template_exercise_id, set_index, load_text, reps, notes, pain
FROM logged_sets
ORDER BY session_id, template_exercise_id, set_index;
