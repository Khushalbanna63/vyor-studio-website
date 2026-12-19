import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { DemoShell, Viewer } from "./DemoShell";
import { formatPrice } from "./format";
import { useThreeScene, makeShadowTexture } from "./useThreeScene";

const VARIANTS = [
  { id: "vitc", name: "Vitamin C 15%", short: "Vitamin C", liquid: "#f0a53a", accent: "#c7741a", note: "Brightening · Kakadu plum + ferulic acid", price: 1299 },
  { id: "hyal", name: "Hyaluronic 2%", short: "Hyaluronic", liquid: "#8fd6e6", accent: "#2f8aa0", note: "Deep hydration · 5 molecular weights", price: 1149 },
  { id: "reti", name: "Retinol 0.3%", short: "Retinol", liquid: "#e7a2b3", accent: "#b24d67", note: "Overnight renewal · squalane base", price: 1499 },
] as const;
type Variant = (typeof VARIANTS)[number];

const SIZES = [
  { ml: 15, mult: 1 },
  { ml: 30, mult: 1.75 },
];

interface BottleApi {
  setVariant: (v: Variant) => void;
}

function drawLabel(canvas: HTMLCanvasElement, v: Variant) {
  const g = canvas.getContext("2d")!;
  const W = canvas.width, H = canvas.height;
  g.fillStyle = "#f7f1e8";
  g.fillRect(0, 0, W, H);
  g.fillStyle = v.accent;
  g.fillRect(0, H - 26, W, 26);
  g.textAlign = "center";
  g.fillStyle = "#2a2420";
  g.font = "italic 96px Georgia, 'Instrument Serif', serif";
  g.fillText("aura", W / 2, 150);
  g.font = "500 22px Arial, sans-serif";
  g.fillStyle = "#6b6158";
  g.fillText("B O T A N I C A L S", W / 2, 190);
  g.fillStyle = v.accent;
  g.font = "600 34px Arial, sans-serif";
  g.fillText(v.name.toUpperCase(), W / 2, 280);
  g.fillStyle = "#6b6158";
  g.font = "20px Arial, sans-serif";
  g.fillText("FACE SERUM · 30 ML", W / 2, 320);
}

