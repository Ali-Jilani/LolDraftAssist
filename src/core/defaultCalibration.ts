import type { Calibration } from "../shared/types";

export function defaultCalibration(): Calibration {
  return {
    captureWidth: 1920,
    captureHeight: 1080,
    regions: [
      { id: "assigned-role", type: "ASSIGNED_ROLE", label: "Assigned role", x: 0.43, y: 0.08, width: 0.14, height: 0.04 },
      { id: "ally-1", type: "ALLY_SLOT", slotIndex: 0, label: "Ally 1", x: 0.05, y: 0.18, width: 0.14, height: 0.05 },
      { id: "ally-2", type: "ALLY_SLOT", slotIndex: 1, label: "Ally 2", x: 0.05, y: 0.29, width: 0.14, height: 0.05 },
      { id: "ally-3", type: "ALLY_SLOT", slotIndex: 2, label: "Ally 3", x: 0.05, y: 0.4, width: 0.14, height: 0.05 },
      { id: "ally-4", type: "ALLY_SLOT", slotIndex: 3, label: "Ally 4", x: 0.05, y: 0.51, width: 0.14, height: 0.05 },
      { id: "ally-5", type: "ALLY_SLOT", slotIndex: 4, label: "Ally 5", x: 0.05, y: 0.62, width: 0.14, height: 0.05 },
      { id: "enemy-1", type: "ENEMY_SLOT", slotIndex: 0, label: "Enemy 1", x: 0.81, y: 0.18, width: 0.14, height: 0.05 },
      { id: "enemy-2", type: "ENEMY_SLOT", slotIndex: 1, label: "Enemy 2", x: 0.81, y: 0.29, width: 0.14, height: 0.05 },
      { id: "enemy-3", type: "ENEMY_SLOT", slotIndex: 2, label: "Enemy 3", x: 0.81, y: 0.4, width: 0.14, height: 0.05 },
      { id: "enemy-4", type: "ENEMY_SLOT", slotIndex: 3, label: "Enemy 4", x: 0.81, y: 0.51, width: 0.14, height: 0.05 },
      { id: "enemy-5", type: "ENEMY_SLOT", slotIndex: 4, label: "Enemy 5", x: 0.81, y: 0.62, width: 0.14, height: 0.05 }
    ]
  };
}
