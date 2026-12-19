-- name: ListTemplateMesocycles :many
SELECT id, name, category, frequency, gender, weeks, days_per_week
FROM template_mesocycles
ORDER BY lower(name), id;

-- name: ListMesocycles :many
SELECT id, name, status, weeks, days_per_week, started_at, completed_at, template_meso_id
FROM mesocycles
ORDER BY CASE status WHEN 'current' THEN 0 WHEN 'planned' THEN 1 ELSE 2 END, lower(name), id;

-- name: ListSessions :many
SELECT id, mesocycle_id, template_id, week_number, day_number, training_date, status, notes, source
FROM sessions
ORDER BY COALESCE(week_number, 999), COALESCE(day_number, 999), COALESCE(training_date, '9999-12-31'), id;

-- name: ListWorkoutTemplates :many
SELECT id, name, rotation_order
FROM workout_templates
ORDER BY rotation_order, id;

-- name: GetTemplateMesocycle :one
SELECT id, name, category, frequency, gender, weeks, days_per_week
FROM template_mesocycles
WHERE id = $1;

-- name: InsertMesocycle :exec
INSERT INTO mesocycles (id, name, status, weeks, days_per_week, started_at, completed_at, template_meso_id, updated_at)
VALUES (
  $1,
  $2,
  $3,
  $4,
  $5,
  CASE WHEN $3 = 'current' THEN CURRENT_DATE ELSE NULL END,
  CASE WHEN $3 = 'completed' THEN CURRENT_DATE ELSE NULL END,
  $6,
  now()
);

-- name: InsertSession :exec
INSERT INTO sessions (id, mesocycle_id, template_id, week_number, day_number, training_date, status, notes, source, created_at, updated_at)
VALUES ($1, $2, $3, $4, $5, NULL, 'planned', NULL, 'generated', now(), now());

-- name: InsertTemplateMesocycle :exec
INSERT INTO template_mesocycles (id, name, category, frequency, gender, weeks, days_per_week, updated_at)
VALUES ($1, $2, $3, $4, $5, $6, $7, now());