interface BuiltBottle {
  api: BottleApi;
  group: THREE.Group;
  targetColor: THREE.Color;
  liquidMat: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

function buildBottle(scene: THREE.Scene): BuiltBottle {
  const group = new THREE.Group();
  scene.add(group);

  // Glass body (lathe profile, radius vs height)
  const profile = [
    [0, 0], [0.55, 0], [0.62, 0.04], [0.645, 0.14], [0.645, 1.5], [0.61, 1.7],
    [0.47, 1.86], [0.27, 1.95], [0.23, 2.0], [0.23, 2.1], [0, 2.1],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#ffffff", metalness: 0, roughness: 0.04, transmission: 1, thickness: 0.35,
    ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2, transparent: true, opacity: 1,
  });
  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 96), glass);
  group.add(body);

  // Liquid
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: VARIANTS[0].liquid, roughness: 0.15, transmission: 0.55, thickness: 1.2, ior: 1.36,
    attenuationColor: new THREE.Color(VARIANTS[0].liquid), attenuationDistance: 0.8,
  });
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.585, 0.585, 1.2, 96), liquidMat);
  liquid.position.y = 0.66;
  group.add(liquid);

  // Label wrapped around the front
  const canvas = document.createElement("canvas");
  canvas.width = 1024; canvas.height = 400;
  drawLabel(canvas, VARIANTS[0]);
  const labelTex = new THREE.CanvasTexture(canvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  labelTex.anisotropy = 8;
  const arc = Math.PI * 0.95;
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.652, 0.652, 0.78, 96, 1, true, -arc / 2, arc),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.7, side: THREE.FrontSide })
  );
  label.position.y = 0.86;
  group.add(label);

  // Gold collar
  const gold = new THREE.MeshPhysicalMaterial({ color: "#d9b36a", metalness: 1, roughness: 0.22, clearcoat: 0.6 });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.3, 64), gold);
  collar.position.y = 2.2;
  group.add(collar);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.025, 16, 64), gold);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 2.06;
  group.add(ring);

  // Rubber dropper bulb
  const rubber = new THREE.MeshPhysicalMaterial({ color: "#1d1a19", roughness: 0.55, sheen: 0.4, sheenRoughness: 0.6 });
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.2, 48), rubber);
  neck.position.y = 2.43;
  group.add(neck);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 48, 32), rubber);
  bulb.scale.set(1, 1.55, 1);
  bulb.position.y = 2.7;
  group.add(bulb);

  // Glass pipette inside
  const pipette = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.025, 1.9, 24),
    new THREE.MeshPhysicalMaterial({ color: "#fff", transmission: 1, roughness: 0.05, thickness: 0.05 })
  );
  pipette.position.y = 1.1;
  group.add(pipette);

  // Soft contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.6),
    new THREE.MeshBasicMaterial({ map: makeShadowTexture(0.35), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.2;
  scene.add(shadow);

  // Key + rim lights for a studio product look
  const key = new THREE.DirectionalLight("#fff4e6", 2.2);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#ffffff", 1.4);
  rim.position.set(-4, 3, -3);
  scene.add(rim);

  const targetColor = new THREE.Color(VARIANTS[0].liquid);
  return {
    group,
    api: {
      setVariant: (v) => {
        targetColor.set(v.liquid);
        drawLabel(canvas, v);
        labelTex.needsUpdate = true;
      },
    },
    targetColor,
    liquidMat,
    dispose: () => labelTex.dispose(),
  };
}

export const AuraDemo: React.FC = () => {
  const [variant, setVariant] = useState<Variant>(VARIANTS[0]);
  const [size, setSize] = useState(SIZES[0]);
  const [qty, setQty] = useState(1);
  const [cart, setCart] = useState<{ key: string; name: string; ml: number; qty: number; price: number }[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutMsg, setCheckoutMsg] = useState(false);

  const { mountRef, apiRef, status } = useThreeScene<BottleApi>(
    ({ scene, reducedMotion }) => {
      const built = buildBottle(scene);
      return {
        api: built.api,
        dispose: built.dispose,
        update: (t) => {
          if (!reducedMotion) {
            built.group.position.y = Math.sin(t * 1.1) * 0.06;
            built.group.rotation.z = Math.sin(t * 0.7) * 0.02;
          }
          built.liquidMat.color.lerp(built.targetColor, 0.08);
          built.liquidMat.attenuationColor.lerp(built.targetColor, 0.08);
        },
      };
    },
    { cameraPosition: [0, 1.7, 7.2], target: [0, 1.3, 0], fov: 32, minDistance: 3.5, maxDistance: 9, maxPolarAngle: Math.PI * 0.62, exposure: 1.05 }
  );

  useEffect(() => {
    apiRef.current?.setVariant(variant);
  }, [variant, apiRef, status]);

  const unitPrice = Math.round(variant.price * size.mult);
  const cartCount = cart.reduce((n, i) => n + i.qty, 0);
  const cartTotal = cart.reduce((n, i) => n + i.qty * i.price, 0);

  const addToCart = () => {
    const key = `${variant.id}-${size.ml}`;
    setCart((c) => {
      const found = c.find((i) => i.key === key);
      if (found) return c.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      return [...c, { key, name: variant.name, ml: size.ml, qty, price: unitPrice }];
    });
    setCartOpen(true);
    setCheckoutMsg(false);
  };

  return (
    <DemoShell
      title="Aura Botanicals: 3D Skincare Store"
      description="Interactive 3D serum bottle viewer with live shade switching and a working cart: a concept D2C skincare website."
      pathname="/demo/aura-botanicals"
      className="bg-[#f4efe8] text-[#2a2420]"
    >
      {/* Brand nav */}
      <header className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <span className="font-heading italic text-3xl">aura</span>
        <nav className="hidden md:flex gap-8 text-sm text-[#6b6158]" aria-label="Demo brand">
          <a href="#range" className="hover:text-[#2a2420]">Shop</a>
          <a href="#ritual" className="hover:text-[#2a2420]">Ritual</a>
          <a href="#ingredients" className="hover:text-[#2a2420]">Ingredients</a>
        </nav>
        <button
          type="button"
          onClick={() => setCartOpen((o) => !o)}
          className="relative px-4 py-2 rounded-full border border-[#2a2420]/20 text-sm hover:bg-[#2a2420]/5"
          aria-label={`Cart, ${cartCount} items`}
        >
          Bag
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 h-5 min-w-5 px-1 rounded-full text-[11px] text-white flex items-center justify-center" style={{ background: variant.accent }}>
              {cartCount}
            </span>
          )}
        </button>
      </header>

      {/* Hero: product + 3D viewer */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-8 items-center pb-16">
        <Viewer
          mountRef={mountRef}
          status={status}
          className="order-1 lg:order-2 h-[440px] sm:h-[560px] rounded-[2rem] bg-gradient-to-b from-white/70 to-[#ebe2d6]"
          hintClassName="text-white bg-black/40"
        />
        <div className="order-2 lg:order-1">
          <p className="text-xs uppercase tracking-[0.25em] text-[#6b6158]">Clean · Vegan · Made in Kerala</p>
          <h1 className="font-heading italic text-6xl sm:text-7xl leading-[0.9] mt-3">Glow, bottled.</h1>
          <p className="mt-4 text-[#6b6158] max-w-md">
            {variant.note}. Dermatologist-tested, fragrance-free and suitable for Indian skin through every season.
          </p>

          <fieldset className="mt-7">
            <legend className="text-xs uppercase tracking-wider text-[#6b6158] mb-2">Serum</legend>
            <div className="flex flex-wrap gap-2">
              {VARIANTS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={variant.id === v.id}
                  onClick={() => setVariant(v)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm border transition ${
                    variant.id === v.id ? "border-[#2a2420] bg-white" : "border-[#2a2420]/15 hover:border-[#2a2420]/40"
                  }`}
                >
                  <span className="h-3.5 w-3.5 rounded-full" style={{ background: v.liquid }} />
                  {v.short}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-5 flex flex-wrap items-end gap-6">
            <fieldset>
              <legend className="text-xs uppercase tracking-wider text-[#6b6158] mb-2">Size</legend>
              <div className="flex gap-2">
                {SIZES.map((s) => (
                  <button
                    key={s.ml}
                    type="button"
                    aria-pressed={size.ml === s.ml}
                    onClick={() => setSize(s)}
                    className={`px-4 py-2 rounded-full text-sm border ${size.ml === s.ml ? "border-[#2a2420] bg-white" : "border-[#2a2420]/15"}`}
                  >
                    {s.ml} ml
                  </button>
                ))}
              </div>
            </fieldset>
            <div>
              <span className="block text-xs uppercase tracking-wider text-[#6b6158] mb-2">Qty</span>
              <div className="flex items-center rounded-full border border-[#2a2420]/15">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2">−</button>
                <span className="w-6 text-center text-sm" aria-live="polite">{qty}</span>
                <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(9, q + 1))} className="px-3 py-2">+</button>
              </div>
            </div>
          </div>

          <div className="mt-7 flex items-center gap-5">
            <span className="text-3xl font-medium">{formatPrice(unitPrice * qty)}</span>
            <button
              type="button"
              onClick={addToCart}
              className="px-8 py-3.5 rounded-full text-white text-sm font-medium shadow-lg transition active:scale-95"
              style={{ background: variant.accent }}
            >
              Add to bag
            </button>
          </div>
          <p className="mt-3 text-xs text-[#6b6158]">Free shipping over ₹999 · UPI, cards & COD</p>
        </div>
      </section>

      {/* Range */}
      <section id="range" className="bg-white/60 py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className="font-heading italic text-4xl sm:text-5xl">The serum range</h2>
          <div className="mt-8 grid sm:grid-cols-3 gap-5">
            {VARIANTS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setVariant(v);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="text-left rounded-3xl p-6 bg-[#f4efe8] hover:shadow-lg transition group"
              >
                <div className="h-36 rounded-2xl mb-5 flex items-end justify-center" style={{ background: `linear-gradient(160deg, ${v.liquid}55, ${v.liquid}22)` }}>
                  <div className="w-14 h-24 rounded-t-[1.4rem] rounded-b-lg mb-4 shadow-inner" style={{ background: v.liquid, opacity: 0.85 }} />
                </div>
                <div className="font-medium">{v.name}</div>
                <div className="text-sm text-[#6b6158] mt-1">{v.note}</div>
                <div className="mt-3 text-sm">
                  {formatPrice(v.price)} · <span className="underline underline-offset-4 group-hover:no-underline">View in 3D</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Ritual */}
      <section id="ritual" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 grid md:grid-cols-3 gap-8">
        {[
          ["01", "Cleanse", "Start with damp, freshly cleansed skin."],
          ["02", "Apply 3–4 drops", "Press gently into face and neck, avoiding the eye area."],
          ["03", "Seal & protect", "Follow with moisturiser, and SPF 50 in the morning."],
        ].map(([n, t, d]) => (
          <div key={n}>
            <div className="font-heading italic text-5xl" style={{ color: variant.accent }}>{n}</div>
            <h3 className="mt-2 text-lg font-medium">{t}</h3>
            <p className="text-sm text-[#6b6158] mt-1">{d}</p>
          </div>
        ))}
      </section>

      <section id="ingredients" className="max-w-7xl mx-auto px-5 sm:px-8 pb-16">
        <div className="rounded-[2rem] p-8 sm:p-12 text-white" style={{ background: variant.accent }}>
          <h2 className="font-heading italic text-4xl">Nothing to hide</h2>
          <p className="mt-3 max-w-2xl opacity-90">
            Every Aura formula lists 100% of its ingredients and their percentages. No parabens, no sulphates,
            no synthetic fragrance, and never tested on animals.
          </p>
        </div>
      </section>

      {/* Cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Shopping bag">
          <button type="button" aria-label="Close bag" className="absolute inset-0 bg-black/30" onClick={() => setCartOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-full max-w-sm bg-[#f9f5ef] text-[#2a2420] shadow-2xl p-6 flex flex-col">
            <div className="flex items-center justify-between">
              <h2 className="font-heading italic text-3xl">Your bag</h2>
              <button type="button" onClick={() => setCartOpen(false)} className="text-sm underline">Close</button>
            </div>
            <div className="flex-1 overflow-auto mt-6 space-y-4">
              {cart.length === 0 && <p className="text-sm text-[#6b6158]">Your bag is empty.</p>}
              {cart.map((i) => (
                <div key={i.key} className="flex items-center justify-between gap-3 border-b border-[#2a2420]/10 pb-3">
                  <div>
                    <div className="text-sm font-medium">{i.name}</div>
                    <div className="text-xs text-[#6b6158]">{i.ml} ml · × {i.qty}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm">{formatPrice(i.price * i.qty)}</div>
                    <button type="button" className="text-xs underline text-[#6b6158]" onClick={() => setCart((c) => c.filter((x) => x.key !== i.key))}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-[#2a2420]/10">
              <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatPrice(cartTotal)}</span></div>
              <div className="flex justify-between text-sm text-[#6b6158] mt-1">
                <span>Shipping</span><span>{cartTotal >= 999 || cartTotal === 0 ? "Free" : formatPrice(79)}</span>
              </div>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => setCheckoutMsg(true)}
                className="mt-4 w-full py-3.5 rounded-full text-white text-sm font-medium disabled:opacity-40"
                style={{ background: variant.accent }}
              >
                Checkout · {formatPrice(cartTotal + (cartTotal >= 999 || cartTotal === 0 ? 0 : 79))}
              </button>
              {checkoutMsg && (
                <p className="mt-3 text-xs text-[#6b6158]" role="status">
                  Demo store. On a live site this opens Razorpay / UPI checkout. No payment is taken here.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </DemoShell>
  );
};

export default AuraDemo;
