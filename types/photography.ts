export type LearningLevel =
  | "beginner"
  | "intermediate"
  | "professional";

export type PhotographyGenre =
  | "portrait"
  | "landscape"
  | "street"
  | "wildlife"
  | "sports"
  | "macro"
  | "architecture"
  | "night";

export type SensorFormat =
  | "full-frame"
  | "aps-c"
  | "micro-four-thirds"
  | "medium-format";

export interface CameraSettings {
  aperture: number;
  shutterSpeed: number;
  iso: number;
  focalLength: number;
  focusDistance: number;
  subjectDistance: number;
  sensorFormat: SensorFormat;
}

export interface DepthOfFieldResult {
  hyperfocalDistance: number;
  nearLimit: number;
  farLimit: number;
  totalDepthOfField: number;
}

export interface PhotographyPreset {
  id: string;
  name: string;
  genre: PhotographyGenre;
  description: string;
  settings: CameraSettings;
}
