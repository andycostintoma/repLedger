-- name: ListExercises :many
SELECT id, name, primary_muscle, family_id, equipment
FROM exercises
ORDER BY lower(name), id;

-- name: ListExerciseMuscleCoefficients :many
SELECT exercise_id, muscle, coefficient::float8 AS coefficient
FROM exercise_muscle_coefficients
ORDER BY exercise_id, muscle;

-- name: ListCoefficientsForExercise :many
SELECT muscle, coefficient::float8 AS coefficient
FROM exercise_muscle_coefficients
WHERE exercise_id = $1
ORDER BY muscle;

-- name: InsertExercise :exec
INSERT INTO exercises (id, name, primary_muscle, family_id, equipment)
VALUES ($1, $2, $3, $4, $5);

-- name: UpdateExerciseName :exec
UPDATE exercises
SET name = $2
WHERE id = $1;

-- name: UpdateExercisePrimaryAndFamily :exec
UPDATE exercises
SET primary_muscle = $2, family_id = $3
WHERE id = $1;

-- name: DeleteExerciseMuscleCoefficients :exec
DELETE FROM exercise_muscle_coefficients
WHERE exercise_id = $1;

-- name: InsertExerciseMuscleCoefficient :exec
INSERT INTO exercise_muscle_coefficients (exercise_id, muscle, coefficient)
VALUES ($1, $2, $3)
ON CONFLICT (exercise_id, muscle)
DO UPDATE SET coefficient = EXCLUDED.coefficient;
