const containsAny = (value: string, ...needles: readonly string[]): boolean =>
  needles.some((needle) => value.includes(needle));

export const suggestExerciseFamilyId = (name: string, equipment: string): string | null => {
  const normalized = name.toLowerCase();
  const normalizedEquipment = equipment.toLowerCase();

  const checks: readonly [string, boolean][] = [
    ["hip_hinge", normalized.includes("belt squat") && containsAny(normalized, "rdl", "romanian")],
    ["supported_squat", normalized.includes("belt squat")],
    [
      "straight_leg_calf_raise",
      normalized.includes("pendulum") && containsAny(normalized, "calf", "raise"),
    ],
    ["supported_squat", normalized.includes("pendulum")],
    ["supported_squat", normalized.includes("hack squat") || normalized.includes("machine squat")],
    [
      "straight_leg_calf_raise",
      normalized.includes("leg press") && containsAny(normalized, "calf", "raise"),
    ],
    ["supported_squat", normalized.includes("leg press")],
    [
      "lunge_glute_focused",
      containsAny(normalized, "front foot", "long stride") ||
        (normalized.includes("glute") &&
          containsAny(normalized, "lunge", "split squat", "bulgarian")),
    ],
    ["lunge_quad_focused", containsAny(normalized, "lunge", "split squat", "bulgarian")],
    ["free_squat", normalized.includes("squat")],
    [
      "knee_extension",
      normalized.includes("leg extension") ||
        normalized.includes("sissy") ||
        normalized.includes("reverse nordic"),
    ],
    ["knee_flexion", containsAny(normalized, "leg curl", "hamstring curl", "nordic")],
    ["hip_hinge", containsAny(normalized, "rdl", "romanian", "good morning")],
    ["hip_hinge_from_floor", normalized.includes("deadlift")],
    ["hip_thrust", normalized.includes("hip thrust") || normalized.includes("bridge")],
    ["hip_abduction", normalized.includes("abduction")],
    [
      "bent_leg_calf_raise",
      (normalized.includes("seated") && normalized.includes("calf")) ||
        (normalized.includes("bent") && normalized.includes("calf")),
    ],
    ["straight_leg_calf_raise", normalized.includes("calf") || normalized.includes("calves")],
    [
      "loaded_spinal_flexion",
      containsAny(normalized, "crunch", "sit up", "situp", "leg raise", "knee raise"),
    ],
    ["shoulder_extension_pull", containsAny(normalized, "pullover", "lat prayer", "straight arm")],
    [
      "vertical_pull",
      containsAny(normalized, "pullup", "pull-up", "pulldown", "chinup", "chin-up"),
    ],
    ["high_row", containsAny(normalized, "face pull", "high row", "rear delt row")],
    ["flexion_row", normalized.includes("flexion row")],
    ["row", containsAny(normalized, "row", "t-bar", "tbar")],
    ["shrug", normalized.includes("shrug")],
    ["lateral_raise", containsAny(normalized, "lateral raise", "butterfly raise", "upright row")],
    ["rear_delt_fly", containsAny(normalized, "rear delt", "rear-delt", "reverse fly")],
    [
      "overhead_triceps_extension",
      containsAny(normalized, "overhead triceps", "oh extension", "skull"),
    ],
    ["triceps_pushdown", normalized.includes("pushdown")],
    ["brachioradialis_curl", normalized.includes("reverse curl")],
    [
      "brachialis_curl",
      containsAny(normalized, "hammer curl", "cross-body curl", "cross body curl", "neutral curl"),
    ],
    [
      "elbow_flexion",
      containsAny(normalized, "preacher", "bayesian", "incline curl") ||
        normalized.includes("curl"),
    ],
    ["wrist_extension", normalized.includes("wrist") && normalized.includes("extension")],
    ["wrist_flexion", normalized.includes("wrist")],
    ["neck_flexion", normalized.includes("neck") && normalized.includes("flex")],
    ["neck_extension", normalized.includes("neck") && normalized.includes("ext")],
    ["chest_fly", containsAny(normalized, "fly", "flye", "pec deck")],
    [
      "elbows_out_vertical_press",
      containsAny(
        normalized,
        "elbows out",
        "out elbows",
        "frontal plane",
        "frontal-plane",
        "butterfly press",
      ),
    ],
    [
      "vertical_press_fixed_path",
      normalized.includes("overhead press") || normalized.includes("shoulder press"),
    ],
    [
      "horizontal_press_free_path",
      containsAny(normalized, "bench", "press", "dip") &&
        (normalizedEquipment.includes("dumbbell") || normalizedEquipment.includes("cable")),
    ],
    ["horizontal_press_fixed_path", containsAny(normalized, "bench", "press", "dip")],
  ];

  for (const [id, ok] of checks) {
    if (ok) {
      return id;
    }
  }
  return null;
};
