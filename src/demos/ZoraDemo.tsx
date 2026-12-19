import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { DemoShell, Viewer } from "./DemoShell";
import { formatPrice } from "./format";
import { useThreeScene, makeShadowTexture, makeSparkleTexture } from "./useThreeScene";

const METALS = [
  { id: "yg", name: "18K Yellow Gold", color: "#e6c26e", rough: 0.16, price: 38000 },
  { id: "rg", name: "18K Rose Gold", color: "#e7a88c", rough: 0.18, price: 38000 },
  { id: "pt", name: "Platinum 950", color: "#e3e4e6", rough: 0.12, price: 52000 },
] as const;
const STONES = [
  { id: "dia", name: "Diamond", color: "#ffffff", attenuation: "#ffffff", perCarat: 185000 },
  { id: "emr", name: "Emerald", color: "#1fbf6a", attenuation: "#0a6a38", perCarat: 96000 },
  { id: "rub", name: "Ruby", color: "#e8214f", attenuation: "#9c0a2e", perCarat: 120000 },
  { id: "sap", name: "Sapphire", color: "#3a67f0", attenuation: "#122f95", perCarat: 88000 },
] as const;
const CARATS = [0.5, 1, 1.5, 2];
const SIZES = Array.from({ length: 17 }, (_, i) => i + 8); // Indian ring sizes 8–24

type Metal = (typeof METALS)[number];
type Stone = (typeof STONES)[number];

interface RingApi {
  setMetal: (m: Metal) => void;
  setStone: (s: Stone) => void;
  setCarat: (c: number) => void;
}

