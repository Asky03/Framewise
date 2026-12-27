import records from "./imageCredits.json";

export type ImageCredit = {
  id: string;
  file: string;
  title: string;
  usage: string;
  kind: "generated" | "procedural" | "original" | "licensed";
  credit: string;
  source: string;
  sourceLabel: string;
  rights: string;
  edits: string;
  width: number;
  height: number;
  sha256: string;
  licenseUrl?: string;
  redistribution?: "reviewed";
};

export const imageCredits: readonly ImageCredit[] = records as ImageCredit[];
export function imagePath(id: string) {
  const asset = imageCredits.find((record) => record.id === id);
  if (!asset) throw new Error("Unknown image: " + id);
  return asset.file.slice("public".length);
}
