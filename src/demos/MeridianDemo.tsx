import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { DemoShell, Viewer } from "./DemoShell";
import { useThreeScene } from "./useThreeScene";

type Mode = "day" | "dusk" | "night";
type Typology = "all" | "3 BHK" | "4 BHK" | "Penthouse";

interface FloorInfo {
  floor: number;
  type: Exclude<Typology, "all">;
  area: number;
  seaView: number;
  priceCr: number;
  sold: boolean;
}

const FLOORS = 24;
const FIRST_RESIDENTIAL = 5;

// Deterministic sample inventory
const INVENTORY: FloorInfo[] = Array.from({ length: FLOORS }, (_, i) => {
  const floor = i + 1;
  const type: FloorInfo["type"] = floor >= 23 ? "Penthouse" : floor >= 15 ? "4 BHK" : "3 BHK";
  const area = type === "Penthouse" ? 6200 : type === "4 BHK" ? 3150 : 2050;
  const seaView = Math.min(100, 40 + floor * 2.5);
  const rate = 0.058 + floor * 0.0011; // ₹ lakh per sq ft
  const priceCr = Math.round(area * rate * 10) / 100;
  const sold = floor >= FIRST_RESIDENTIAL && ((floor * 7) % 5 === 0 || floor === 12);
  return { floor, type, area, seaView, priceCr, sold };
});

const MODES: Record<Mode, { sky: string; hemi: number; sun: number; sunColor: string; env: number; glow: number; neighbourGlow: number }> = {
  day: { sky: "#bfd5e6", hemi: 1.1, sun: 2.6, sunColor: "#fff4e2", env: 0.9, glow: 0.0, neighbourGlow: 0.05 },
  dusk: { sky: "#d88e67", hemi: 0.55, sun: 1.3, sunColor: "#ff9656", env: 0.45, glow: 0.55, neighbourGlow: 0.6 },
  night: { sky: "#0a0f1e", hemi: 0.12, sun: 0.25, sunColor: "#8ea6ff", env: 0.12, glow: 1.1, neighbourGlow: 1.2 },
};

interface TowerApi {
  select: (floor: number | null) => void;
  setMode: (m: Mode) => void;
  setFilter: (t: Typology) => void;
}

