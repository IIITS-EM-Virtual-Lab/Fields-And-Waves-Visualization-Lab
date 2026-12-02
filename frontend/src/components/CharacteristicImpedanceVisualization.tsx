import { useState, useMemo } from "react";
import {
  calculateDerivedValues,
  magnitude,
  phase,
} from "../pages/transmission-line/transmissionLineMath";

import { BlockMath } from "react-katex";
import "katex/dist/katex.min.css";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from "recharts";

const formatFreq = (f: number): string => {
  if (f >= 1e9) return `${(f / 1e9).toFixed(2)} GHz`;
  if (f >= 1e6) return `${(f / 1e6).toFixed(2)} MHz`;
  if (f >= 1e3) return `${(f / 1e3).toFixed(0)} kHz`;
  return `${f.toFixed(0)} Hz`;
};

const formatComplex = (re: number, im: number): string => {
  const sign = im < 0 ? "-" : "+";
  return `${re.toFixed(2)} ${sign} j${Math.abs(im).toFixed(2)} Ω`;
};

type SimulatorMode = "general" | "lossless" | "distortionless";
type SimulatorTab = "z0" | "propagation";

interface GraphDataPoint {
  frequency: number;
  R0: number;
  X0: number;
  magZ0: number;
  alpha: number;
  vpMm: number;
}

