import React, { useState, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html, Edges, Line } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { BlockMath, InlineMath } from "react-katex";
import "katex/dist/katex.min.css";
import Axes from "@/components/Axes";
import VectorArrow from "@/components/VectorArrow";
import CanvasControlsToolbar from "@/components/CanvasControlsToolbar";

/* ─── Tab Metadata & Academic Descriptions ───────────────────────────────── */
type TabKey = "length" | "area_x" | "area_y" | "area_z" | "volume";

interface TabMeta {
  label: string;
  title: string;
  color: string;
  badgeColor: string;
  formula: string;
  edges: string;
  integralUse: string;
  integralText: string;
}

const TABS: Record<TabKey, TabMeta> = {
  length: {
    label: "dl · Length",
    title: "Differential Displacement Vector",
    color: "#f59e0b",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
    formula:
      "d\\mathbf{l} = dx\\,\\hat{a}_x + dy\\,\\hat{a}_y + dz\\,\\hat{a}_z",
    edges: "Vector sum of dx, dy, and dz along the space diagonal from P to Q.",
    integralUse: "\\int_C \\mathbf{A} \\cdot d\\mathbf{l}",
    integralText: "Line integral (evaluates work, circulation)",
  },
  area_x: {
    label: "dSx · Area X",
    title: "Differential Surface Area (Normal to X)",
    color: "#ef4444",
    badgeColor: "bg-red-100 text-red-800 border-red-300",
    formula: "d\\mathbf{S}_x = \\pm\\,dy\\,dz\\,\\hat{a}_x",
    edges: "Formed by edges dy and dz; independent of dx (normal along ±âx).",
    integralUse: "\\iint_S \\mathbf{A} \\cdot d\\mathbf{S}",
    integralText: "Surface integral across normal plane (evaluates flux)",
  },
  area_y: {
    label: "dSy · Area Y",
    title: "Differential Surface Area (Normal to Y)",
    color: "#22c55e",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
    formula: "d\\mathbf{S}_y = \\pm\\,dx\\,dz\\,\\hat{a}_y",
    edges: "Formed by edges dx and dz; independent of dy (normal along ±ây).",
    integralUse: "\\iint_S \\mathbf{A} \\cdot d\\mathbf{S}",
    integralText: "Surface integral across normal plane (evaluates flux)",
  },
  area_z: {
    label: "dSz · Area Z",
    title: "Differential Surface Area (Normal to Z)",
    color: "#3b82f6",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-300",
    formula: "d\\mathbf{S}_z = \\pm\\,dx\\,dy\\,\\hat{a}_z",
    edges: "Formed by edges dx and dy; independent of dz (normal along ±âz).",
    integralUse: "\\iint_S \\mathbf{A} \\cdot d\\mathbf{S}",
    integralText: "Surface integral across normal plane (evaluates flux)",
  },
  volume: {
    label: "dv · Volume",
    title: "Differential Volume Element",
    color: "#a855f7",
    badgeColor: "bg-purple-100 text-purple-800 border-purple-300",
    formula: "dv = dx\\,dy\\,dz",
    edges: "Scalar product of all three orthogonal edges dx, dy, and dz.",
    integralUse: "\\iiint_V \\rho_v\\,dv",
    integralText: "Volume integral (evaluates total charge or mass)",
  },
};

