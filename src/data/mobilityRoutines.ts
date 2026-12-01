import type { MobilityRoutine, MobilityRoutineExercise } from "../types/mobility";

function repetitions(exerciseId: string, block: string, count: number, estimatedSeconds: number, perSide = false): MobilityRoutineExercise {
  return {
    exerciseId, block, sets: perSide ? 2 : 1,
    target: { kind: "repetitions", repetitions: count, perSide },
    restSeconds: { minimum: 0, maximum: 0 }, estimatedSeconds,
  };
}

function duration(exerciseId: string, block: string, seconds: number, perSide = false): MobilityRoutineExercise {
  return {
    exerciseId, block, sets: perSide ? 2 : 1,
    target: { kind: "duration", durationSeconds: seconds, perSide },
    restSeconds: { minimum: 0, maximum: 0 },
    estimatedSeconds: seconds * (perSide ? 2 : 1) + 10,
  };
}

export const mobilityRoutines: MobilityRoutine[] = [
  {
    id: "activation", name: "Activación general",
    description: "Respiración y control postural para empezar a moverte sin prisas.",
    blocks: [{ id: "activation", title: "Activación general", note: "Respiración y control postural" }],
    exercises: [
      duration("mobility_diaphragmatic_breathing", "activation", 60),
      repetitions("mobility_supine_pelvic_tilts", "activation", 10, 50),
      repetitions("mobility_cat_cow", "activation", 8, 50),
      repetitions("mobility_chin_tucks", "activation", 10, 50),
      { ...repetitions("mobility_shoulder_circles", "activation", 8, 60), target: { kind: "repetitions", repetitions: 8, note: "8 círculos en cada sentido" } },
    ],
  },
  {
    id: "thoracic", name: "Movilidad torácica y escapular",
    description: "Movimientos de pecho y hombros con control del tronco.",
    blocks: [{ id: "thoracic", title: "Movilidad torácica y escapular", note: "Mueve el pecho sin compensar con la cintura" }],
    exercises: [
      repetitions("mobility_open_book", "thoracic", 8, 90, true),
      repetitions("mobility_quadruped_thoracic_rotation", "thoracic", 8, 90, true),
      repetitions("mobility_wall_angels", "thoracic", 8, 50),
    ],
  },
  {
    id: "hip", name: "Movilidad de cadera",
    description: "Rotaciones y movimientos de cadera adaptados a tu recorrido cómodo.",
    blocks: [{ id: "hip", title: "Movilidad de cadera", note: "Adapta los ángulos y el recorrido" }],
    exercises: [
      repetitions("mobility_90_90_hip_switch", "hip", 8, 90, true),
      repetitions("mobility_90_90_forward_lean", "hip", 8, 90, true),
      repetitions("mobility_adductor_rock_back", "hip", 8, 90, true),
      repetitions("mobility_seated_hip_internal_rotation", "hip", 8, 90, true),
      duration("mobility_half_kneeling_hip_flexor_stretch", "hip", 30, true),
      repetitions("mobility_90_90_external_rotation", "hip", 8, 90, true),
      repetitions("mobility_supine_windshield_wipers", "hip", 8, 90, true),
    ],
  },
  {
    id: "posterior", name: "Cadena posterior y movilidad general",
    description: "Movilidad y estiramientos de glúteos, muslos y tronco sin forzar.",
    blocks: [{ id: "posterior", title: "Cadena posterior y movilidad general", note: "Movimiento y estiramientos sin forzar" }],
    exercises: [
      duration("mobility_figure_four_stretch", "posterior", 30, true),
      duration("mobility_supine_hamstring_towel_stretch", "posterior", 30, true),
      repetitions("mobility_rocking_back", "posterior", 8, 50),
      duration("mobility_modified_child_pose", "posterior", 30),
      { ...repetitions("mobility_pigeon_lean", "posterior", 10, 160, true), holdSeconds: 30 },
    ],
  },
  {
    id: "lumbar", name: "Movilidad lumbar",
    description: "Cuatro ejercicios de movilidad y activación. Unos 6 minutos orientativos, sin límite automático.",
    blocks: [{ id: "lumbar", title: "Movilidad y control lumbar", note: "Recorridos cómodos y cambios de lado sin prisa" }],
    exercises: [
      { ...duration("mobility_lumbar_quadruped_hip_rotations", "lumbar", 60), estimatedSeconds: 60 },
      repetitions("mobility_lumbar_supine_spinal_twist", "lumbar", 8, 100, true),
      repetitions("mobility_lumbar_figure_four_glute_bridge", "lumbar", 8, 100, true),
      repetitions("mobility_lumbar_prone_leg_crossover", "lumbar", 8, 100, true),
    ],
  },
];
