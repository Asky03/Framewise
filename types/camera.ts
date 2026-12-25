import type { SensorFormat } from "./photography";

export type CameraCategory =
  | "mirrorless"
  | "dslr"
  | "compact"
  | "film"
  | "cinema";

export interface Sensor {
  format: SensorFormat;
  width: number;
  height: number;
  cropFactor: number;
  circleOfConfusion: number;
}

export interface Camera {
  id: string;
  brand: string;
  name: string;
  category: CameraCategory;
  sensor: SensorFormat;
  megapixels: number;
  mount: string;
  description: string;
  image?: string;
}

export interface Lens {
  id: string;
  brand: string;
  name: string;
  mount: string;
  focalLengthMin: number;
  focalLengthMax: number;
  maximumAperture: number;
  minimumAperture: number;
  type: "prime" | "zoom";
  description: string;
  image?: string;
}
