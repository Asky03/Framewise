import { focusText } from "../../lib/optics/fieldFocus";
import { formats } from "../../lib/optics/studio";
import { short, type Shot } from "../../lib/optics/field";

export type Frame = { id: number; shot: Shot; png: string };
type Props = {
  frames: Frame[];
  selected: number | null;
  pick: (item: Frame) => void;
  restore: (item: Frame) => void;
  remove: (item: Frame) => void;
};
export function ContactSheet({ frames, selected, pick, restore, remove }: Props) {
  return (
    <section className="fw-field-sheet" aria-label="Saved shots">
      <div className="fw-field-line">
        <h2>Contact sheet</h2><span>{frames.length} / 6</span>
      </div>
      <p>Saved until you reload. Choose a shot to compare it with the live view.</p>
      <div className="fw-field-roll">
        {frames.map(frame => (
          <article key={frame.id}>
            <button type="button" aria-pressed={selected === frame.id} onClick={() => pick(frame)}>
              <span className="fw-field-thumb" aria-hidden="true" style={{ backgroundImage: "url(" + frame.png + ")" }} />
              <span>{frame.shot.scene} · {frame.id}</span>
              <span>{short(frame.shot)}</span>
              <span>{formats[frame.shot.sensor].label} · {focusText(frame.shot)}</span>
            </button>
            <div className="fw-field-line">
              <button type="button" onClick={() => restore(frame)} aria-label={"Restore shot " + frame.id}>Restore</button>
              <a download={"framewise-" + frame.id + ".png"} href={frame.png} aria-label={"Download shot " + frame.id}>PNG</a>
              <button type="button" onClick={() => remove(frame)} aria-label={"Remove shot " + frame.id}>Remove</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