export default function CharacteristicImpedanceVisualization() {
  // mode: "general" | "lossless" | "distortionless"
  const [mode, setMode] = useState<SimulatorMode>("general");
  const [R, setR] = useState(0.5); // Ω/m
  const [L, setL] = useState(250e-9); // H/m (250 nH/m -> 50 Ω with 100 pF/m)
  const [C, setC] = useState(100e-12); // F/m (100 pF/m)
  const [G, setG] = useState(0.002); // S/m
  const [frequency, setFrequency] = useState(1e6); // Hz
  const [activeTab, setActiveTab] = useState<SimulatorTab>("z0"); // "z0" | "propagation"

  const isLossless = mode === "lossless";
  const isDistortionless = mode === "distortionless";

  // Enforce Heaviside condition (RC = LG => G = RC / L) in Distortionless mode
  const effectiveR = isLossless ? 0 : R;
  const effectiveG = isLossless ? 0 : isDistortionless ? (R * C) / L : G;

  const losslessZ0 = Math.sqrt(L / C);

  const results = useMemo(() => {
    return calculateDerivedValues(
      effectiveR,
      L,
      effectiveG,
      C,
      frequency,
      isLossless,
    );
  }, [effectiveR, L, effectiveG, C, frequency, isLossless]);

  const graphData = useMemo(() => {
    const data: GraphDataPoint[] = [];
    for (let f = 1e5; f <= 1e8; f *= 1.12) {
      const res = calculateDerivedValues(
        effectiveR,
        L,
        effectiveG,
        C,
        f,
        isLossless,
      );
      data.push({
        frequency: f,
        R0: Number(res.Z0.re.toFixed(3)),
        X0: Number(res.Z0.im.toFixed(3)),
        magZ0: Number(magnitude(res.Z0).toFixed(3)),
        alpha: res.alpha,
        vpMm: res.vp / 1e6, // Mm/s
      });
    }
    return data;
  }, [effectiveR, L, effectiveG, C, isLossless]);

  const activeFormula =
    mode === "lossless"
      ? "Z_0 = \\sqrt{\\frac{L}{C}} + j0"
      : mode === "distortionless"
        ? "Z_0 = \\sqrt{\\frac{L}{C}} + j0 \\quad \\text{(since } RC = LG\\text{)}"
        : "Z_0 = \\sqrt{\\frac{R + j\\omega L}{G + j\\omega C}} = R_0 + jX_0";

  return (
    <section className="my-10 rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Distributed Transmission Line Parameters
          </h2>
        </div>

        {/* Mode Selector (Matches Sadiku Table 11.2) */}
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 self-start sm:self-auto">
          {(
            [
              { id: "general", label: "General" },
              { id: "lossless", label: "Lossless" },
              { id: "distortionless", label: "Distortionless" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setMode(item.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                mode === item.id
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top Grid: Controls (Left) + Equation & Results (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-slate-200">
        {/* LEFT: Parameter Controls */}
        <div className="lg:col-span-5 p-6 border-b lg:border-b-0 lg:border-r border-slate-200 space-y-5 bg-slate-50/40">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Line Parameters
          </div>

          {/* R Slider */}
          <div className={isLossless ? "opacity-40 pointer-events-none" : ""}>
            <div className="flex justify-between text-sm mb-1">
              <label className="font-medium text-slate-700">
                Resistance (R)
              </label>
              <span className="font-mono text-slate-900">
                {effectiveR.toFixed(2)} Ω/m
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="0.1"
              value={R}
              onChange={(e) => setR(Number(e.target.value))}
              className="w-full accent-slate-800 cursor-pointer"
            />
          </div>

          {/* G Slider */}
          <div
            className={
              isLossless || isDistortionless
                ? "opacity-50 pointer-events-none"
                : ""
            }
          >
            <div className="flex justify-between text-sm mb-1">
              <label className="font-medium text-slate-700">
                Conductance (G){" "}
                {isDistortionless && (
                  <span className="text-xs text-blue-600 font-normal">
                    (auto: RC/L)
                  </span>
                )}
              </label>
              <span className="font-mono text-slate-900">
                {(effectiveG * 1e3).toFixed(3)} mS/m
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="0.05"
              step="0.0005"
              value={effectiveG}
              onChange={(e) => setG(Number(e.target.value))}
              className="w-full accent-slate-800 cursor-pointer"
            />
          </div>

          {/* L Slider */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <label className="font-medium text-slate-700">
                Inductance (L)
              </label>
              <span className="font-mono text-slate-900">
                {(L * 1e9).toFixed(0)} nH/m
              </span>
            </div>
            <input
              type="range"
              min="50e-9"
              max="1000e-9"
              step="5e-9"
              value={L}
              onChange={(e) => setL(Number(e.target.value))}
              className="w-full accent-slate-800 cursor-pointer"
            />
          </div>

          {/* C Slider */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <label className="font-medium text-slate-700">
                Capacitance (C)
              </label>
              <span className="font-mono text-slate-900">
                {(C * 1e12).toFixed(0)} pF/m
              </span>
            </div>
            <input
              type="range"
              min="10e-12"
              max="500e-12"
              step="5e-12"
              value={C}
              onChange={(e) => setC(Number(e.target.value))}
              className="w-full accent-slate-800 cursor-pointer"
            />
          </div>

          {/* Frequency Slider (Logarithmic feel via exponent) */}
          <div className="pt-2 border-t border-slate-200">
            <div className="flex justify-between text-sm mb-1">
              <label className="font-medium text-slate-700">
                Operating Frequency (f)
              </label>
              <span className="font-mono font-semibold text-blue-700">
                {formatFreq(frequency)}
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="8"
              step="0.02"
              value={Math.log10(frequency)}
              onChange={(e) =>
                setFrequency(Math.pow(10, Number(e.target.value)))
              }
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono mt-1">
              <span>100 kHz</span>
              <span>1 MHz</span>
              <span>10 MHz</span>
              <span>100 MHz</span>
            </div>
          </div>
        </div>

        {/* RIGHT: Active Equation & Computed Metrics */}
        <div className="lg:col-span-7 p-6 flex flex-col justify-between gap-6">
          {/* Active Formula Box */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-center overflow-x-auto">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Active Characteristic Impedance Formula
            </div>
            <BlockMath math={activeFormula} />
          </div>

          {/* Primary Z0 Highlight */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3.5 sm:col-span-2">
              <div className="text-xs font-medium text-blue-700">
                Characteristic Impedance (Z₀)
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 mt-1">
                {formatComplex(results.Z0.re, results.Z0.im)}
              </div>
              <div className="text-xs text-slate-500 mt-1 font-mono">
                |Z₀| = {magnitude(results.Z0).toFixed(2)} Ω &nbsp;|&nbsp; ∠Z₀ ={" "}
                {((phase(results.Z0) * 180) / Math.PI).toFixed(2)}°
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-3.5">
              <div className="text-xs font-medium text-slate-500">
                High-Freq Limit √(L/C)
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 mt-1">
                {losslessZ0.toFixed(2)} Ω
              </div>
              <div className="text-xs text-slate-400 mt-1">Lossless Z₀</div>
            </div>
          </div>

          {/* Secondary Propagation Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <MetricCard
              label="Attenuation (α)"
              value={`${results.alpha.toExponential(2)}`}
              unit="Np/m"
            />
            <MetricCard
              label="Phase Const (β)"
              value={`${results.beta.toExponential(2)}`}
              unit="rad/m"
            />
            <MetricCard
              label="Phase Velocity (vₚ)"
              value={`${(results.vp / 1e6).toFixed(2)}`}
              unit="Mm/s"
            />
            <MetricCard
              label="Wavelength (λ)"
              value={
                results.wavelength >= 1
                  ? `${results.wavelength.toFixed(2)}`
                  : `${(results.wavelength * 100).toFixed(2)}`
              }
              unit={results.wavelength >= 1 ? "m" : "cm"}
            />
          </div>
        </div>
      </div>

      {/* Bottom Section: Tabbed Frequency Response Charts */}
      <div className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              onClick={() => setActiveTab("z0")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition ${
                activeTab === "z0"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Characteristic Impedance vs Frequency
            </button>

            <button
              onClick={() => setActiveTab("propagation")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition ${
                activeTab === "propagation"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Propagation Characteristics vs Frequency
            </button>
          </div>
          <span className="text-xs text-slate-500">
            Dashed vertical line marks operating frequency (
            {formatFreq(frequency)})
          </span>
        </div>

        {activeTab === "z0" ? (
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={graphData}
                margin={{ top: 10, right: 24, left: 10, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="frequency"
                  type="number"
                  scale="log"
                  domain={[1e5, 1e8]}
                  tickFormatter={formatFreq}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  label={{
                    value: "Impedance (Ω)",
                    angle: -90,
                    position: "insideLeft",
                    style: { fontSize: 12, fill: "#475569" },
                  }}
                />
                <Tooltip
                  labelFormatter={(v) => `Frequency: ${formatFreq(Number(v))}`}
                  formatter={(val, name) => [
                    `${Number(val).toFixed(2)} Ω`,
                    name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <ReferenceLine
                  x={frequency}
                  stroke="#64748b"
                  strokeDasharray="4 4"
                />
                <ReferenceLine
                  y={losslessZ0}
                  stroke="#94a3b8"
                  strokeDasharray="3 3"
                  label={{
                    value: `√(L/C) = ${losslessZ0.toFixed(1)} Ω`,
                    position: "insideTopRight",
                    fill: "#64748b",
                    fontSize: 11,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="R0"
                  name="Real Part R₀"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="X0"
                  name="Imaginary Part X₀"
                  stroke="#dc2626"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Attenuation Chart */}
            <div className="rounded-lg border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-slate-800 mb-3">
                Attenuation Constant α vs Frequency
              </h3>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={graphData}
                    margin={{ top: 10, right: 16, left: 10, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="frequency"
                      type="number"
                      scale="log"
                      domain={[1e5, 1e8]}
                      tickFormatter={formatFreq}
                      tick={{ fontSize: 11, fill: "#64748b" }}
                    />
                    <YAxis
                      tickFormatter={(v) => v.toExponential(1)}
                      tick={{ fontSize: 11, fill: "#64748b" }}
                    />
                    <Tooltip
                      labelFormatter={(v) => `f = ${formatFreq(Number(v))}`}
                      formatter={(v) => [
                        `${Number(v).toExponential(3)} Np/m`,
                        "α",
                      ]}
                    />
                    <ReferenceLine
                      x={frequency}
                      stroke="#64748b"
                      strokeDasharray="4 4"
                    />
                    <Line
                      type="monotone"
                      dataKey="alpha"
                      stroke="#dc2626"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Phase Velocity Chart */}
            <div className="rounded-lg border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-slate-800 mb-3">
                Phase Velocity vₚ vs Frequency
              </h3>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={graphData}
                    margin={{ top: 10, right: 16, left: 10, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="frequency"
                      type="number"
                      scale="log"
                      domain={[1e5, 1e8]}
                      tickFormatter={formatFreq}
                      tick={{ fontSize: 11, fill: "#64748b" }}
                    />
                    <YAxis
                      tickFormatter={(v) => v.toFixed(1)}
                      tick={{ fontSize: 11, fill: "#64748b" }}
                      label={{
                        value: "Mm/s",
                        angle: -90,
                        position: "insideLeft",
                        style: { fontSize: 11, fill: "#475569" },
                      }}
                    />
                    <Tooltip
                      labelFormatter={(v) => `f = ${formatFreq(Number(v))}`}
                      formatter={(v) => [`${Number(v).toFixed(2)} Mm/s`, "vₚ"]}
                    />
                    <ReferenceLine
                      x={frequency}
                      stroke="#64748b"
                      strokeDasharray="4 4"
                    />
                    <Line
                      type="monotone"
                      dataKey="vpMm"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

interface MetricCardProps {
  label: string;
  value: string;
  unit: string;
}

function MetricCard({ label, value, unit }: MetricCardProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
      <div className="text-[11px] font-medium text-slate-500">{label}</div>
      <div className="text-sm font-bold font-mono text-slate-900 mt-1">
        {value}{" "}
        <span className="text-xs font-normal text-slate-500">{unit}</span>
      </div>
    </div>
  );
}
