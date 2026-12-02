import { useState, useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Line, Html } from "@react-three/drei";
import Axes from "./Axes";
import VectorArrow from "./VectorArrow";
import CanvasControlsToolbar from "./CanvasControlsToolbar";
import * as THREE from "three";

function UnifiedVisualizer() {
  const [xValue, setX] = useState("2");
  const [yValue, setY] = useState("2");
  const [zValue, setZ] = useState("2");
  const [rValue, setR] = useState("3.46");
  const [thetaValue, setTheta] = useState("0.96");
  const [phiValue, setPhi] = useState("0.79");
  const [rhoValue, setRho] = useState("2.83");
  const [thetaDegrees, setThetaDegrees] = useState("54.7");
  const [phiDegrees, setPhiDegrees] = useState("45.0");
  const [coordSystem, setCoordSystem] = useState<
    "cartesian" | "spherical" | "cylindrical"
  >("cartesian");
  const [showSpherical, setShowSpherical] = useState(true);
  const [showCylindrical, setShowCylindrical] = useState(true);

  const [interactionMode, setInteractionMode] = useState<"rotate" | "pan">("rotate");
  const controlsRef = useRef<any>(null);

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

  const x = Number(xValue) || 0;
  const y = Number(yValue) || 0;
  const z = Number(zValue) || 0;
  const r = Number(rValue) || 0;
  const theta = Number(thetaValue) || 0;
  const phi = Number(phiValue) || 0;
  const rho = Number(rhoValue) || 0;

  // Coordinate syncing logic
  useEffect(() => {
    if (coordSystem === "cartesian") {
      const newR = Math.sqrt(x * x + y * y + z * z);
      const newTheta = newR !== 0 ? Math.acos(z / newR) : 0;
      const newPhi = Math.atan2(y, x);
      const newRho = Math.sqrt(x * x + y * y);
      setR(newR.toFixed(2));
      setTheta(newTheta.toString());
      setPhi(newPhi.toString());
      setThetaDegrees(((newTheta * 180) / Math.PI).toFixed(1));
      setPhiDegrees(((newPhi * 180) / Math.PI).toFixed(1));
      setRho(newRho.toFixed(2));
    }
  }, [xValue, yValue, zValue, coordSystem, x, y, z]);

  useEffect(() => {
    if (coordSystem === "spherical") {
      const newX = r * Math.sin(theta) * Math.cos(phi);
      const newY = r * Math.sin(theta) * Math.sin(phi);
      const newZ = r * Math.cos(theta);
      const newRho = r * Math.sin(theta);
      setX(newX.toFixed(2));
      setY(newY.toFixed(2));
      setZ(newZ.toFixed(2));
      setRho(newRho.toFixed(2));
    }
  }, [rValue, thetaValue, phiValue, coordSystem, r, theta, phi]);

  useEffect(() => {
    if (coordSystem === "cylindrical") {
      const newX = rho * Math.cos(phi);
      const newY = rho * Math.sin(phi);
      const newR = Math.sqrt(rho * rho + z * z);
      const newTheta = newR !== 0 ? Math.acos(z / newR) : 0;
      setX(newX.toFixed(2));
      setY(newY.toFixed(2));
      setR(newR.toFixed(2));
      setTheta(newTheta.toString());
      setThetaDegrees(((newTheta * 180) / Math.PI).toFixed(1));
    }
  }, [rhoValue, phiValue, zValue, coordSystem, rho, phi, z]);

  const segments = 32;
  const arcRadius = Math.min(1.2, Math.max(0.6, r * 0.35));

  const thetaArcPoints: [number, number, number][] = [];
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * theta;
    const xPos = arcRadius * Math.sin(angle) * Math.cos(phi);
    const yPos = arcRadius * Math.sin(angle) * Math.sin(phi);
    const zPos = arcRadius * Math.cos(angle);
    thetaArcPoints.push([xPos, yPos, zPos]);
  }

  const phiArcPoints: [number, number, number][] = [];
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * phi;
    const xPos = arcRadius * Math.cos(angle);
    const yPos = arcRadius * Math.sin(angle);
    phiArcPoints.push([xPos, yPos, 0]);
  }

  const thetaLabelPos: [number, number, number] = [
    (arcRadius + 0.3) * Math.sin(theta / 2) * Math.cos(phi),
    (arcRadius + 0.3) * Math.sin(theta / 2) * Math.sin(phi),
    (arcRadius + 0.3) * Math.cos(theta / 2),
  ];

  const phiLabelPos: [number, number, number] = [
    (arcRadius + 0.3) * Math.cos(phi / 2),
    (arcRadius + 0.3) * Math.sin(phi / 2),
    0,
  ];

  return (
    <div className="flex flex-col items-center gap-4 p-4">
      {/* 3D Canvas Box */}
      <div
        className="relative overflow-hidden rounded-lg border-2 border-blue-600 bg-gray-50"
        style={{ height: "auto", width: "100%", maxWidth: 800, aspectRatio: "8 / 5", zIndex: 0 }}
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
          camera={{ position: [5, 2, 5] }}
        >
          <ambientLight intensity={0.6} />
          <pointLight position={[10, 10, 10]} />
          <OrbitControls
            ref={controlsRef}
            makeDefault
            mouseButtons={{
              LEFT: interactionMode === "rotate" ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN,
              MIDDLE: THREE.MOUSE.DOLLY,
              RIGHT: interactionMode === "rotate" ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE,
            }}
          />
          <Axes length={10} width={2} fontPosition={5.5} interval={2} />

          {/* Cylinder Mesh */}
          {showCylindrical && (
            <mesh position={[0, 0, z / 2]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[rho, rho, z, 64]} />
              <meshStandardMaterial color="#f97316" transparent opacity={0.35} />
            </mesh>
          )}

          {/* Sphere Mesh */}
          {showSpherical && (
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[Math.max(0.01, r), 64, 64]} />
              <meshStandardMaterial
                color="#3b82f6"
                transparent
                opacity={0.35}
                depthWrite={false}
              />
            </mesh>
          )}

          <VectorArrow vector={[x, y, z]} color="red" label="P" />
          <Line
            points={[
              [0, 0, 0],
              [x, y, 0],
            ]}
            color="blue"
            dashed
            dashSize={0.2}
            gapSize={0.1}
          />
          <Line
            points={[
              [x, y, 0],
              [x, y, z],
            ]}
            color="green"
            dashed
            dashSize={0.2}
            gapSize={0.1}
          />
          <Line points={thetaArcPoints} color="red" />
          <Line points={phiArcPoints} color="blue" />

          <Html position={[x / 2, y / 2, z / 2]} center distanceFactor={8}>
            <div
              style={{
                color: "purple",
                whiteSpace: "nowrap",
                userSelect: "none",
                fontSize: "18px",
                fontWeight: 600,
                textShadow: "0 0 4px rgba(255,255,255,0.8)",
              }}
            >
              r = {r.toFixed(2)}
            </div>
          </Html>
          <Html
            position={thetaLabelPos}
            center
            distanceFactor={8}
          >
            <div
              style={{
                color: "red",
                whiteSpace: "nowrap",
                userSelect: "none",
                fontSize: "18px",
                fontWeight: 600,
                textShadow: "0 0 4px rgba(255,255,255,0.8)",
              }}
            >
              &theta; = {((theta * 180) / Math.PI).toFixed(1)}°
            </div>
          </Html>
          <Html
            position={phiLabelPos}
            center
            distanceFactor={8}
          >
            <div
              style={{
                color: "blue",
                whiteSpace: "nowrap",
                userSelect: "none",
                fontSize: "18px",
                fontWeight: 600,
                textShadow: "0 0 4px rgba(255,255,255,0.8)",
              }}
            >
              &phi; = {((phi * 180) / Math.PI).toFixed(1)}°
            </div>
          </Html>
        </Canvas>
      </div>

      {/* Axis Legend Bar */}
      <div className="flex justify-center items-center gap-8 py-3 bg-gray-50 border-t text-sm font-medium">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500"></span>
          <span>X-axis</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-500"></span>
          <span>Y-axis</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-blue-500"></span>
          <span>Z-axis</span>
        </div>
      </div>

      {/* Surface Mesh Toggles */}
      <div className="flex items-center gap-6 text-sm">
        <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700 select-none">
          <input
            type="checkbox"
            checked={showSpherical}
            onChange={() => setShowSpherical(!showSpherical)}
            className="rounded accent-blue-600"
          />
          <span>Sphere Mesh (r)</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700 select-none">
          <input
            type="checkbox"
            checked={showCylindrical}
            onChange={() => setShowCylindrical(!showCylindrical)}
            className="rounded accent-orange-500"
          />
          <span>Cylinder Mesh (&rho;)</span>
        </label>
      </div>

      {/* Coordinate Inputs */}
      <div className="flex flex-wrap justify-center gap-8 text-sm mt-2">
        <div>
          <h2 className="font-bold mb-2">Cartesian Coordinates:</h2>
          <div className="flex gap-4">
            <label>
              X:{" "}
              <input
                type="number"
                step="0.1"
                value={xValue}
                onChange={(e) => {
                  setX(e.target.value);
                  setCoordSystem("cartesian");
                }}
                className="border p-1 ml-1 w-20"
              />
            </label>
            <label>
              Y:{" "}
              <input
                type="number"
                step="0.1"
                value={yValue}
                onChange={(e) => {
                  setY(e.target.value);
                  setCoordSystem("cartesian");
                }}
                className="border p-1 ml-1 w-20"
              />
            </label>
            <label>
              Z:{" "}
              <input
                type="number"
                step="0.1"
                value={zValue}
                onChange={(e) => {
                  setZ(e.target.value);
                  setCoordSystem("cartesian");
                }}
                className="border p-1 ml-1 w-20"
              />
            </label>
          </div>
        </div>

        <div>
          <h2 className="font-bold mb-2">Cylindrical Coordinates:</h2>
          <div className="flex gap-4">
            <label>
              &rho;:{" "}
              <input
                type="number"
                step="0.1"
                min="0"
                value={rhoValue}
                onChange={(e) => {
                  setRho(e.target.value);
                  setCoordSystem("cylindrical");
                }}
                className="border p-1 ml-1 w-20"
              />
            </label>
            <label>
              &phi;&deg;:{" "}
              <input
                type="number"
                step="1"
                value={phiDegrees}
                onChange={(e) => {
                  setPhiDegrees(e.target.value);
                  const degrees = Number(e.target.value) || 0;
                  setPhi(String((degrees * Math.PI) / 180));
                  setCoordSystem("cylindrical");
                }}
                className="border p-1 ml-1 w-20"
              />
            </label>
            <label>
              Z:{" "}
              <input
                type="number"
                step="0.1"
                value={zValue}
                onChange={(e) => {
                  setZ(e.target.value);
                  setCoordSystem("cylindrical");
                }}
                className="border p-1 ml-1 w-20"
              />
            </label>
          </div>
        </div>

        <div>
          <h2 className="font-bold mb-2">Spherical Coordinates:</h2>
          <div className="flex gap-4">
            <label>
              r:{" "}
              <input
                type="number"
                step="0.1"
                min="0"
                value={rValue}
                onChange={(e) => {
                  setR(e.target.value);
                  setCoordSystem("spherical");
                }}
                className="border p-1 ml-1 w-20"
              />
            </label>
            <label>
              &theta;&deg;:{" "}
              <input
                type="number"
                step="1"
                min="0"
                max="180"
                value={thetaDegrees}
                onChange={(e) => {
                  setThetaDegrees(e.target.value);
                  const degrees = Number(e.target.value) || 0;
                  setTheta(String((degrees * Math.PI) / 180));
                  setCoordSystem("spherical");
                }}
                className="border p-1 ml-1 w-20"
              />
            </label>
            <label>
              &phi;&deg;:{" "}
              <input
                type="number"
                step="1"
                value={phiDegrees}
                onChange={(e) => {
                  setPhiDegrees(e.target.value);
                  const degrees = Number(e.target.value) || 0;
                  setPhi(String((degrees * Math.PI) / 180));
                  setCoordSystem("spherical");
                }}
                className="border p-1 ml-1 w-20"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UnifiedVisualizer;
