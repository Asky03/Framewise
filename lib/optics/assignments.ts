import { meter, streak, type Shot } from "./field";
import { fieldFocus } from "./fieldFocus";

export const assignments = [
  { title: "Isolate the hiker", scene: "Lake", brief: "Keep the face sharp and soften the cabin. Aim for a balanced exposure.",
    hint: "Choose Midday, tap Hiker and try 1/500 s at f/2 with Auto ISO." },
  { title: "Hold both in focus", scene: "Lake", brief: "Keep the hiker and cabin sharp in the same shot. Balance the exposure.",
    hint: "Try Midday, 35 mm eq., focus at 6 m and f/8. Use 1/30 s and Auto ISO." },
  { title: "Freeze the rain", scene: "Lake", brief: "Show rain with trails no longer than 6 px. Keep the hiker sharp and the exposure balanced.",
    hint: "Choose Rain, focus on the hiker and try 1/500 s at f/2 with Auto ISO." },
  { title: "Light the glass", scene: "Lens", brief: "Light the lens from the right. Keep the glass sharp and the barrel soft. Balance the exposure.",
    hint: "Select Right, tap Glass and try 1/250 s at f/2.8 with Auto ISO." },
] as const;
export type Assignment = typeof assignments[number];
export function evaluate(task: Assignment, shot: Shot) {
  const focus = fieldFocus(shot);
  const test = (label: string, pass: boolean) => ({ label, pass });
  const checks = [test("Correct scene", shot.scene === task.scene)];
  if (shot.scene !== task.scene) return checks;
  if (task.title === "Light the glass") {
    checks.push(test("Light from the right", shot.direction >= 45 && shot.power >= 50 && shot.fill <= 40),
      test("Glass sharp", focus.nearSharp), test("Barrel soft", !focus.farSharp));
  } else {
    checks.push(test("Hiker sharp", focus.nearSharp));
    if (task.title === "Isolate the hiker") checks.push(test("Cabin soft", !focus.farSharp));
    if (task.title === "Hold both in focus") checks.push(test("Cabin sharp", focus.farSharp));
    if (task.title === "Freeze the rain") checks.push(test("Rain visible", shot.rain >= 30), test("Trails at most 6 px", streak(shot) <= 6));
  }
  checks.push(test("Within 0.5 EV of the reference", Math.abs(meter(shot)) <= .5));
  return checks;
}
