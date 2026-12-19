-- name: GetTodaySession :one
SELECT s.id, s.template_id, COALESCE(w.name, s.template_id) AS name, s.training_date, s.status
FROM sessions s
JOIN mesocycles m ON m.id = s.mesocycle_id
LEFT JOIN workout_templates w ON w.id = s.template_id
WHERE m.status = 'current' AND s.status <> 'completed'
ORDER BY COALESCE(s.week_number, 999), COALESCE(s.day_number, 999), COALESCE(s.training_date, '9999-12-31'), s.created_at, s.id
LIMIT 1;

-- name: ListPlannedExercises :many
SELECT te.id AS template_exercise_id, e.id AS exercise_id, e.name, e.primary_muscle, e.equipment, te.method, te.programmed_sets, te.target_rep_range
FROM workout_template_exercises te
JOIN exercises e ON e.id = te.exercise_id
WHERE te.template_id = $1
ORDER BY te.position;

-- name: ListLoggedSetsBySession :many
SELECT template_exercise_id, set_index, load_text, reps, notes, pain
FROM logged_sets
WHERE session_id = $1
ORDER BY template_exercise_id, set_index;

-- name: ListExerciseFeedbackBySession :many
SELECT template_exercise_id, pain_after, notes
FROM exercise_feedback
WHERE session_id = $1;

-- name: ListMuscleFeedbackBySession :many
SELECT muscle, soreness, pump, workload, notes
FROM muscle_feedback
WHERE session_id = $1;

-- name: ListSuggestionsBySession :many
SELECT muscle, suggestion, status
FROM next_session_suggestions
WHERE session_id = $1
ORDER BY muscle;

-- name: UpsertLoggedSet :exec
INSERT INTO logged_sets (id, session_id, template_exercise_id, set_index, load_text, reps, notes, pain)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
ON CONFLICT (session_id, template_exercise_id, set_index)
DO UPDATE SET load_text = EXCLUDED.load_text, reps = EXCLUDED.reps, notes = EXCLUDED.notes, pain = EXCLUDED.pain;

-- name: MarkSessionInProgress :exec
UPDATE sessions
SET status = 'in-progress', updated_at = now()
WHERE id = $1 AND status = 'planned';

-- name: UpsertExerciseFeedback :exec
INSERT INTO exercise_feedback (id, session_id, template_exercise_id, pain_after, notes, updated_at)
VALUES ($1, $2, $3, $4, $5, now())
ON CONFLICT (session_id, template_exercise_id)
DO UPDATE SET pain_after = EXCLUDED.pain_after, notes = EXCLUDED.notes, updated_at = now();

-- name: GetTemplateExercisePrimary :one
SELECT e.name, e.primary_muscle
FROM workout_template_exercises te
JOIN exercises e ON e.id = te.exercise_id
WHERE te.id = $1;

-- name: UpsertMuscleFeedback :exec
INSERT INTO muscle_feedback (id, session_id, muscle, soreness, pump, workload, notes, updated_at)
VALUES ($1, $2, $3, $4, $5, $6, $7, now())
ON CONFLICT (session_id, muscle)
DO UPDATE SET soreness = EXCLUDED.soreness, pump = EXCLUDED.pump, workload = EXCLUDED.workload, notes = EXCLUDED.notes, updated_at = now();

-- name: UpsertSuggestion :exec
INSERT INTO next_session_suggestions (id, session_id, muscle, suggestion, status, updated_at)
VALUES ($1, $2, $3, $4, $5, now())
ON CONFLICT (session_id, muscle)
DO UPDATE SET suggestion = EXCLUDED.suggestion, status = EXCLUDED.status, updated_at = now();

-- name: FinishWorkout :exec
UPDATE sessions
SET status = 'completed', training_date = CURRENT_DATE, updated_at = now()
WHERE id = $1;
