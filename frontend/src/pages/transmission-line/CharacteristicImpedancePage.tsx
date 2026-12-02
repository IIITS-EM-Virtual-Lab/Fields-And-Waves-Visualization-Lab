import { BlockMath, InlineMath } from "react-katex";
import { Link } from "react-router-dom";
import "katex/dist/katex.min.css";
import CharacteristicImpedanceVisualization from "@/components/CharacteristicImpedanceVisualization";

const CharacteristicImpedancePage = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col border-t border-slate-300">
      {/* Title */}
      <div className="text-xl sm:text-2xl lg:text-3xl font-black uppercase text-center py-10 tracking-wide">
        Characteristic Impedance
      </div>

      {/* Interactive Demo */}
      <div className="pb-12">
        <div className="text-xl font-black uppercase text-center py-6">
          INTERACTIVE DEMO
        </div>

        <div className="flex justify-center">
          <CharacteristicImpedanceVisualization />
        </div>
      </div>

      {/* 1 Definition */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black mb-4">
          1. Definition
        </h2>

        <p className="mb-4">
          The characteristic impedance of a transmission line is defined as the
          ratio of the positively traveling voltage wave to the current wave at
          any point on the line:
        </p>

        <div className="flex justify-center my-4">
          <BlockMath math="Z_0 = \frac{V^{+}}{I^{+}}" />
        </div>
      </div>

      {/* 2 General Expression */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black mb-4">
          2. General Expression
        </h2>

        <p className="mb-4">
          For a transmission line characterized by distributed parameters
          resistance <InlineMath math="R" />, inductance{" "}
          <InlineMath math="L" />, conductance <InlineMath math="G" />, and
          capacitance <InlineMath math="C" />, the characteristic impedance is
          given by:
        </p>

        <div className="flex justify-center my-4">
          <BlockMath math="Z_0 = \sqrt{\frac{R + j\omega L}{G + j\omega C}} = R_0 + jX_0" />
        </div>
      </div>

      {/* 3 Physical Interpretation */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black mb-4">
          3. Physical Interpretation
        </h2>

        <p className="mb-4">
          Characteristic impedance represents the impedance that a transmission
          line presents to a travelling wave. If the line is terminated in a load
          equal to <InlineMath math="Z_0" />, no reflections occur and all the
          incident power is absorbed by the load.
        </p>
      </div>

      {/* 4 Impedance Matching */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black mb-4">
          4. Impedance Matching
        </h2>

        <p className="mb-4">
          When the load impedance <InlineMath math="Z_L" /> is equal to the
          characteristic impedance <InlineMath math="Z_0" />, the transmission
          line is said to be matched. In this case, the reflected wave is zero:
        </p>

        <div className="flex justify-center my-4">
          <BlockMath math="Z_L = Z_0 \implies \Gamma = 0" />
        </div>
      </div>

      {/* 5 Transmission Line Characteristics */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 mb-10 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black mb-4">
          5. Transmission Line Characteristics
        </h2>

        <div className="overflow-x-auto my-4">
          <div className="min-w-[650px] text-center text-base sm:text-lg">
            <BlockMath
              math={`
                \\def\\arraystretch{2.2}
                \\begin{array}{|c|c|c|}
                \\hline
                \\textbf{Case} 
                & \\textbf{Propagation Constant } \\gamma = \\alpha + j\\beta 
                & \\textbf{Characteristic Impedance } Z_0 = R_0 + jX_0 \\\\
                \\hline
                \\text{General} 
                & \\sqrt{(R + j\\omega L)(G + j\\omega C)} 
                & \\sqrt{\\dfrac{R + j\\omega L}{G + j\\omega C}} \\\\
                \\hline
                \\text{Lossless} 
                & j\\omega \\sqrt{LC} 
                & \\sqrt{\\dfrac{L}{C}} + j0 \\\\
                \\hline
                \\text{Distortionless} 
                & \\sqrt{RG} + j\\omega \\sqrt{LC} 
                & \\sqrt{\\dfrac{L}{C}} + j0 \\\\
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

export default CharacteristicImpedancePage;
