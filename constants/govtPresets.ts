import { PresetGroup } from "@/types/preset";

export const GOVT_PRESETS: PresetGroup[] = [
  { 
    group: 'Passport & Identity', 
    items: [
      { name: 'SSC/UPSC Photo', width: 200, height: 230, targetKB: 50, desc: 'Common Govt Exam size' },
      { name: 'Standard (3.5x4.5cm)', width: 413, height: 531, targetKB: 100, desc: 'Passport/Aadhaar' },
      { name: 'IBPS Photo', width: 300, height: 300, targetKB: 50, desc: 'Banking Exams' },
      { name: 'Digital (2x2 inch)', width: 600, height: 600, targetKB: 200, desc: 'US Visa / Digital ID' },
    ]
  },
  { 
    group: 'Signatures & Thumb', 
    items: [
      { name: 'SSC Signature', width: 140, height: 60, targetKB: 20, desc: 'Small horizontal' },
      { name: 'IBPS Signature', width: 300, height: 80, targetKB: 20, desc: 'Wide signature' },
      { name: 'Thumb Impression', width: 140, height: 60, targetKB: 50, desc: 'Left/Right Thumb' },
    ]
  },
  {
    group: 'Railways (RRB)',
    items: [
      { name: 'Railway Photo', width: 240, height: 320, targetKB: 50, desc: 'RRB/RRC Exam' },
      { name: 'Railway Signature', width: 140, height: 60, targetKB: 40, desc: 'Black ink, running hand' },
    ]
  },
  { 
    group: 'Social & Web', 
    items: [
      { name: 'Instagram Square', width: 1080, height: 1080, desc: '1:1 Ratio' },
      { name: 'Twitter Header', width: 1500, height: 500, desc: '3:1 Ratio' },
      { name: 'Social Media DP', width: 1000, height: 1000, desc: 'Circular DP / Profile', isCircular: true },
    ]
  }
];

export const PRINT_LAYOUTS = [
  { name: '8 Copies', count: 8 },
  { name: '16 Copies', count: 16 },
  { name: '32 Copies', count: 32 },
  { name: '52 Copies', count: 52 },
];