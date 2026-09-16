import React from 'react';
import MathRenderer from './MathRenderer';
import './SolutionExplanation.css';

interface SolutionExplanationProps {
  explanation?: string;
  className?: string;
}

interface StepItem {
  label?: string;
  content: string;
}

function parseExplanationSteps(rawText: string): StepItem[] {
  if (!rawText || !rawText.trim()) return [];

  let text = rawText.trim().replace(/^(?:Explanation|Solution)\s*:\s*/i, '').trim();

  const hasStepKeywords = /Step\s*\d+\s*[:\-–.]/i.test(text);
  if (hasStepKeywords) {
    const parts = text.split(/(?=Step\s*\d+\s*[:\-–.])/i).filter(p => p.trim().length > 0);

    const steps: StepItem[] = [];
    for (const part of parts) {
      const match = part.match(/^Step\s*(\d+)\s*[:\-–.]\s*([\s\S]*)$/i);
      if (match) {
        steps.push({
          label: `Step ${match[1]}`,
          content: match[2].trim(),
        });
      } else {
        steps.push({
          content: part.trim(),
        });
      }
    }
    if (steps.length > 0) return steps;
  }

  const hasNumberedList = /(?:^|\n)\s*\d+[\.\)]\s+/.test(text);
  if (hasNumberedList) {
    const parts = text.split(/(?=(?:^|\n)\s*\d+[\.\)]\s+)/).filter(p => p.trim().length > 0);
    const steps: StepItem[] = [];
    for (const part of parts) {
      const match = part.match(/^\s*(\d+)[\.\)]\s+([\s\S]*)$/);
      if (match) {
        steps.push({
          label: `Step ${match[1]}`,
          content: match[2].trim(),
        });
      } else {
        steps.push({
          content: part.trim(),
        });
      }
    }
    if (steps.length > 0) return steps;
  }

  if (text.includes('\n')) {
    const lines = text.split(/\n+/).map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length > 1) {
      return lines.map((line, idx) => {
        const match = line.match(/^Step\s*(\d+)\s*[:\-–.]\s*(.*)$/i);
        if (match) {
          return { label: `Step ${match[1]}`, content: match[2].trim() };
        }
        return { label: `Step ${idx + 1}`, content: line };
      });
    }
  }

  return [{ content: text }];
}

export const SolutionExplanation: React.FC<SolutionExplanationProps> = ({
  explanation = '',
  className = '',
}) => {
  if (!explanation || !explanation.trim()) return null;

  const steps = parseExplanationSteps(explanation);

  return (
    <div className={`solution-explanation-box ${className}`}>
      <div className="solution-header">
        <span className="solution-icon">💡</span>
        <span className="solution-title">Step-by-Step Solution</span>
      </div>

      <div className="solution-steps-list">
        {steps.map((step, idx) => (
          <div key={idx} className="solution-step-item">
            {step.label ? (
              <div className="solution-step-badge">{step.label}</div>
            ) : steps.length > 1 ? (
              <div className="solution-step-badge">Step {idx + 1}</div>
            ) : null}
            <div className="solution-step-content">
              <MathRenderer text={step.content} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SolutionExplanation;
