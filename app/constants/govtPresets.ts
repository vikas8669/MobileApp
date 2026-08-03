import { PresetGroup } from "@/app/types/preset"

export const GOVT_PRESETS: PresetGroup[] = [
  {
    group: "Passport & Identity",
    items: [
      {
        name: "SSC/UPSC Photo",
        width: 200,
        height: 230,
        targetKB: 50,
        desc: "Common Govt Exam size",
      },
      {
        name: "Standard (3.5x4.5cm)",
        width: 413,
        height: 531,
        targetKB: 100,
        desc: "Passport/Aadhaar",
      },
    ],
  },

  {
    group: "Railways",
    items: [
      {
        name: "Railway Photo",
        width: 240,
        height: 320,
        targetKB: 50,
        desc: "RRB/RRC Exam",
      },
    ],
  },
];