export const ZoraDemo: React.FC = () => {
  const [metal, setMetal] = useState<Metal>(METALS[0]);
  const [stone, setStone] = useState<Stone>(STONES[0]);
  const [carat, setCarat] = useState(1);
  const [size, setSize] = useState(14);
  const [engraving, setEngraving] = useState("");
  const [booking, setBooking] = useState({ name: "", phone: "", date: "", city: "Jaipur" });
  const [bookingState, setBookingState] = useState<"idle" | "error" | "done">("idle");

  const { mountRef, apiRef, status } = useThreeScene<RingApi>(
    ({ scene, reducedMotion }) => {
      const group = new THREE.Group();
      group.rotation.x = -0.18;
      scene.add(group);

      // Band
      const metalMat = new THREE.MeshPhysicalMaterial({ color: METALS[0].color, metalness: 1, roughness: METALS[0].rough, clearcoat: 0.4, envMapIntensity: 1.6 });
      const band = new THREE.Mesh(new THREE.TorusGeometry(1, 0.085, 48, 220), metalMat);
      band.scale.set(1, 1, 1.9); // flatter, wider comfort-fit band
      group.add(band);

      // Stone: brilliant-style cut (faceted lathe)
      const cut = [
        [0.0, -0.3], [0.33, 0.06], [0.35, 0.09], [0.35, 0.11], [0.22, 0.25], [0.0, 0.25],
      ].map(([x, y]) => new THREE.Vector2(x, y));
      const stoneMat = new THREE.MeshPhysicalMaterial({
        color: STONES[0].color, metalness: 0, roughness: 0, transmission: 1, thickness: 0.8, ior: 2.42,
        dispersion: 4, flatShading: true, envMapIntensity: 3, clearcoat: 1, specularIntensity: 1,
        attenuationColor: new THREE.Color(STONES[0].attenuation), attenuationDistance: 2,
      });
      const stoneMesh = new THREE.Mesh(new THREE.LatheGeometry(cut, 16), stoneMat);
      const stoneGroup = new THREE.Group();
      stoneGroup.position.y = 1.36;
      stoneGroup.add(stoneMesh);
      group.add(stoneGroup);

      // Setting: collet + 6 prongs
      const collet = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 12, 64), metalMat);
      collet.rotation.x = Math.PI / 2;
      collet.position.y = -0.1;
      stoneGroup.add(collet);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        // Prong from below the girdle up to just over the crown edge
        const from = new THREE.Vector3(Math.cos(a) * 0.24, -0.26, Math.sin(a) * 0.24);
        const to = new THREE.Vector3(Math.cos(a) * 0.335, 0.16, Math.sin(a) * 0.335);
        const len = from.distanceTo(to);
        const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, len, 12), metalMat);
        prong.position.copy(from).lerp(to, 0.5);
        prong.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
        stoneGroup.add(prong);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), metalMat);
        tip.position.copy(to);
        stoneGroup.add(tip);
      }
      const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.08, 0.28, 24, 1, true), metalMat);
      basket.position.y = -0.3;
      stoneGroup.add(basket);

      // Sparkles
      const sparkTex = makeSparkleTexture();
      const sparkles: { s: THREE.Sprite; phase: number; speed: number }[] = [];
      for (let i = 0; i < 16; i++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
        const a = Math.random() * Math.PI * 2;
        const r = 0.15 + Math.random() * 0.3;
        s.position.set(Math.cos(a) * r, -0.1 + Math.random() * 0.4, Math.sin(a) * r);
        stoneGroup.add(s);
        sparkles.push({ s, phase: Math.random() * 10, speed: 1.5 + Math.random() * 3 });
      }

      // Pedestal shadow
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(3.5, 3.5),
        new THREE.MeshBasicMaterial({ map: makeShadowTexture(0.7), transparent: true, depthWrite: false })
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = -1.25;
      scene.add(shadow);

      // Jewellery lighting: bright points to create fire
      // Soft window sunlight + fill so metal and stone read clearly
      const sunLight = new THREE.DirectionalLight("#fff3dd", 2.2);
      sunLight.position.set(3, 5, 4);
      scene.add(sunLight);
      scene.add(new THREE.HemisphereLight("#fff8ee", "#3a2e22", 0.8));
      const l1 = new THREE.PointLight("#fff6e0", 30, 12); l1.position.set(2, 3, 3); scene.add(l1);
      const l2 = new THREE.PointLight("#e0ecff", 20, 12); l2.position.set(-3, 2, -1); scene.add(l2);
      const l3 = new THREE.PointLight("#ffffff", 15, 10); l3.position.set(0, 4, -3); scene.add(l3);

      const targetMetal = new THREE.Color(METALS[0].color);
      const targetStone = new THREE.Color(STONES[0].color);
      const targetAtt = new THREE.Color(STONES[0].attenuation);
      let targetScale = 1;
      let targetRough: number = METALS[0].rough;

      return {
        api: {
          setMetal: (m) => { targetMetal.set(m.color); targetRough = m.rough; },
          setStone: (s) => { targetStone.set(s.color); targetAtt.set(s.attenuation); },
          setCarat: (c) => { targetScale = Math.cbrt(c); },
        },
        update: (t) => {
          metalMat.color.lerp(targetMetal, 0.1);
          metalMat.roughness += (targetRough - metalMat.roughness) * 0.1;
          stoneMat.color.lerp(targetStone, 0.1);
          stoneMat.attenuationColor.lerp(targetAtt, 0.1);
          const sc = stoneGroup.scale.x + (targetScale - stoneGroup.scale.x) * 0.1;
          stoneGroup.scale.setScalar(sc);
          if (!reducedMotion) group.position.y = Math.sin(t * 0.9) * 0.04;
          for (const sp of sparkles) {
            const v = Math.max(0, Math.sin(t * sp.speed + sp.phase));
            const k = Math.pow(v, 12) * 0.22;
            sp.s.scale.setScalar(k);
          }
        },
        dispose: () => sparkTex.dispose(),
      };
    },
    { cameraPosition: [0, 1.6, 5.6], target: [0, 0.45, 0], fov: 35, minDistance: 2.4, maxDistance: 8, autoRotateSpeed: 1.6, exposure: 1.25 }
  );

  useEffect(() => { apiRef.current?.setMetal(metal); }, [metal, apiRef, status]);
  useEffect(() => { apiRef.current?.setStone(stone); }, [stone, apiRef, status]);
  useEffect(() => { apiRef.current?.setCarat(carat); }, [carat, apiRef, status]);

  const price = metal.price + stone.perCarat * carat * (carat > 1 ? 1.15 : 1);

  const submitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const okPhone = booking.phone.replace(/\D/g, "").length >= 10;
    if (booking.name.trim().length < 2 || !okPhone || !booking.date) {
      setBookingState("error");
      return;
    }
    setBookingState("done");
  };

  const today = new Date().toISOString().slice(0, 10);
  const gold = "#d4af6a";

  return (
    <DemoShell
      title="Zora Fine Jewels: 3D Ring Configurator"
      description="Design an engagement ring in real-time 3D: metal, gemstone and carat with live pricing and bridal consultation booking. A concept luxury jewellery website."
      pathname="/demo/zora-fine-jewels"
      className="bg-[#0b0a09] text-[#f3ede2]"
    >
      <header className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <span className="font-heading italic text-3xl tracking-wide" style={{ color: gold }}>Zora</span>
        <nav className="hidden md:flex gap-8 text-xs uppercase tracking-[0.2em] text-white/60" aria-label="Demo brand">
          <a href="#design" className="hover:text-white">Design your ring</a>
          <a href="#book" className="hover:text-white">Bridal studio</a>
        </nav>
        <span className="text-xs text-white/50">Jaipur · Since 1962</span>
      </header>

      <section id="design" className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[1.25fr_1fr] gap-10 items-center pb-16">
        <Viewer
          mountRef={mountRef}
          status={status}
          className="h-[420px] sm:h-[580px] rounded-[2rem] bg-[radial-gradient(ellipse_at_50%_25%,#4a3b27_0%,#1e1812_55%,#0e0c0a_100%)] border border-white/5"
        />
        <div>
          <p className="text-xs uppercase tracking-[0.3em]" style={{ color: gold }}>Bespoke engagement ring</p>
          <h1 className="font-heading italic text-5xl sm:text-6xl leading-[0.95] mt-3">
            The {stone.name} Solitaire
          </h1>
          <p className="mt-3 text-white/60 text-sm">Hand-set in our Johari Bazaar atelier. IGI certified, BIS hallmarked.</p>

          <div className="mt-7 space-y-6">
            <fieldset>
              <legend className="text-xs uppercase tracking-wider text-white/50 mb-2">Metal: <span className="text-white/85 normal-case tracking-normal">{metal.name}</span></legend>
              <div className="flex gap-3">
                {METALS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-label={m.name}
                    aria-pressed={metal.id === m.id}
                    onClick={() => setMetal(m)}
                    className={`h-10 w-10 rounded-full border-2 transition ${metal.id === m.id ? "border-white scale-110" : "border-transparent"}`}
                    style={{ background: `linear-gradient(135deg, ${m.color}, #6b5a3a)` }}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-xs uppercase tracking-wider text-white/50 mb-2">Centre stone</legend>
              <div className="flex flex-wrap gap-2">
                {STONES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={stone.id === s.id}
                    onClick={() => setStone(s)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm border transition ${stone.id === s.id ? "border-[#d4af6a] bg-white/5" : "border-white/15 hover:border-white/35"}`}
                  >
                    <span className="h-3 w-3 rotate-45" style={{ background: s.id === "dia" ? "linear-gradient(135deg,#fff,#9ab)" : s.attenuation }} />
                    {s.name}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-xs uppercase tracking-wider text-white/50 mb-2">Carat</legend>
              <div className="flex gap-2">
                {CARATS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={carat === c}
                    onClick={() => setCarat(c)}
                    className={`px-4 py-2 rounded-full text-sm border ${carat === c ? "border-[#d4af6a] bg-white/5" : "border-white/15"}`}
                  >
                    {c} ct
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="grid grid-cols-2 gap-4">
              <label className="text-xs uppercase tracking-wider text-white/50">
                Ring size (Indian)
                <select
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="mt-2 w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white normal-case tracking-normal"
                >
                  {SIZES.map((s) => (
                    <option key={s} value={s} className="bg-[#0b0a09]">Size {s}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs uppercase tracking-wider text-white/50">
                Engraving (free)
                <input
                  value={engraving}
                  maxLength={18}
                  onChange={(e) => setEngraving(e.target.value.replace(/[<>]/g, ""))}
                  placeholder="e.g. Forever · 12.12"
                  className="mt-2 w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white normal-case tracking-normal placeholder-white/30"
                />
              </label>
            </div>
            {engraving && (
              <p className="text-sm text-white/60">
                Inside band: <span className="font-heading italic text-lg" style={{ color: gold }}>“{engraving}”</span>
              </p>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-white/50">Estimated price · incl. making</div>
              <div className="text-3xl font-heading italic" style={{ color: gold }} aria-live="polite">{formatPrice(price)}</div>
              <div className="text-[11px] text-white/40">+ 3% GST · size {size}</div>
            </div>
            <a href="#book" className="px-7 py-3.5 rounded-full text-sm font-medium text-black" style={{ background: gold }}>
              Book a viewing
            </a>
          </div>
        </div>
      </section>

      <section id="book" className="border-t border-white/10">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-16 grid md:grid-cols-2 gap-10 items-start">
          <div>
            <h2 className="font-heading italic text-4xl sm:text-5xl">Private bridal consultation</h2>
            <p className="mt-4 text-white/60">
              See your {stone.name.toLowerCase()} in {metal.name.toLowerCase()} in person. Our gemologist will
              prepare three stones matching your {carat} ct selection before you arrive.
            </p>
          </div>
          {bookingState === "done" ? (
            <div className="rounded-3xl border border-[#d4af6a]/40 p-8" role="status">
              <div className="font-heading italic text-3xl" style={{ color: gold }}>Request received</div>
              <p className="mt-3 text-sm text-white/70">
                Thank you, {booking.name.trim()}. We&apos;ve reserved {new Date(booking.date).toLocaleDateString("en-IN", { day: "numeric", month: "long" })} at our {booking.city} studio.
              </p>
              <p className="mt-3 text-xs text-white/40">Demo site: no request was actually sent.</p>
              <button type="button" onClick={() => { setBookingState("idle"); setBooking({ name: "", phone: "", date: "", city: "Jaipur" }); }} className="mt-5 text-sm underline">
                Book another
              </button>
            </div>
          ) : (
            <form onSubmit={submitBooking} noValidate className="space-y-4">
              {bookingState === "error" && (
                <p role="alert" className="text-sm text-red-300">Please add your name, a 10-digit phone number and a date.</p>
              )}
              {[
                { k: "name", label: "Full name", type: "text", auto: "name" },
                { k: "phone", label: "Phone / WhatsApp", type: "tel", auto: "tel" },
              ].map((f) => (
                <label key={f.k} className="block text-xs uppercase tracking-wider text-white/50">
                  {f.label}
                  <input
                    type={f.type}
                    autoComplete={f.auto}
                    maxLength={f.k === "phone" ? 16 : 60}
                    value={booking[f.k as "name" | "phone"]}
                    onChange={(e) => setBooking({ ...booking, [f.k]: e.target.value })}
                    className="mt-2 w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-sm text-white normal-case tracking-normal"
                  />
                </label>
              ))}
              <div className="grid grid-cols-2 gap-4">
                <label className="block text-xs uppercase tracking-wider text-white/50">
                  Preferred date
                  <input
                    type="date"
                    min={today}
                    value={booking.date}
                    onChange={(e) => setBooking({ ...booking, date: e.target.value })}
                    className="mt-2 w-full bg-white/5 border border-white/15 rounded-xl px-3 py-3 text-sm text-white [color-scheme:dark]"
                  />
                </label>
                <label className="block text-xs uppercase tracking-wider text-white/50">
                  Studio
                  <select
                    value={booking.city}
                    onChange={(e) => setBooking({ ...booking, city: e.target.value })}
                    className="mt-2 w-full bg-white/5 border border-white/15 rounded-xl px-3 py-3 text-sm text-white normal-case tracking-normal"
                  >
                    {["Jaipur", "Mumbai", "Delhi"].map((c) => <option key={c} className="bg-[#0b0a09]">{c}</option>)}
                  </select>
                </label>
              </div>
              <button type="submit" className="w-full py-3.5 rounded-full text-sm font-medium text-black" style={{ background: gold }}>
                Request appointment
              </button>
            </form>
          )}
        </div>
      </section>
    </DemoShell>
  );
};

export default ZoraDemo;
