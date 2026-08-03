export interface EditorState {
  imageUri: string | null;

  scale: number;
  rotation: number;

  translateX: number;
  translateY: number;

  background: string;

  width: number;
  height: number;
}

export interface Preset {
  id: string;
  name: string;

  width: number;
  height: number;

  unit: "mm" | "px";
}