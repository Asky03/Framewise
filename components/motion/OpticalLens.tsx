"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "../../hooks/useReducedMotion";

gsap.registerPlugin(useGSAP);

const apertures = [1.4, 1.8, 2.8, 4, 5.6, 8, 11, 16];

export default function OpticalLens() {
  const root = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(2);
  const reducedMotion = useReducedMotion();

  const aperture = apertures[index];
  const opening = 48 / Math.sqrt(aperture / 1.4);

  const { contextSafe } = useGSAP(() => {
    if (reducedMotion) return;

    gsap.from(".fw-lens-body", {
      opacity: 0,
      scale: 0.88,
      rotation: -12,
      duration: 1.4,
      ease: "power3.out",
    });
  }, {
    scope: root,
    dependencies: [reducedMotion],
    revertOnUpdate: true,
  });

  const move = contextSafe((x: number, y: number) => {
    if (reducedMotion || !glass.current) return;

    gsap.to(glass.current, {
      rotateX: -y * 9,
      rotateY: x * 9,
      duration: 0.65,
      ease: "power3.out",
      overwrite: "auto",
    });
  });

  return (
    <div
      ref={root}
      className="fw-optical"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;

        const rect = event.currentTarget.getBoundingClientRect();

        move(
          (event.clientX - rect.left) / rect.width * 2 - 1,
          (event.clientY - rect.top) / rect.height * 2 - 1
        );
      }}
      onPointerLeave={() => move(0, 0)}
    >
      <div className="fw-lens-body" ref={glass}>
        <svg
          viewBox="0 0 400 400"
          role="img"
          aria-label={`Interactive lens aperture f/${aperture}`}
        >
          <defs>
            <radialGradient id="fwGlass">
              <stop offset="0%" stopColor="#080a0e" />
              <stop offset="38%" stopColor="#1b3045" />
              <stop offset="55%" stopColor="#53677e" />
              <stop offset="60%" stopColor="#101820" />
              <stop offset="100%" stopColor="#08090b" />
            </radialGradient>

            <linearGradient id="fwMetal">
              <stop stopColor="#393939" />
              <stop offset="50%" stopColor="#101010" />
              <stop offset="100%" stopColor="#333333" />
            </linearGradient>
          </defs>

          {[190, 181, 170, 158].map((radius) => (
            <circle
              key={radius}
              cx="200"
              cy="200"
              r={radius}
              fill="url(#fwMetal)"
              stroke="#505050"
            />
          ))}

          {Array.from({ length: 120 }, (_, i) => (
            <line
              key={i}
              x1="200"
              y1="12"
              x2="200"
              y2="23"
              stroke="#666"
              strokeWidth="1.5"
              transform={`rotate(${i * 3} 200 200)`}
            />
          ))}

          <circle
            cx="200"
            cy="200"
            r="140"
            fill="url(#fwGlass)"
            stroke="#646464"
          />

          <circle
            cx="200"
            cy="200"
            r="108"
            fill="none"
            stroke="#708bb1"
            opacity=".45"
            strokeWidth="3"
          />

          <g transform="translate(200 200)">
            {Array.from({ length: 9 }, (_, i) => (
              <path
                key={i}
                d={`M 0 -94 Q 76 -82 94 0 L ${opening} 0 L 0 ${-opening} Z`}
                fill="#34383e"
                stroke="#565b62"
                strokeWidth="0.8"
                transform={`rotate(${i * 40})`}
              />
            ))}

            <circle r={opening} fill="#050608" />
          </g>

          <ellipse
            cx="151"
            cy="130"
            rx="45"
            ry="13"
            fill="#9db9e1"
            opacity=".19"
            transform="rotate(-35 151 130)"
          />

          <text
            x="200"
            y="52"
            fill="#ddd"
            textAnchor="middle"
            fontSize="12"
            letterSpacing="4"
          >
            FRAMEWISE OPTICS
          </text>

          <text
            x="200"
            y="355"
            fill="#ddd"
            textAnchor="middle"
            fontSize="12"
            letterSpacing="3"
          >
            50mm / f/{aperture}
          </text>
        </svg>
      </div>

      <div className="fw-lens-control">
        <div className="fw-lens-label">
          <label htmlFor="hero-aperture">APERTURE</label>
          <output htmlFor="hero-aperture">f/{aperture}</output>
        </div>

        <input
          id="hero-aperture"
          type="range"
          min={0}
          max={apertures.length - 1}
          step={1}
          value={index}
          onChange={(event) => setIndex(Number(event.target.value))}
          aria-valuetext={`f/${aperture}`}
        />

        <div className="fw-lens-label">
          <span>MORE LIGHT</span>
          <span>LESS LIGHT</span>
        </div>
      </div>
    </div>
  );
}
