export const exercises = {
  thirds: {
    name: "Rule of thirds", image: "cyclist", alt: "Cyclist riding toward the right",
    title: "Give the rider room to move.",
    prompt: "Move the rider’s face to the upper-left intersection. Notice the space ahead of the bicycle.",
    hint: "The grid divides the frame into nine parts. A third is a starting point, not a requirement.",
    anchor: [28, 57], target: [100 / 3, 100 / 3], zoom: 1.8,
  },
  frame: {
    name: "Frame within a frame", image: "valley", alt: "Mountains seen through a lens opening",
    title: "Look through the opening.",
    prompt: "Move the mountain peak into the circular opening. The lens rim becomes a foreground frame.",
    hint: "Try the same idea with a doorway or a window. The lens here is a simulated foreground layer.",
    anchor: [58, 27], target: [50, 50], zoom: 1.9,
  },
  lines: {
    name: "Leading lines", image: "valley", alt: "A shoreline leading to a cabin",
    title: "Follow the shoreline.",
    prompt: "Move the cabin toward the right side. Keep the shoreline visible so it leads your eye to the building.",
    hint: "A road, a fence or a shoreline can give the viewer a path through a picture.",
    anchor: [89, 65], target: [86, 60], zoom: 1.32,
  },
  space: {
    name: "Negative space", image: "portrait", alt: "Photographer facing the open sea",
    title: "Leave space in front of the gaze.",
    prompt: "Move the photographer’s eye to the right third. Compare the open sky on the left with a tighter crop.",
    hint: "Empty space can suggest a direction, a mood or a sense of scale.",
    anchor: [66, 32], target: [67, 35], zoom: 1.25,
  },
  symmetry: {
    name: "Symmetry", image: "lens", alt: "A circular lens seen from the front",
    title: "Find the centre.",
    prompt: "Line up the aperture opening with the centre of the viewfinder. Check the space on each side.",
    hint: "Centred framing can work better than thirds when the subject is balanced around an axis.",
    anchor: [49, 49], target: [50, 50], zoom: 1.25,
  },
} as const;
export type Exercise = keyof typeof exercises;
export type Crop = { x: number; y: number; zoom: number };
export const original: Crop = { x: 0, y: 0, zoom: 1 };
export const limit = (z: number) => (z - 1) * 50;
export const clampShift = (v: number, z: number) => Math.max(-limit(z), Math.min(limit(z), v));
export const project = (p: number, offset: number, z: number) => 50 + (p - 50) * z + offset;
export function suggestion(key: Exercise): Crop {
  const { target, anchor, zoom } = exercises[key];
  return {
    x: clampShift(target[0] - project(anchor[0], 0, zoom), zoom),
    y: clampShift(target[1] - project(anchor[1], 0, zoom), zoom),
    zoom,
  };
}
