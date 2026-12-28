import { useEffect, useRef, useState } from "react";
import { imagePath } from "../../data/images";
import { cabin, clamp, optics, type Settings } from "../../lib/optics/studio";

// Orthographic projection of the shooting setup. This is an inspection camera,
// independent of the camera that takes the photograph.
function draw(canvas: HTMLCanvasElement, s: Settings, bearing: number, tilt: number, figure: HTMLImageElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.clientWidth) return;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
  if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
  ctx.resetTransform();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(dpr, dpr);
  const r = bearing * Math.PI / 180;
  const t = tilt * Math.PI / 180;
  const unit = Math.min(w / 17, h / 13.5);
  const project = (x: number, y: number, z: number): [number, number] => [
    w / 2 + (x * Math.cos(r) + (z - 6) * Math.sin(r)) * unit,
    h * 0.56 + ((x * Math.sin(r) - (z - 6) * Math.cos(r)) * Math.sin(t) - y * Math.cos(t)) * unit,
  ];
  type Point = [number, number, number];
  const path = (points: Point[], fill: string, stroke: string) => {
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...project(...p));
    if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
    ctx.strokeStyle = stroke;
    ctx.stroke();
  };
  const { fov, near, far } = optics(s);
  const range = Math.min(far, cabin);
  const cone = Math.tan(fov * Math.PI / 360);
  const direction = Math.tan(s.angle * Math.PI / 180);
  const boundary = (length: number, side: number) => clamp(length * (direction + side * cone), -4.5, 4.5);
  path([[-4.5,0,0],[4.5,0,0],[4.5,0,12],[-4.5,0,12]], "#202120", "#51524e");
  for (let i = -4; i <= 4; i++) path([[i,0,0],[i,0,12]], "", "#343532");
  for (let i = 1; i < 12; i++) path([[-4.5,0,i],[4.5,0,i]], "", "#343532");
  path([[0,0,0],[boundary(12,-1),0,12],[boundary(12,1),0,12]], "#b5c6d425", "#93999d");
  path([[-4,0,near],[4,0,near],[4,0,range],[-4,0,range]], "#d8e8cf30", "#c9dbb9");
  path([[-3,0,s.focus],[3,0,s.focus],[3,2.3,s.focus],[-3,2.3,s.focus]], "#fef4df22", "#fff8e4");
  const [x, y] = project(0, 0, s.subject);
  if (figure.naturalWidth) {
    const height = unit * 1.72 * Math.cos(t);
    ctx.drawImage(figure, x - height / 3, y - height, height * 2 / 3, height);
  }
  const [cx, cy] = project(0,s.height,0);
  for (const n of [-0.48,0,0.48]) path([[0,s.height,0],[n,0,0.45]], "", "#dadbd9");
  ctx.fillStyle = "#eeeae1";
  ctx.fillRect(cx - 0.34 * unit, cy - 0.24 * unit, unit * 0.68, unit * 0.48);
  ctx.fillStyle = "#282a27";
  ctx.beginPath(); ctx.arc(cx, cy, unit * 0.17, 0, 2*Math.PI); ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = "#faf9f5";
  ctx.font = "13px Arial";
  ctx.fillText("Camera", cx, cy - 0.5 * unit);
  const [bx,by] = project(0,0,12);
  ctx.fillText("Cabin · 12 m", clamp(bx, 52, w - 52), by - 12);
}

export function Orbit({ s }: { s: Settings }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const origin = useRef({ x: 0, y: 0, bearing: 0, tilt: 0 });
  const [angle, setAngle] = useState({ bearing: 65, tilt: 29 });
  const [picture, setPicture] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    const image = new Image();
    image.onload = () => setPicture(image);
    image.src = imagePath("hiker");
    return () => { image.onload = null; };
  }, []);
  useEffect(() => {
    const element = canvas.current;
    if (!element || !picture) return;
    const paint = () => draw(element, s, angle.bearing, angle.tilt, picture);
    const observer = new ResizeObserver(paint);
    observer.observe(element);
    paint();
    return () => observer.disconnect();
  }, [s, angle, picture]);
  return (
    <div className="fw-orbit">
      <canvas ref={canvas} tabIndex={0} aria-label="3D camera setup. Drag or use arrow keys to rotate."
        onPointerDown={e => {
          origin.current = { x: e.clientX, y: e.clientY, ...angle };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={e => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const start = origin.current;
          setAngle({ bearing: start.bearing + (e.clientX - start.x) * 0.45,
            tilt: clamp(start.tilt - (e.clientY - start.y) * 0.3, 12, 76) });
        }}
        onKeyDown={e => {
          const arrows: Record<string, [number, number]> = {
            ArrowLeft: [-5,0], ArrowRight: [5,0], ArrowUp: [0,5], ArrowDown: [0,-5],
          };
          const change = arrows[e.key];
          if (!change) return;
          e.preventDefault();
          setAngle({ bearing: angle.bearing + change[0], tilt: clamp(angle.tilt + change[1], 12, 76) });
        }} />
      <div className="fw-orbit-tools">
        <button type="button" onClick={() => setAngle({ bearing: 90, tilt: 76 })}>Overhead</button>
        <button type="button" onClick={() => setAngle({ bearing: 65, tilt: 29 })}>Reset orbit</button>
      </div>
    </div>
  );
}
