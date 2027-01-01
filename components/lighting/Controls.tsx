import { sensors, focusSteps, focusText, fieldFocus } from "../../lib/optics/fieldFocus";
import { formats } from "../../lib/optics/studio";
import { Dial } from "../studio/Dial";
import { bearing } from "../../lib/optics/daylight";
import { apertures, sensitivities, skies, speeds, studioLights, type Shot } from "../../lib/optics/field";

type Props = { s: Shot; change: (partial: Partial<Shot>) => void; auto: boolean; toggle: () => void };
export function Controls({ s, change, auto, toggle }: Props) {
  const focus = fieldFocus(s);
  const distances = focusSteps[s.scene];
  const lake = s.scene === "Lake";
  const choices: Record<string, Partial<Shot>> = lake ? skies : studioLights;
  const zoom = lake ? [35, 40, 45, 50, 55, 60, 70] : [50, 55, 60, 65, 70];
  const percent = (name: string, key: "rain" | "fog" | "clouds" | "fill" | "power") =>
    <Dial name={name} position={s[key] / 5} count={21} display={s[key] + "%"} limits={["0%", "100%"]}
      change={i => change({ [key]: i * 5 })} />;
  return (
    <section className="fw-controls fw-field-controls" aria-label="Shooting controls">
      <div className="fw-presets" role="group" aria-label={lake ? "Weather presets" : "Light presets"}>
        {Object.entries(choices).map(([name, values]) =>
          <button key={name} type="button" onClick={() => change(values)}
            aria-pressed={Object.entries(values).every(([k, v]) => s[k as keyof Shot] === v)}>{name}</button>)}
      </div>
      <div className="fw-field-section"><h2>{lake ? "Daylight" : "Studio light"}</h2></div>
      <Dial name={lake ? "Sun height" : "Light height"} position={s.elevation - 5} count={76}
        display={s.elevation + "°"} limits={["5°", "80°"]} change={i => change({ elevation: 5 + i })} />
      <Dial name={lake ? "Sun direction" : "Light direction"} position={s.direction + 85} count={171}
        display={bearing(s.direction)} limits={["Left", "Right"]} change={i => change({ direction: i - 85 })} />
      {lake ? <>{percent("Cloud cover", "clouds")}{percent("Mist", "fog")}{percent("Rain", "rain")}</>
        : <>{percent("Light power", "power")}{percent("Fill light", "fill")}</>}
      <div className="fw-field-section">
        <h2>Camera</h2>
        <button type="button" aria-pressed={auto} onClick={toggle}>Auto ISO</button>
      </div>
      <label className="fw-format">
        Camera
        <select value={s.sensor} onChange={e => {
          const sensor = sensors.find(key => key === e.currentTarget.value);
          if (sensor) change({ sensor });
        }}>
          {sensors.map(key => <option key={key} value={key}>{formats[key].label}</option>)}
        </select>
      </label>
      <Dial name="Focus distance" display={focusText(s)} position={distances.indexOf(s.focus)}
        count={distances.length} limits={[distances[0] + " m", distances[distances.length - 1] + " m"]}
        change={i => change({ focus: distances[i] })} />
      <div className="fw-field-focus">
        <button type="button" onClick={() => change({ focus: focus.near.distance })}
          aria-pressed={s.focus === focus.near.distance}>{focus.near.name} · {focus.near.distance} m</button>
        <button type="button" onClick={() => change({ focus: focus.far.distance })}
          aria-pressed={s.focus === focus.far.distance}>{focus.far.name} · {focus.far.distance} m</button>
      </div>
      <Dial name="Shutter speed" display={"1/" + s.speed + " s"} position={speeds.indexOf(s.speed)}
        count={speeds.length} limits={["1/2 s", "1/2000 s"]} change={i => change({ speed: speeds[i] })} />
      <Dial name="Aperture" display={"f/" + s.aperture} position={apertures.indexOf(s.aperture)}
        count={apertures.length} limits={["f/2", "f/16"]} change={i => change({ aperture: apertures[i] })} />
      {auto ? <div className="fw-field-iso"><span>ISO</span><strong>{s.iso}</strong></div> :
        <Dial name="ISO" display={String(s.iso)} position={sensitivities.indexOf(s.iso)}
          count={sensitivities.length} limits={["100", "6400"]} change={i => change({ iso: sensitivities[i] })} />}
      <Dial name="White balance" display={s.kelvin + " K"} position={(s.kelvin - 2800) / 200}
        count={27} limits={["Cool", "Warm"]} change={i => change({ kelvin: 2800 + 200 * i })} />
      <Dial name="Framing" display={s.zoom + " mm eq."} position={zoom.indexOf(s.zoom)}
        count={zoom.length} limits={["Wide", "Tight"]} change={i => change({ zoom: zoom[i] })} />
    </section>
  );
}