function windowTexture(seed: number) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, 64, 128);
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let y = 4; y < 128; y += 8) for (let x = 4; x < 64; x += 8) {
    if (rnd() > 0.45) { g.fillStyle = `rgba(255,${200 + rnd() * 40},${130 + rnd() * 60},1)`; g.fillRect(x, y, 4, 5); }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export const MeridianDemo: React.FC = () => {
  const [mode, setMode] = useState<Mode>("day");
  const [filter, setFilter] = useState<Typology>("all");
  const [selected, setSelected] = useState<number | null>(23);
  const [visit, setVisit] = useState({ name: "", phone: "" });
  const [visitState, setVisitState] = useState<"idle" | "error" | "done">("idle");

  const { mountRef, apiRef, status } = useThreeScene<TowerApi>(
    ({ scene, camera, renderer }) => {
      scene.background = new THREE.Color(MODES.day.sky);
      scene.fog = new THREE.Fog(MODES.day.sky, 25, 60);

      const hemi = new THREE.HemisphereLight("#ffffff", "#445", MODES.day.hemi);
      scene.add(hemi);
      const sun = new THREE.DirectionalLight(MODES.day.sunColor, MODES.day.sun);
      sun.position.set(-12, 14, 6);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 });
      scene.add(sun);

      // Ground + Arabian Sea edge
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: "#5d6461", roughness: 1 }));
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);
      const sea = new THREE.Mesh(
        new THREE.PlaneGeometry(40, 80),
        new THREE.MeshStandardMaterial({ color: "#1f4f6e", roughness: 0.15, metalness: 0.4 })
      );
      sea.rotation.x = -Math.PI / 2;
      sea.position.set(-27, 0.02, 0);
      scene.add(sea);
      const promenade = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 80), new THREE.MeshStandardMaterial({ color: "#c9c2b4" }));
      promenade.position.set(-6.6, 0.05, 0);
      scene.add(promenade);

      // Neighbouring buildings with lit windows
      const neighbourMats: THREE.MeshStandardMaterial[] = [];
      let seed = 7;
      const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      for (let i = 0; i < 26; i++) {
        const x = -4 + rnd() * 22;
        const z = -14 + rnd() * 28;
        if (Math.abs(x) < 3.2 && Math.abs(z) < 3.2) continue;
        const h = 1.5 + rnd() * 5;
        const w = 1.2 + rnd() * 1.8;
        const tex = windowTexture(i + 3);
        tex.repeat.set(Math.max(1, Math.round(w)), Math.max(1, Math.round(h / 1.5)));
        const mat = new THREE.MeshStandardMaterial({ color: "#8a8f94", roughness: 0.8, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: MODES.day.neighbourGlow });
        neighbourMats.push(mat);
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat);
        b.position.set(x, h / 2, z);
        b.castShadow = b.receiveShadow = true;
        scene.add(b);
      }

      // Meridian tower: podium + individually selectable floors
      const tower = new THREE.Group();
      scene.add(tower);
      const concrete = new THREE.MeshStandardMaterial({ color: "#d9d4ca", roughness: 0.7 });
      const podium = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 2.8), concrete);
      podium.position.y = 0.45;
      podium.castShadow = podium.receiveShadow = true;
      tower.add(podium);

      const floorGeo = new THREE.BoxGeometry(2.3, 0.27, 1.9);
      const slabGeo = new THREE.BoxGeometry(2.45, 0.045, 2.05);
      const floorMeshes: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>[] = [];
      const FLOOR_H = 0.32;
      for (let i = 0; i < FLOORS; i++) {
        const info = INVENTORY[i];
        const mat = new THREE.MeshStandardMaterial({
          color: info.type === "Penthouse" ? "#9fb9c9" : "#7fa0b6",
          metalness: 0.7, roughness: 0.08, emissive: "#ffcf8a", emissiveIntensity: 0, transparent: true, opacity: 1,
        });
        const m = new THREE.Mesh(floorGeo, mat);
        m.position.y = 0.9 + i * FLOOR_H + 0.15;
        m.userData.floor = i + 1;
        m.castShadow = true;
        tower.add(m);
        floorMeshes.push(m);
        const slab = new THREE.Mesh(slabGeo, concrete);
        slab.position.y = 0.9 + i * FLOOR_H + 0.3;
        tower.add(slab);
      }
      const crown = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 1.3), concrete);
      crown.position.y = 0.9 + FLOORS * FLOOR_H + 0.3;
      tower.add(crown);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 1.2), concrete);
      mast.position.y = crown.position.y + 0.8;
      tower.add(mast);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.06), new THREE.MeshBasicMaterial({ color: "#ff3b3b" }));
      beacon.position.y = mast.position.y + 0.62;
      tower.add(beacon);

      // State
      let sel: number | null = 23;
      let hover: number | null = null;
      let filt: Typology = "all";
      let md: Mode = "day";
      const skyTarget = new THREE.Color(MODES.day.sky);
      const sunTarget = new THREE.Color(MODES.day.sunColor);

      // Picking (click = select, move = hover). Ignore drags.
      const ray = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      const pick = (e: PointerEvent) => {
        const r = renderer.domElement.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const hit = ray.intersectObjects(floorMeshes, false)[0];
        return hit ? (hit.object.userData.floor as number) : null;
      };
      let down = { x: 0, y: 0 };
      const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY });
      const onUp = (e: PointerEvent) => {
        if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
        const f = pick(e);
        if (f && f >= FIRST_RESIDENTIAL) { sel = f; setSelected(f); }
      };
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const f = pick(e);
        hover = f && f >= FIRST_RESIDENTIAL ? f : null;
        renderer.domElement.style.cursor = hover ? "pointer" : "grab";
      };
      renderer.domElement.addEventListener("pointerdown", onDown);
      renderer.domElement.addEventListener("pointerup", onUp);
      renderer.domElement.addEventListener("pointermove", onMove);

      const gold = new THREE.Color("#e2b25c");
      const warm = new THREE.Color("#ffcf8a");
      const white = new THREE.Color("#ffffff");
      const soldTint = new THREE.Color("#5a4d4d");

      return {
        api: {
          select: (f) => { sel = f; },
          setMode: (m) => { md = m; skyTarget.set(MODES[m].sky); sunTarget.set(MODES[m].sunColor); },
          setFilter: (t) => { filt = t; },
        },
        update: (t, dt) => {
          const M = MODES[md];
          // Frame-rate independent easing (same speed at 30 or 120 fps)
          const e1 = 1 - Math.exp(-dt * 3.5);
          const e2 = 1 - Math.exp(-dt * 9);
          (scene.background as THREE.Color).lerp(skyTarget, e1);
          (scene.fog as THREE.Fog).color.copy(scene.background as THREE.Color);
          sun.color.lerp(sunTarget, e1);
          sun.intensity += (M.sun - sun.intensity) * e1;
          hemi.intensity += (M.hemi - hemi.intensity) * e1;
          scene.environmentIntensity += (M.env - scene.environmentIntensity) * e1;
          for (const nm of neighbourMats) nm.emissiveIntensity += (M.neighbourGlow - nm.emissiveIntensity) * e1;
          (beacon.material as THREE.MeshBasicMaterial).color.setRGB(0.3 + 0.7 * Math.max(0, Math.sin(t * 3)), 0.05, 0.05);

          for (const m of floorMeshes) {
            const f = m.userData.floor as number;
            const info = INVENTORY[f - 1];
            const residential = f >= FIRST_RESIDENTIAL;
            const matches = filt === "all" || (residential && info.type === filt);
            let emissive = warm;
            let intensity = residential ? M.glow * (info.sold ? 0.35 : 0.8) : M.glow * 0.3;
            if (f === hover) { emissive = white; intensity = 0.55; }
            if (f === sel) { emissive = gold; intensity = 1.25 + Math.sin(t * 3) * 0.2; }
            m.material.emissive.lerp(emissive, e2);
            m.material.emissiveIntensity += (intensity - m.material.emissiveIntensity) * e2;
            const opacity = matches ? 1 : 0.18;
            m.material.opacity += (opacity - m.material.opacity) * e2;
            m.material.depthWrite = m.material.opacity > 0.9;
            if (info.sold && residential && f !== sel) m.material.color.lerp(soldTint, e1 * 0.3);
            const targetX = f === sel ? 0.12 : 0;
            m.position.x += (targetX - m.position.x) * e2;
          }
        },
        dispose: () => {
          renderer.domElement.removeEventListener("pointerdown", onDown);
          renderer.domElement.removeEventListener("pointerup", onUp);
          renderer.domElement.removeEventListener("pointermove", onMove);
        },
      };
    },
    {
      cameraPosition: [10, 7, 12], target: [0, 4, 0], fov: 38, minDistance: 8, maxDistance: 30,
      maxPolarAngle: Math.PI * 0.47, autoRotateSpeed: 0.5, shadows: true, exposure: 1,
    }
  );

  useEffect(() => { apiRef.current?.setMode(mode); }, [mode, apiRef, status]);
  useEffect(() => { apiRef.current?.setFilter(filter); }, [filter, apiRef, status]);
  useEffect(() => { apiRef.current?.select(selected); }, [selected, apiRef, status]);

  const residential = useMemo(() => INVENTORY.filter((f) => f.floor >= FIRST_RESIDENTIAL), []);
  const list = residential.filter((f) => filter === "all" || f.type === filter).slice().reverse();
  const info = selected ? INVENTORY[selected - 1] : null;
  const available = residential.filter((f) => !f.sold).length;
  const ink = "#1b1f24";
  const brass = "#b08d57";

  const submitVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (visit.name.trim().length < 2 || visit.phone.replace(/\D/g, "").length < 10) return setVisitState("error");
    setVisitState("done");
  };

  return (
    <DemoShell
      title="Meridian Living: 3D Tower Explorer"
      description="Explore a luxury sea-facing tower in real-time 3D: pick any floor, filter by typology, switch day or night and book a site visit. A concept real-estate website."
      pathname="/demo/meridian-living"
      planId="fully-customised"
      className="bg-[#f5f3ef] text-[#1b1f24]"
    >
      <header className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <span className="tracking-[0.35em] text-sm font-semibold">MERIDIAN</span>
        <span className="text-xs text-[#1b1f24]/60 hidden sm:inline">Worli Sea Face · MahaRERA P5190000XXXX (demo)</span>
      </header>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-6">
        <h1 className="font-heading italic text-5xl sm:text-7xl leading-[0.92]">Residences above the Arabian Sea</h1>
        <p className="mt-3 text-[#1b1f24]/65 max-w-2xl">
          24 storeys, {residential.length} residences, {available} still available. Click any floor in the tower to explore it.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[1.6fr_1fr] gap-6 pb-16">
        <div className="relative">
          <Viewer mountRef={mountRef} status={status} className="h-[460px] sm:h-[620px] rounded-[1.75rem] overflow-hidden" hintClassName="text-white" />
          {/* Overlay controls */}
          <div className="absolute top-4 left-4 right-4 flex flex-wrap justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto flex rounded-full bg-white/85 backdrop-blur p-1 shadow" role="group" aria-label="Time of day">
              {(["day", "dusk", "night"] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                  className={`px-3.5 py-1.5 rounded-full text-xs capitalize ${mode === m ? "bg-[#1b1f24] text-white" : "text-[#1b1f24]/70"}`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="pointer-events-auto flex flex-wrap rounded-full bg-white/85 backdrop-blur p-1 shadow" role="group" aria-label="Filter by typology">
              {(["all", "3 BHK", "4 BHK", "Penthouse"] as Typology[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={filter === t}
                  onClick={() => {
                    setFilter(t);
                    const first = INVENTORY.filter((f) => f.floor >= FIRST_RESIDENTIAL && (t === "all" || f.type === t)).pop();
                    if (first) setSelected(first.floor);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs capitalize ${filter === t ? "bg-[#1b1f24] text-white" : "text-[#1b1f24]/70"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Details panel */}
        <aside className="rounded-[1.75rem] bg-white p-6 shadow-sm flex flex-col">
          {info ? (
            <>
              <div className="flex items-baseline justify-between">
                <h2 className="font-heading italic text-4xl">Floor {info.floor}</h2>
                <span className={`text-xs px-2.5 py-1 rounded-full ${info.sold ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
                  {info.sold ? "Sold" : "Available"}
                </span>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-[#1b1f24]/50 text-xs uppercase tracking-wider">Typology</dt><dd className="mt-1 font-medium">{info.type}</dd></div>
                <div><dt className="text-[#1b1f24]/50 text-xs uppercase tracking-wider">Carpet area</dt><dd className="mt-1 font-medium">{info.area.toLocaleString("en-IN")} sq ft</dd></div>
                <div><dt className="text-[#1b1f24]/50 text-xs uppercase tracking-wider">Sea view</dt><dd className="mt-1 font-medium">{Math.round(info.seaView)}%</dd></div>
                <div><dt className="text-[#1b1f24]/50 text-xs uppercase tracking-wider">Price</dt><dd className="mt-1 font-medium" style={{ color: brass }}>₹{info.priceCr.toFixed(2)} Cr*</dd></div>
              </dl>
              <div className="mt-4 h-1.5 rounded-full bg-[#1b1f24]/10 overflow-hidden" aria-hidden="true">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${info.seaView}%`, background: brass }} />
              </div>
            </>
          ) : (
            <p className="text-sm text-[#1b1f24]/60">Select a floor.</p>
          )}

          <div className="mt-6 border-t border-[#1b1f24]/10 pt-4 flex-1 min-h-0">
            <div className="text-xs uppercase tracking-wider text-[#1b1f24]/50 mb-2">Residences ({list.length})</div>
            <ul className="max-h-48 lg:max-h-56 overflow-auto -mx-2 pr-1">
              {list.map((f) => (
                <li key={f.floor}>
                  <button
                    type="button"
                    onClick={() => setSelected(f.floor)}
                    aria-current={selected === f.floor}
                    className={`w-full flex justify-between px-2 py-1.5 rounded-lg text-sm ${selected === f.floor ? "bg-[#1b1f24] text-white" : "hover:bg-[#1b1f24]/5"} ${f.sold ? "opacity-50" : ""}`}
                  >
                    <span>Floor {f.floor} · {f.type}</span>
                    <span>{f.sold ? "Sold" : `₹${f.priceCr.toFixed(2)} Cr`}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 border-t border-[#1b1f24]/10 pt-4">
            {visitState === "done" ? (
              <p className="text-sm" role="status">
                Site visit requested for Floor {selected}. Our relationship manager will call {visit.name.trim()} within 2 hours.{" "}
                <span className="text-[#1b1f24]/45">(Demo: nothing was sent.)</span>
              </p>
            ) : (
              <form onSubmit={submitVisit} noValidate className="space-y-2">
                <div className="text-xs uppercase tracking-wider text-[#1b1f24]/50">Book a private site visit</div>
                {visitState === "error" && <p role="alert" className="text-xs text-red-700">Enter your name and a 10-digit phone number.</p>}
                <div className="grid grid-cols-2 gap-2">
                  <input aria-label="Name" placeholder="Name" maxLength={60} value={visit.name} onChange={(e) => setVisit({ ...visit, name: e.target.value })} className="border border-[#1b1f24]/15 rounded-lg px-3 py-2 text-sm bg-transparent" />
                  <input aria-label="Phone" placeholder="Phone" type="tel" maxLength={16} value={visit.phone} onChange={(e) => setVisit({ ...visit, phone: e.target.value })} className="border border-[#1b1f24]/15 rounded-lg px-3 py-2 text-sm bg-transparent" />
                </div>
                <button type="submit" className="w-full py-2.5 rounded-lg text-sm font-medium text-white" style={{ background: ink }}>
                  Request visit{selected ? ` · Floor ${selected}` : ""}
                </button>
              </form>
            )}
          </div>
          <p className="mt-3 text-[10px] text-[#1b1f24]/40">*Indicative all-inclusive price for this demo. Fictional project.</p>
        </aside>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-16 grid sm:grid-cols-3 gap-6">
        {[
          ["Sky lounge", "Level 24 infinity pool and lounge with uninterrupted sunset views."],
          ["3-level parking", "Automated parking with EV charging for every residence."],
          ["Concierge", "24×7 concierge, valet and in-house housekeeping."],
        ].map(([t, d]) => (
          <div key={t} className="border-t border-[#1b1f24]/15 pt-4">
            <h3 className="font-heading italic text-2xl">{t}</h3>
            <p className="text-sm text-[#1b1f24]/60 mt-1">{d}</p>
          </div>
        ))}
      </section>
    </DemoShell>
  );
};

export default MeridianDemo;
