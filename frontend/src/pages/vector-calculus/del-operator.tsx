import { BlockMath, InlineMath } from "react-katex";
import "katex/dist/katex.min.css";
import DelOperator from "@/components/DelOperator";

const DelOperatorPage = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col border-t border-slate-300">
      {/* Title */}
      <div className="text-xl sm:text-2xl lg:text-3xl font-black uppercase text-center py-10 tracking-wide">
        Del Operator
      </div>

      {/* Interactive Demo */}
      <div className="pb-12">
        <div className="text-xl font-black uppercase text-center py-6">
          INTERACTIVE DEMO
        </div>
        <div className="flex justify-center overflow-x-auto">
          <div className="min-w-[320px] max-w-[90vw] sm:max-w-[500px] md:max-w-[600px] lg:max-w-[700px]">
            <DelOperator />
          </div>
        </div>
      </div>

      {/* 1. Definition & Vector Operations */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black mb-4">
          1. Definition &amp; Vector Operations
        </h2>

        <p className="mb-4 text-slate-700 leading-relaxed">
          The <strong>del operator</strong>, written as{" "}
          <InlineMath math="\nabla" />, is the vector differential operator.
          This vector differential operator, otherwise known as the gradient
          operator, is not a vector in itself, but when it operates on a scalar
          function, a vector is generated. The operator is useful in defining:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="font-bold text-slate-900 text-sm mb-1">
              1. Gradient of a Scalar <InlineMath math="F" />
            </div>
            <div className="text-slate-700 text-sm">
              Written as <InlineMath math="\nabla F" />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="font-bold text-slate-900 text-sm mb-1">
              2. Divergence of a Vector <InlineMath math="\mathbf{F}" />
            </div>
            <div className="text-slate-700 text-sm">
              Written as <InlineMath math="\nabla \cdot \mathbf{F}" />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="font-bold text-slate-900 text-sm mb-1">
              3. Curl of a Vector <InlineMath math="\mathbf{F}" />
            </div>
            <div className="text-slate-700 text-sm">
              Written as <InlineMath math="\nabla \times \mathbf{F}" />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="font-bold text-slate-900 text-sm mb-1">
              4. Laplacian of a Scalar <InlineMath math="F" />
            </div>
            <div className="text-slate-700 text-sm">
              Written as <InlineMath math="\nabla^2 F" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Del Operator in Cartesian Coordinates */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black mb-4">
          2. Del Operator in Cartesian Coordinates
        </h2>

        <p className="mb-4 text-slate-700 leading-relaxed">
          In Cartesian coordinates <InlineMath math="(x, y, z)" />, the del
          operator is expressed directly in terms of partial derivatives along
          the three orthogonal unit vectors:
        </p>

        <div className="flex justify-center my-4 overflow-x-auto">
          <BlockMath math="\nabla = \frac{\partial}{\partial x}\,\hat{a}_x + \frac{\partial}{\partial y}\,\hat{a}_y + \frac{\partial}{\partial z}\,\hat{a}_z" />
        </div>
      </div>

      {/* 3. Del Operator in Cylindrical Coordinates */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black mb-4">
          3. Del Operator in Cylindrical Coordinates
        </h2>

        <p className="mb-4 text-slate-700 leading-relaxed">
          Using the coordinate transformation from Cartesian to cylindrical
          coordinates <InlineMath math="(\rho, \phi, z)" />:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
          <div className="bg-white border border-slate-200 rounded-lg p-3 text-center">
            <BlockMath math="\rho = \sqrt{x^2 + y^2}" />
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-3 text-center">
            <BlockMath math="\phi = \tan^{-1}\frac{y}{x}" />
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-3 text-center">
            <BlockMath math="z = z" />
          </div>
        </div>

        <p className="mt-4 mb-2 text-slate-700 leading-relaxed">
          The del operator in cylindrical coordinates becomes:
        </p>

        <div className="flex justify-center my-4 overflow-x-auto">
          <BlockMath math="\nabla = \frac{\partial}{\partial \rho}\,\hat{a}_\rho + \frac{1}{\rho}\frac{\partial}{\partial \phi}\,\hat{a}_\phi + \frac{\partial}{\partial z}\,\hat{a}_z" />
        </div>
      </div>

      {/* 4. Del Operator in Spherical Coordinates */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black mb-4">
          4. Del Operator in Spherical Coordinates
        </h2>

        <p className="mb-4 text-slate-700 leading-relaxed">
          Using the coordinate transformation from Cartesian to spherical
          coordinates <InlineMath math="(r, \theta, \phi)" />:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-center">
            <BlockMath math="r = \sqrt{x^2 + y^2 + z^2}" />
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-center">
            <BlockMath math="\theta = \tan^{-1}\frac{\sqrt{x^2 + y^2}}{z}" />
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-center">
            <BlockMath math="\phi = \tan^{-1}\frac{y}{x}" />
          </div>
        </div>

        <p className="mt-4 mb-2 text-slate-700 leading-relaxed">
          The del operator in spherical coordinates becomes:
        </p>

        <div className="flex justify-center my-4 overflow-x-auto">
          <BlockMath math="\nabla = \frac{\partial}{\partial r}\,\hat{a}_r + \frac{1}{r}\frac{\partial}{\partial \theta}\,\hat{a}_\theta + \frac{1}{r\sin\theta}\frac{\partial}{\partial \phi}\,\hat{a}_\phi" />
        </div>
      </div>

      {/* 5. Summary Table */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black mb-4">
          5. Summary Across Coordinate Systems
        </h2>

        <div className="overflow-x-auto my-4">
          <div className="min-w-[650px] text-center text-base sm:text-lg">
            <BlockMath
              math={`
                \\def\\arraystretch{3.4}
                \\begin{array}{|c|c|}
                \\hline
                \\textbf{Coordinate System} & \\textbf{Del Operator } (\\nabla) \\\\
                \\hline
                \\text{Cartesian } (x, y, z) & \\dfrac{\\partial}{\\partial x}\\,\\hat{a}_x + \\dfrac{\\partial}{\\partial y}\\,\\hat{a}_y + \\dfrac{\\partial}{\\partial z}\\,\\hat{a}_z \\\\
                \\hline
                \\text{Cylindrical } (\\rho, \\phi, z) & \\dfrac{\\partial}{\\partial \\rho}\\,\\hat{a}_\\rho + \\dfrac{1}{\\rho}\\dfrac{\\partial}{\\partial \\phi}\\,\\hat{a}_\\phi + \\dfrac{\\partial}{\\partial z}\\,\\hat{a}_z \\\\
                \\hline
                \\text{Spherical } (r, \\theta, \\phi) & \\dfrac{\\partial}{\\partial r}\\,\\hat{a}_r + \\dfrac{1}{r}\\dfrac{\\partial}{\\partial \\theta}\\,\\hat{a}_\\theta + \\dfrac{1}{r\\sin\\theta}\\dfrac{\\partial}{\\partial \\phi}\\,\\hat{a}_\\phi \\\\
                \\hline
                \\end{array}
              `}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DelOperatorPage;
