import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { DemoShell, Viewer } from "./DemoShell";
import { useThreeScene } from "./useThreeScene";

type FlightMode = "hover" | "survey" | "exploded";

interface Telemetry {
  alt: number;
  speed: number;
  battery: number;
  heading: number;
}

interface DroneApi {
  setMode: (m: FlightMode) => void;
}

const SPECS = [
  ["Max flight time", "54 min"],
  ["Payload", "2.4 kg"],
  ["Top speed", "72 km/h"],
  ["Range", "15 km (encrypted link)"],
  ["Camera", "61 MP + 640p thermal"],
  ["Weather", "IP55 · −10 to 50 °C"],
];

export const VayuDemo: React.FC = () => {
  const [mode, setMode] = useState<FlightMode>("hover");
  const [telemetry, setTelemetry] = useState<Telemetry>({ alt: 0, speed: 0, battery: 100, heading: 0 });
  const [form, setForm] = useState({ org: "", email: "" });
  const [formState, setFormState] = useState<"idle" | "error" | "done">("idle");
  const lastTele = useRef(0);

  const { mountRef, apiRef, status } = useThreeScene<DroneApi>(
    ({ scene, reducedMotion }) => {
      scene.fog = new THREE.Fog("#05080c", 8, 22);
      const grid = new THREE.GridHelper(40, 60, "#1b6f8a", "#10232d");
      grid.position.y = -1.2;
      scene.add(grid);
      const glow = new THREE.Mesh(
        new THREE.CircleGeometry(2.2, 48),
        new THREE.MeshBasicMaterial({ color: "#1fb6ff", transparent: true, opacity: 0.08, depthWrite: false })
      );
      glow.rotation.x = -Math.PI / 2;
      glow.position.y = -1.19;
      scene.add(glow);

      // Sunlight + sky fill so every part reads clearly
      scene.add(new THREE.HemisphereLight("#cfe8ff", "#1a2a33", 1.1));
      const sunLight = new THREE.DirectionalLight("#fff1dc", 2.4);
      sunLight.position.set(-4, 6, 3);
      scene.add(sunLight);
      const key = new THREE.DirectionalLight("#dff4ff", 2.2);
      key.position.set(3, 5, 2);
      scene.add(key);
      const rimL = new THREE.PointLight("#1fb6ff", 12, 8);
      rimL.position.set(-3, 1, -2);
      scene.add(rimL);

      const drone = new THREE.Group();
      scene.add(drone);

      const carbon = new THREE.MeshPhysicalMaterial({ color: "#1b1f25", roughness: 0.35, metalness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.2 });
      const alu = new THREE.MeshStandardMaterial({ color: "#a9b2bc", metalness: 1, roughness: 0.3 });
      const accent = new THREE.MeshStandardMaterial({ color: "#0b3a4a", emissive: "#27c7ff", emissiveIntensity: 1.5 });
      const blackGloss = new THREE.MeshPhysicalMaterial({ color: "#050607", roughness: 0.05, clearcoat: 1 });

      // Parts registry: each part has a home position and an exploded offset
      const parts: { obj: THREE.Object3D; home: THREE.Vector3; exploded: THREE.Vector3 }[] = [];
      const addPart = (obj: THREE.Object3D, exploded: [number, number, number]) => {
        drone.add(obj);
        parts.push({ obj, home: obj.position.clone(), exploded: obj.position.clone().add(new THREE.Vector3(...exploded)) });
      };

      const body = new THREE.Mesh(new RoundedBoxGeometry(1.25, 0.32, 0.8, 4, 0.12), carbon);
      addPart(body, [0, 0, 0]);
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), carbon);
      canopy.scale.set(1.25, 0.45, 0.8);
      canopy.position.y = 0.14;
      addPart(canopy, [0, 0.9, 0]);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.03), accent);
      strip.position.set(0, 0.17, 0.33);
      addPart(strip, [0, 0.9, 0.2]);
      const battery = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.14, 0.42, 2, 0.04), new THREE.MeshStandardMaterial({ color: "#2b3138", roughness: 0.5 }));
      battery.position.set(-0.05, 0.26, 0);
      addPart(battery, [0, 1.5, 0]);

      // Arms, motors, rotors
      const rotors: THREE.Group[] = [];
      const blurDiscs: THREE.Mesh[] = [];
      const navLights: THREE.Mesh[] = [];
      [45, 135, 225, 315].forEach((deg, i) => {
        const a = THREE.MathUtils.degToRad(deg);
        const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.05, 16), carbon);
        arm.rotation.z = Math.PI / 2;
        arm.rotation.y = -a;
        arm.position.copy(dir.clone().multiplyScalar(0.72));
        addPart(arm, [dir.x * 0.6, 0, dir.z * 0.6]);

        const end = dir.clone().multiplyScalar(1.22);
        const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.16, 32), alu);
        motor.position.set(end.x, 0.04, end.z);
        addPart(motor, [dir.x * 1.2, 0.25, dir.z * 1.2]);

        const rotor = new THREE.Group();
        rotor.position.set(end.x, 0.15, end.z);
        for (let b = 0; b < 2; b++) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.012, 0.085), blackGloss);
          blade.rotation.y = b * Math.PI;
          blade.position.x = b === 0 ? 0.24 : -0.24;
          blade.rotation.x = b === 0 ? 0.12 : -0.12;
          rotor.add(blade);
        }
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 16), alu);
        rotor.add(hub);
        addPart(rotor, [dir.x * 1.2, 0.9, dir.z * 1.2]);
        rotors.push(rotor);

        const disc = new THREE.Mesh(
          new THREE.CircleGeometry(0.5, 48),
          new THREE.MeshBasicMaterial({ color: "#9fd8ff", transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false })
        );
        disc.rotation.x = -Math.PI / 2;
        disc.position.set(end.x, 0.16, end.z);
        addPart(disc, [dir.x * 1.2, 0.9, dir.z * 1.2]);
        blurDiscs.push(disc);

        // Nav lights: front red/green, rear white
        const color = i === 0 ? "#22ff66" : i === 1 ? "#ff2a2a" : "#ffffff";
        const nav = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), new THREE.MeshBasicMaterial({ color }));
        nav.position.set(end.x, -0.06, end.z);
        addPart(nav, [dir.x * 1.2, 0.25, dir.z * 1.2]);
        navLights.push(nav);
      });

      // Gimbal camera
      const gimbal = new THREE.Group();
      gimbal.position.set(0.48, -0.26, 0);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 24), carbon);
      gimbal.add(ball);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.08, 32), blackGloss);
      lens.rotation.z = Math.PI / 2;
      lens.position.x = 0.12;
      gimbal.add(lens);
      const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 12, 32), accent);
      lensRing.rotation.y = Math.PI / 2;
      lensRing.position.x = 0.165;
      gimbal.add(lensRing);
      addPart(gimbal, [0.7, -0.7, 0]);

      // Landing skids
      for (const z of [-0.3, 0.3]) {
        const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 12), carbon);
        skid.rotation.z = Math.PI / 2;
        skid.position.set(0, -0.48, z);
        addPart(skid, [0, -0.8, z * 1.5]);
        for (const x of [-0.3, 0.3]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 10), carbon);
          leg.position.set(x, -0.32, z);
          addPart(leg, [0, -0.8, z * 1.5]);
        }
      }

      let md: FlightMode = "hover";
      let explode = 0;
      let spin = 1;
      let battery0 = 100;
      let dist = 0;

      return {
        api: { setMode: (m) => { md = m; } },
        update: (t, dt) => {
          const motion = reducedMotion ? 0.2 : 1;
          const targetExplode = md === "exploded" ? 1 : 0;
          explode += (targetExplode - explode) * 0.06;
          const targetSpin = md === "exploded" ? 0.1 : 1;
          spin += (targetSpin - spin) * 0.05;

          for (const p of parts) p.obj.position.lerpVectors(p.home, p.exploded, explode);
          rotors.forEach((r, i) => (r.rotation.y += (i % 2 ? -1 : 1) * spin * 55 * dt * motion));
          blurDiscs.forEach((d) => ((d.material as THREE.MeshBasicMaterial).opacity = 0.09 * spin));
          const blink = Math.sin(t * 6) > 0.6 ? 1 : 0.15;
          navLights.forEach((n, i) => n.scale.setScalar(i > 1 ? blink : 1));

          let speed = 0;
          if (md === "survey") {
            const r = 1.4;
            const w = 0.55 * motion;
            const ang = t * w;
            drone.position.set(Math.cos(ang) * r, 0.2 + Math.sin(t * 1.3) * 0.08, Math.sin(ang) * r);
            drone.rotation.y = -ang - Math.PI / 2;
            drone.rotation.z = 0.18;
            speed = 13.8 + Math.sin(t) * 0.8;
          } else {
            drone.position.lerp(new THREE.Vector3(0, md === "exploded" ? 0.3 : Math.sin(t * 1.4) * 0.08 * motion, 0), 0.05);
            drone.rotation.z *= 0.92;
            drone.rotation.x = md === "hover" ? Math.sin(t * 0.9) * 0.03 * motion : 0;
            if (md === "exploded") drone.rotation.y *= 0.96;
          }
          gimbal.rotation.y = Math.sin(t * 0.6) * 0.4 * motion;
          battery0 = Math.min(100, Math.max(12, battery0 - Math.max(0, dt) * (md === "survey" ? 0.35 : 0.12)));
          dist += speed * dt;

          if (t - lastTele.current > 0.2) {
            lastTele.current = t;
            setTelemetry({
              alt: md === "exploded" ? 0 : 120 + drone.position.y * 40 + Math.sin(t * 0.3) * 2,
              speed,
              battery: battery0,
              heading: ((THREE.MathUtils.radToDeg(-drone.rotation.y) % 360) + 360) % 360,
            });
          }
        },
      };
    },
    { cameraPosition: [3.2, 1.8, 3.6], target: [0, 0, 0], fov: 38, minDistance: 2.5, maxDistance: 10, autoRotateSpeed: 0.8, exposure: 1.3 }
  );

  useEffect(() => { apiRef.current?.setMode(mode); }, [mode, apiRef, status]);

  const cyan = "#27c7ff";
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.org.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setFormState("error");
    setFormState("done");
  };

  return (
    <DemoShell
      title="Vayu Aerodynamics: 3D Drone Explorer"
      description="A real-time 3D drone with spinning rotors, survey flight, exploded engineering view and live telemetry. A concept aerospace startup website."
      pathname="/demo/vayu-aerodynamics"
      planId="fully-customised"
      className="bg-[#05080c] text-[#dbe7ee]"
    >
      <header className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between font-mono text-xs">
        <span className="tracking-[0.4em] text-sm text-white">VAYU<span style={{ color: cyan }}>/</span>AERO</span>
        <span className="text-white/45 hidden sm:inline">Hyderabad · Made in India · DGCA Type-Certified (demo)</span>
      </header>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-6">
        <p className="font-mono text-xs tracking-widest" style={{ color: cyan }}>VAYU X4 · HEAVY-LIFT SURVEY UAV</p>
        <h1 className="font-heading italic text-5xl sm:text-7xl leading-[0.92] text-white mt-2">Built for the edge of the map.</h1>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-12">
        <div className="relative rounded-[1.75rem] overflow-hidden border border-white/10 bg-[radial-gradient(ellipse_at_50%_20%,#1d4a5e_0%,#0b1822_55%,#060a0f_100%)]">
          <Viewer mountRef={mountRef} status={status} className="h-[460px] sm:h-[620px]" hintClassName="text-white/70" />

          {/* HUD */}
          <div className="absolute top-4 left-4 font-mono text-[11px] sm:text-xs space-y-1.5 pointer-events-none" aria-live="off">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full animate-pulse" style={{ background: mode === "exploded" ? "#ffb020" : "#22ff88" }} />
              <span className="text-white/80">{mode === "exploded" ? "MAINTENANCE VIEW" : mode === "survey" ? "AUTO SURVEY" : "POSITION HOLD"}</span>
            </div>
            {[
              ["ALT", `${telemetry.alt.toFixed(1)} m`],
              ["SPD", `${telemetry.speed.toFixed(1)} m/s`],
              ["HDG", `${telemetry.heading.toFixed(0).padStart(3, "0")}°`],
              ["BAT", `${telemetry.battery.toFixed(0)}%`],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <span className="text-white/40 w-8">{k}</span>
                <span style={{ color: cyan }}>{v}</span>
              </div>
            ))}
            <div className="w-28 h-1 bg-white/10 rounded mt-1">
              <div className="h-full rounded" style={{ width: `${telemetry.battery}%`, background: telemetry.battery > 30 ? cyan : "#ff5a5a" }} />
            </div>
          </div>

          {/* Mode switcher */}
          <div className="absolute bottom-12 sm:bottom-4 left-1/2 -translate-x-1/2 flex rounded-full bg-black/60 backdrop-blur border border-white/10 p-1" role="group" aria-label="Flight mode">
            {([
              ["hover", "Hover"],
              ["survey", "Survey flight"],
              ["exploded", "Exploded view"],
            ] as [FlightMode, string][]).map(([m, label]) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={`px-3 sm:px-4 py-2 rounded-full text-xs font-mono ${mode === m ? "text-black" : "text-white/70 hover:text-white"}`}
                style={mode === m ? { background: cyan } : undefined}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-16 grid lg:grid-cols-2 gap-10">
        <div>
          <h2 className="font-mono text-xs tracking-widest" style={{ color: cyan }}>SPECIFICATIONS</h2>
          <dl className="mt-4 divide-y divide-white/10 border-y border-white/10">
            {SPECS.map(([k, v]) => (
              <div key={k} className="flex justify-between py-3 text-sm">
                <dt className="text-white/55">{k}</dt>
                <dd className="text-white font-mono">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="rounded-3xl border border-white/10 p-7 bg-white/[0.02]">
          <h2 className="font-heading italic text-3xl text-white">Request a field demonstration</h2>
          <p className="text-sm text-white/55 mt-2">For agencies, mining, infrastructure and defence partners.</p>
          {formState === "done" ? (
            <p className="mt-6 text-sm" role="status">
              <span style={{ color: cyan }}>Request logged.</span> The Vayu partnerships team will contact {form.email} within 1 business day.{" "}
              <span className="text-white/40">(Demo: nothing was sent.)</span>
            </p>
          ) : (
            <form onSubmit={submit} noValidate className="mt-5 space-y-3">
              {formState === "error" && <p role="alert" className="text-xs text-red-300">Enter your organisation and a valid work email.</p>}
              <input aria-label="Organisation" placeholder="Organisation" maxLength={80} value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} className="w-full bg-transparent border border-white/15 rounded-xl px-4 py-3 text-sm placeholder-white/30" />
              <input aria-label="Work email" placeholder="Work email" type="email" maxLength={100} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full bg-transparent border border-white/15 rounded-xl px-4 py-3 text-sm placeholder-white/30" />
              <button type="submit" className="w-full py-3 rounded-xl text-sm font-medium text-black" style={{ background: cyan }}>
                Request demo flight
              </button>
            </form>
          )}
        </div>
      </section>
    </DemoShell>
  );
};

export default VayuDemo;