/* ─── 3D Differential Scene Component ────────────────────────────────────── */
function DifferentialScene({ viewMode }: { viewMode: TabKey }) {
  const P: [number, number, number] = [1.4, 1.4, 1.4];
  const dx = 2.4;
  const dy = 1.8;
  const dz = 1.4;
  const cc: [number, number, number] = [
    P[0] + dx / 2,
    P[1] + dy / 2,
    P[2] + dz / 2,
  ];

  return (
    <group>
      <Axes length={8} width={2} fontPosition={4.5} interval={2} />

      {/* Dashed Spatial Projection Lines from P(x, y, z) to reference plane & axes */}
      <Line
        points={[P, [P[0], 0, P[2]]]}
        color="#94a3b8"
        lineWidth={1.2}
        dashed
        dashSize={0.14}
        gapSize={0.1}
      />
      <Line
        points={[
          [P[0], 0, P[2]],
          [P[0], 0, 0],
        ]}
        color="#94a3b8"
        lineWidth={1.2}
        dashed
        dashSize={0.14}
        gapSize={0.1}
      />
      <Line
        points={[
          [P[0], 0, P[2]],
          [0, 0, P[2]],
        ]}
        color="#94a3b8"
        lineWidth={1.2}
        dashed
        dashSize={0.14}
        gapSize={0.1}
      />

      {/* Point P marker */}
      <mesh position={P}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color="#2563eb" />
      </mesh>
      <Html
        position={[P[0] - 0.4, P[1] - 0.35, P[2] - 0.1]}
        center
        distanceFactor={8}
      >
        <div className="bg-white/95 text-blue-700 font-bold text-xs px-1.5 py-0.5 rounded shadow border border-blue-200 whitespace-nowrap select-none">
          P(x, y, z)
        </div>
      </Html>

      {/* Wireframe cuboid bounding box */}
      <mesh position={cc}>
        <boxGeometry args={[dx, dy, dz]} />
        <Edges scale={1} threshold={15} color="#64748b" />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Volume Display */}
      {viewMode === "volume" && (
        <group>
          <mesh position={cc}>
            <boxGeometry args={[dx, dy, dz]} />
            <meshStandardMaterial
              color="#a855f7"
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
            />
          </mesh>
          <Html position={cc} center distanceFactor={8}>
            <div className="text-purple-800 font-bold text-base bg-white/80 px-2 py-0.5 rounded shadow-sm border border-purple-200 select-none">
              dv = dx·dy·dz
            </div>
          </Html>
        </group>
      )}

      {/* Length Display */}
      {viewMode === "length" && (
        <group>
          <VectorArrow
            vector={[dx, dy, dz]}
            origin={P}
            color="#f59e0b"
            label="dl"
          />
          <VectorArrow
            vector={[dx, 0, 0]}
            origin={P}
            color="#ef4444"
            label="dx âx"
          />
          <VectorArrow
            vector={[0, dy, 0]}
            origin={[P[0] + dx, P[1], P[2]]}
            color="#22c55e"
            label="dy ây"
          />
          <VectorArrow
            vector={[0, 0, dz]}
            origin={[P[0] + dx, P[1] + dy, P[2]]}
            color="#3b82f6"
            label="dz âz"
          />
          <mesh position={[P[0] + dx, P[1] + dy, P[2] + dz]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshBasicMaterial color="#2563eb" />
          </mesh>
          <Html
            position={[P[0] + dx + 0.45, P[1] + dy + 0.4, P[2] + dz + 0.1]}
            center
            distanceFactor={8}
          >
            <div className="bg-white/95 text-blue-700 font-bold text-xs px-1.5 py-0.5 rounded shadow border border-blue-200 whitespace-nowrap select-none">
              Q(x+dx, y+dy, z+dz)
            </div>
          </Html>
        </group>
      )}

      {/* Area X Display (dy * dz, normal along +x) */}
      {viewMode === "area_x" && (
        <group>
          <mesh position={[P[0] + dx, cc[1], cc[2]]}>
            <boxGeometry args={[0.03, dy, dz]} />
            <meshStandardMaterial
              color="#ef4444"
              transparent
              opacity={0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
          <VectorArrow
            vector={[1.5, 0, 0]}
            origin={[P[0] + dx, cc[1], cc[2]]}
            color="#ef4444"
            label="dSx"
          />
        </group>
      )}

      {/* Area Y Display (dx * dz, normal along +y) */}
      {viewMode === "area_y" && (
        <group>
          <mesh position={[cc[0], P[1] + dy, cc[2]]}>
            <boxGeometry args={[dx, 0.03, dz]} />
            <meshStandardMaterial
              color="#22c55e"
              transparent
              opacity={0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
          <VectorArrow
            vector={[0, 1.5, 0]}
            origin={[cc[0], P[1] + dy, cc[2]]}
            color="#22c55e"
            label="dSy"
          />
        </group>
      )}

      {/* Area Z Display (dx * dy, normal along +z) */}
      {viewMode === "area_z" && (
        <group>
          <mesh position={[cc[0], cc[1], P[2] + dz]}>
            <boxGeometry args={[dx, dy, 0.03]} />
            <meshStandardMaterial
              color="#3b82f6"
              transparent
              opacity={0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
          <VectorArrow
            vector={[0, 0, 1.5]}
            origin={[cc[0], cc[1], P[2] + dz]}
            color="#3b82f6"
            label="dSz"
          />
        </group>
      )}
    </group>
  );
}

/* ─── Interactive Demo Component ─────────────────────────────────────────── */
function DifferentialElementsDemo() {
  const [viewMode, setViewMode] = useState<TabKey>("volume");
  const meta = TABS[viewMode];

  const [interactionMode, setInteractionMode] = useState<"rotate" | "pan">(
    "rotate",
  );
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const handleZoomIn = () => {
    if (controlsRef.current) {
      const camera = controlsRef.current.object;
      camera.zoom *= 1.2;
      camera.updateProjectionMatrix();
    }
  };

  const handleZoomOut = () => {
    if (controlsRef.current) {
      const camera = controlsRef.current.object;
      camera.zoom /= 1.2;
      camera.updateProjectionMatrix();
    }
  };

  const resetCamera = () => {
    if (controlsRef.current) {
      const camera = controlsRef.current.object;
      camera.zoom = 1;
      camera.updateProjectionMatrix();
      controlsRef.current.reset();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      {/* Top Bar: Element Selector Tabs */}
      <div className="flex flex-wrap justify-center gap-2">
        {(Object.keys(TABS) as TabKey[]).map((id) => {
          const tabMeta = TABS[id];
          const active = viewMode === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setViewMode(id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all border ${
                active
                  ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {tabMeta.label}
            </button>
          );
        })}
      </div>

      {/* 3D Visualization Box */}
      <div
        className="relative overflow-hidden rounded-lg border-2 border-blue-600 bg-gray-50"
        style={{ height: 500, width: 800, zIndex: 0 }}
      >
        <CanvasControlsToolbar
          interactionMode={interactionMode}
          setInteractionMode={setInteractionMode}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onReset={resetCamera}
        />
        <Canvas
          style={{ height: "100%", width: "100%" }}
          camera={{ position: [7.5, 5.5, 7.5], fov: 45 }}
        >
          <ambientLight intensity={0.65} />
          <directionalLight position={[10, 15, 10]} intensity={1.0} />
          <OrbitControls
            ref={controlsRef}
            makeDefault
            mouseButtons={{
              LEFT:
                interactionMode === "rotate"
                  ? THREE.MOUSE.ROTATE
                  : THREE.MOUSE.PAN,
              MIDDLE: THREE.MOUSE.DOLLY,
              RIGHT:
                interactionMode === "rotate"
                  ? THREE.MOUSE.PAN
                  : THREE.MOUSE.ROTATE,
            }}
          />
          <DifferentialScene viewMode={viewMode} />
        </Canvas>
      </div>

      {/* Axis Legend Bar */}
      <div className="flex justify-center items-center gap-8 py-3 bg-gray-50 border-t text-sm font-medium">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500"></span>
          <span>X-axis (dx)</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-500"></span>
          <span>Y-axis (dy)</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-blue-500"></span>
          <span>Z-axis (dz)</span>
        </div>
      </div>

      {/* Bottom Synced Formula & Integral Panel */}
      <div className="w-full max-w-[800px] mt-2 space-y-3">
        <div className="flex items-center justify-between">
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-full border ${meta.badgeColor}`}
          >
            {meta.label}
          </span>
          <span className="text-xs text-slate-500 font-medium">{meta.title}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-2xs flex flex-col justify-between">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Differential Formula
            </div>
            <div className="py-2 text-center text-lg overflow-x-auto">
              <BlockMath math={meta.formula} />
            </div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed border-t border-slate-100 pt-2">
              {meta.edges}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-2xs flex flex-col justify-between">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Typical Integral Form
            </div>
            <div className="py-2 text-center text-lg">
              <BlockMath math={meta.integralUse} />
            </div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed border-t border-slate-100 pt-2 text-center">
              {meta.integralText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Page Export ───────────────────────────────────────────────────── */
const VectorCalculusIntroPage = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col border-t border-slate-300">
      <div className="text-xl sm:text-2xl lg:text-3xl font-black uppercase text-center py-8">
        Differential Length, Area and Volume
      </div>

      {/* Interactive Demo Section */}
      <div className="pb-10">
        <div className="text-xl font-black uppercase text-center py-6">
          INTERACTIVE DEMO
        </div>
        <div className="flex justify-center overflow-x-auto">
          <div className="min-w-[320px] max-w-[90vw] sm:max-w-[500px] md:max-w-[600px] lg:max-w-[700px]">
            <DifferentialElementsDemo />
          </div>
        </div>
      </div>

      {/* Theory & Mathematical Exposition */}
      <div className="space-y-8 text-sm sm:text-base mb-16">
        {/* Overview */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 space-y-3">
          <h2 className="text-lg sm:text-xl font-black uppercase tracking-wide text-slate-900">
            Cartesian Coordinate System
          </h2>
          <p className="leading-relaxed text-slate-600 max-w-3xl">
            Differential elements are the building blocks of{" "}
            <strong className="font-semibold text-slate-900">line</strong>,{" "}
            <strong className="font-semibold text-slate-900">surface</strong>,
            and <strong className="font-semibold text-slate-900">volume</strong>{" "}
            integrals in Vector Calculus. In Cartesian coordinates, consider an
            infinitesimal cuboid with edges <InlineMath math="dx" />,{" "}
            <InlineMath math="dy" />, and <InlineMath math="dz" /> parallel to
            the coordinate axes.
          </p>
        </div>

        {/* 1. Differential Length */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              1. Differential Displacement (Length)
            </h3>
          </div>

          <p className="text-slate-600 leading-relaxed max-w-2xl">
            Vector along the space diagonal from{" "}
            <InlineMath math="P(x, y, z)" /> to{" "}
            <InlineMath math="Q(x+dx,\,y+dy,\,z+dz)" />:
          </p>

          <div className="flex justify-center items-center py-6 px-4 bg-slate-50 rounded-lg border border-slate-200 overflow-x-auto">
            <div className="text-lg sm:text-xl md:text-2xl">
              <BlockMath
                math={`d\\mathbf{l} = dx\\,\\hat{a}_x + dy\\,\\hat{a}_y + dz\\,\\hat{a}_z`}
              />
            </div>
          </div>
        </section>

        {/* 2. Differential Normal Surface Area */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              2. Differential Normal Surface Area
            </h3>
          </div>

          <p className="text-slate-600 leading-relaxed max-w-2xl">
            Area vectors directed perpendicular to each planar face along its
            outward unit normal:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-xs font-bold text-red-600 uppercase tracking-wider mb-2">
                Normal to X-Axis
              </div>
              <BlockMath
                math={`d\\mathbf{S}_x = \\pm\\,dy\\,dz\\,\\hat{a}_x`}
              />
            </div>
            <div className="text-center p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-2">
                Normal to Y-Axis
              </div>
              <BlockMath
                math={`d\\mathbf{S}_y = \\pm\\,dx\\,dz\\,\\hat{a}_y`}
              />
            </div>
            <div className="text-center p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
                Normal to Z-Axis
              </div>
              <BlockMath
                math={`d\\mathbf{S}_z = \\pm\\,dx\\,dy\\,\\hat{a}_z`}
              />
            </div>
          </div>
        </section>

        {/* 3. Differential Volume */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              3. Differential Volume
            </h3>
          </div>

          <p className="text-slate-600 leading-relaxed max-w-2xl">
            Scalar volume enclosed by the infinitesimal cuboid:
          </p>

          <div className="flex justify-center items-center py-6 px-4 bg-slate-50 rounded-lg border border-slate-200 overflow-x-auto">
            <div className="text-lg sm:text-xl md:text-2xl">
              <BlockMath math={`dv = dx\\,dy\\,dz`} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default VectorCalculusIntroPage;
