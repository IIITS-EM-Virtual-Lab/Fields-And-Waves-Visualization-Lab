import UnifiedVisualizer from "@/components/UnifiedVisualizer";
import { BlockMath, InlineMath } from "react-katex";
import { Link } from "react-router-dom";
import "katex/dist/katex.min.css";

const CartesianCylindricalSphericalPage = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col border-t border-slate-300">
      {/* Title */}
      <div className="text-xl sm:text-2xl lg:text-3xl font-black uppercase text-center py-10 tracking-wide text-slate-900">
        Cartesian, Cylindrical &amp; Spherical Coordinate Systems
      </div>

      {/* Interactive Demo */}
      <div className="pb-10">
        <div className="text-xl font-black uppercase text-center py-6">
          INTERACTIVE DEMO
        </div>
        <div className="flex justify-center overflow-x-auto">
          <div className="min-w-[320px] max-w-[90vw] sm:max-w-[500px] md:max-w-[600px] lg:max-w-[700px]">
            <UnifiedVisualizer />
          </div>
        </div>
      </div>

      {/* 1. Overview */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4">
          1. Overview of Orthogonal Coordinate Systems
        </h2>

        <p className="mb-4 text-slate-700 leading-relaxed">
          An <strong>orthogonal coordinate system</strong> is one in which the
          mutually perpendicular coordinate surfaces intersect at right angles
          to one another. In electromagnetics and vector calculus, problems are
          solved most naturally by choosing the coordinate system that best
          matches the symmetry of the physical boundary:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6">
          <div className="p-4 rounded-xl border border-slate-200 bg-white">
            <span className="font-bold text-slate-900 text-sm">Cartesian (x, y, z)</span>
            <p className="text-xs text-slate-600 mt-1 mb-2">
              Three mutually perpendicular planar surfaces. Ideal for rectangular
              waveguides and slab boundaries.
            </p>
            <div className="text-xs font-mono text-slate-700 bg-slate-50 p-2 rounded">
              <InlineMath math="-\infty < x, y, z < \infty" />
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-white">
            <span className="font-bold text-slate-900 text-sm">Cylindrical (ρ, φ, z)</span>
            <p className="text-xs text-slate-600 mt-1 mb-2">
              Circular cylinder (<InlineMath math="\rho" />), half-plane (
              <InlineMath math="\phi" />), and planar sheet (<InlineMath math="z" />
              ). Ideal for coaxial cables and line charges.
            </p>
            <div className="text-xs font-mono text-slate-700 bg-slate-50 p-2 rounded">
              <InlineMath math="0 \le \rho < \infty,\; 0 \le \phi < 2\pi" />
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-white">
            <span className="font-bold text-slate-900 text-sm">Spherical (r, θ, φ)</span>
            <p className="text-xs text-slate-600 mt-1 mb-2">
              Concentric sphere (<InlineMath math="r" />), conical cone (
              <InlineMath math="\theta" />), and azimuthal half-plane (
              <InlineMath math="\phi" />). Ideal for point charges and dipole antennas.
            </p>
            <div className="text-xs font-mono text-slate-700 bg-slate-50 p-2 rounded">
              <InlineMath math="0 \le r < \infty,\; 0 \le \theta \le \pi" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Cartesian to Cylindrical Transformation */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4">
          2. Cartesian to Cylindrical Coordinate Transformation
        </h2>

        <p className="mb-4 text-slate-700 leading-relaxed">
          The cylindrical coordinates of a point <InlineMath math="P(\rho, \phi, z)" />{" "}
          are related to its Cartesian coordinates <InlineMath math="P(x, y, z)" />{" "}
          by the projection onto the <InlineMath math="xy" />-plane:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
          <div className="p-5 rounded-lg border border-slate-200 bg-slate-50/70">
            <span className="font-bold text-slate-800 text-xs uppercase tracking-wider block mb-2">
              Cylindrical to Cartesian
            </span>
            <div className="space-y-2">
              <BlockMath math="x = \rho \cos\phi" />
              <BlockMath math="y = \rho \sin\phi" />
              <BlockMath math="z = z" />
            </div>
          </div>

          <div className="p-5 rounded-lg border border-slate-200 bg-slate-50/70">
            <span className="font-bold text-slate-800 text-xs uppercase tracking-wider block mb-2">
              Cartesian to Cylindrical
            </span>
            <div className="space-y-2">
              <BlockMath math="\rho = \sqrt{x^2 + y^2}" />
              <BlockMath math="\phi = \tan^{-1}\left(\frac{y}{x}\right)" />
              <BlockMath math="z = z" />
            </div>
          </div>
        </div>

        <p className="mb-3 text-slate-700 leading-relaxed">
          The relationships between the unit vectors are given by:
        </p>

        <div className="bg-slate-50 border rounded-lg p-4 sm:p-6 my-4 flex flex-col items-center gap-3">
          <BlockMath math="\hat{\mathbf{a}}_\rho = \cos\phi\,\hat{\mathbf{a}}_x + \sin\phi\,\hat{\mathbf{a}}_y" />
          <BlockMath math="\hat{\mathbf{a}}_\phi = -\sin\phi\,\hat{\mathbf{a}}_x + \cos\phi\,\hat{\mathbf{a}}_y" />
          <BlockMath math="\hat{\mathbf{a}}_z = \hat{\mathbf{a}}_z" />
        </div>
      </div>

      {/* 3. Cartesian to Spherical Transformation */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4">
          3. Cartesian to Spherical Coordinate Transformation
        </h2>

        <p className="mb-4 text-slate-700 leading-relaxed">
          A point in spherical coordinates is identified by <InlineMath math="P(r, \theta, \phi)" />
          , where <InlineMath math="r" /> is the radial distance from the origin,{" "}
          <InlineMath math="\theta" /> is the polar angle (colatitude) measured
          downward from the positive <InlineMath math="z" />-axis, and{" "}
          <InlineMath math="\phi" /> is the azimuthal angle measured from the
          positive <InlineMath math="x" />-axis in the <InlineMath math="xy" />
          -plane:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
          <div className="p-5 rounded-lg border border-slate-200 bg-white">
            <span className="font-bold text-slate-800 text-xs uppercase tracking-wider block mb-2">
              Spherical to Cartesian
            </span>
            <div className="space-y-2">
              <BlockMath math="x = r \sin\theta \cos\phi" />
              <BlockMath math="y = r \sin\theta \sin\phi" />
              <BlockMath math="z = r \cos\theta" />
            </div>
          </div>

          <div className="p-5 rounded-lg border border-slate-200 bg-white">
            <span className="font-bold text-slate-800 text-xs uppercase tracking-wider block mb-2">
              Cartesian to Spherical
            </span>
            <div className="space-y-2">
              <BlockMath math="r = \sqrt{x^2 + y^2 + z^2}" />
              <BlockMath math="\theta = \cos^{-1}\left(\frac{z}{\sqrt{x^2 + y^2 + z^2}}\right)" />
              <BlockMath math="\phi = \tan^{-1}\left(\frac{y}{x}\right)" />
            </div>
          </div>
        </div>

        <p className="mb-3 text-slate-700 leading-relaxed">
          The transformation of unit vectors is defined as:
        </p>

        <div className="bg-white border rounded-lg p-4 sm:p-6 my-4 flex flex-col items-center gap-3">
          <BlockMath math="\hat{\mathbf{a}}_r = \sin\theta\cos\phi\,\hat{\mathbf{a}}_x + \sin\theta\sin\phi\,\hat{\mathbf{a}}_y + \cos\theta\,\hat{\mathbf{a}}_z" />
          <BlockMath math="\hat{\mathbf{a}}_\theta = \cos\theta\cos\phi\,\hat{\mathbf{a}}_x + \cos\theta\sin\phi\,\hat{\mathbf{a}}_y - \sin\theta\,\hat{\mathbf{a}}_z" />
          <BlockMath math="\hat{\mathbf{a}}_\phi = -\sin\phi\,\hat{\mathbf{a}}_x + \cos\phi\,\hat{\mathbf{a}}_y" />
        </div>
      </div>

      {/* 4. Cylindrical to Spherical Relationship */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4">
          4. Cylindrical to Spherical Coordinate Relationship
        </h2>

        <p className="mb-4 text-slate-700 leading-relaxed">
          Because the azimuthal angle <InlineMath math="\phi" /> is identical in
          both cylindrical and spherical systems, the conversion between them
          depends only on the right triangle formed by <InlineMath math="r" />,{" "}
          <InlineMath math="\rho" />, and <InlineMath math="z" />:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
          <div className="p-5 rounded-lg border border-slate-200 bg-slate-50/70">
            <span className="font-bold text-slate-800 text-xs uppercase tracking-wider block mb-2">
              Cylindrical to Spherical
            </span>
            <div className="space-y-2">
              <BlockMath math="r = \sqrt{\rho^2 + z^2}" />
              <BlockMath math="\theta = \tan^{-1}\left(\frac{\rho}{z}\right)" />
              <BlockMath math="\phi = \phi" />
            </div>
          </div>

          <div className="p-5 rounded-lg border border-slate-200 bg-slate-50/70">
            <span className="font-bold text-slate-800 text-xs uppercase tracking-wider block mb-2">
              Spherical to Cylindrical
            </span>
            <div className="space-y-2">
              <BlockMath math="\rho = r \sin\theta" />
              <BlockMath math="\phi = \phi" />
              <BlockMath math="z = r \cos\theta" />
            </div>
          </div>
        </div>
      </div>

      {/* 5. Differential Elements Summary Table */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4">
          5. Differential Elements Summary (Sadiku Table 2.1)
        </h2>

        <p className="mb-6 text-slate-700 leading-relaxed">
          The table below summarizes the coordinates, metric scale factors,
          differential displacement <InlineMath math="d\mathbf{l}" />, and
          differential volume element <InlineMath math="dv" /> across the three
          orthogonal systems:
        </p>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="px-4 py-3 text-left font-bold uppercase text-xs tracking-wider">
                  System
                </th>
                <th className="px-4 py-3 text-left font-bold uppercase text-xs tracking-wider">
                  Coordinates &amp; Ranges
                </th>
                <th className="px-4 py-3 text-center font-bold uppercase text-xs tracking-wider">
                  Differential Displacement (<InlineMath math="d\mathbf{l}" />)
                </th>
                <th className="px-4 py-3 text-center font-bold uppercase text-xs tracking-wider">
                  Differential Volume (<InlineMath math="dv" />)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white text-slate-800">
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">Cartesian</td>
                <td className="px-4 py-3 text-xs font-mono">
                  <InlineMath math="-\infty < x, y, z < \infty" />
                </td>
                <td className="px-4 py-3 text-center font-mono text-xs">
                  <InlineMath math="dx\,\hat{\mathbf{a}}_x + dy\,\hat{\mathbf{a}}_y + dz\,\hat{\mathbf{a}}_z" />
                </td>
                <td className="px-4 py-3 text-center font-mono text-xs font-bold text-blue-700">
                  <InlineMath math="dx\,dy\,dz" />
                </td>
              </tr>
              <tr className="bg-slate-50/50">
                <td className="px-4 py-3 font-semibold text-slate-900">Cylindrical</td>
                <td className="px-4 py-3 text-xs font-mono">
                  <InlineMath math="\rho \ge 0,\ 0 \le \phi < 2\pi,\ z \in \mathbb{R}" />
                </td>
                <td className="px-4 py-3 text-center font-mono text-xs">
                  <InlineMath math="d\rho\,\hat{\mathbf{a}}_\rho + \rho\,d\phi\,\hat{\mathbf{a}}_\phi + dz\,\hat{\mathbf{a}}_z" />
                </td>
                <td className="px-4 py-3 text-center font-mono text-xs font-bold text-orange-700">
                  <InlineMath math="\rho\,d\rho\,d\phi\,dz" />
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">Spherical</td>
                <td className="px-4 py-3 text-xs font-mono">
                  <InlineMath math="r \ge 0,\ 0 \le \theta \le \pi,\ 0 \le \phi < 2\pi" />
                </td>
                <td className="px-4 py-3 text-center font-mono text-xs">
                  <InlineMath math="dr\,\hat{\mathbf{a}}_r + r\,d\theta\,\hat{\mathbf{a}}_\theta + r\sin\theta\,d\phi\,\hat{\mathbf{a}}_\phi" />
                </td>
                <td className="px-4 py-3 text-center font-mono text-xs font-bold text-emerald-700">
                  <InlineMath math="r^2\sin\theta\,dr\,d\theta\,d\phi" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-14">
        <Link
          to="/cylindrical-coordinates"
          className="w-full sm:w-auto text-center bg-white border border-slate-300 text-slate-700 px-6 py-3 rounded-lg font-semibold shadow-xs hover:bg-slate-50 hover:shadow transition-all"
        >
          ← Cylindrical Coordinates
        </Link>
        <Link
          to="/spherical-coordinates"
          className="w-full sm:w-auto text-center bg-slate-900 text-white px-6 py-3 rounded-lg font-semibold shadow-xs hover:bg-slate-800 hover:shadow transition-all"
        >
          Spherical Coordinates →
        </Link>
      </div>
    </div>
  );
};

export default CartesianCylindricalSphericalPage;
