export interface PresetItem {
  name: string;
  width: number;
  height: number;
  targetKB?: number;
  desc?: string;
  isCircular?: boolean;
}

export interface PresetGroup {
  group: string;
  items: PresetItem[];
}

export interface Preset {
  name: string;
  width: number;
  height: number;
  targetKB: number;
  desc: string;
}