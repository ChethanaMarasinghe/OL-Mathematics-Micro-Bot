import { useState } from "react";

export default function QuestionCard(props: {
  index: number;
  prompt: string;
  finalAnswer: string;
  solutionSteps: string[];
  marks: number;
  tags?: string[];
}) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [showSteps, setShowSteps] = useState(false);

  return (
    <div className="card">
      <div className="card-head">
        <div className="q-title">ප්‍ර {props.index + 1}</div>
        <div className="q-marks">{props.marks} ලකුණු</div>
      </div>

      <pre className="prompt">{props.prompt}</pre>

      <div className="actions">
        <button onClick={() => setShowAnswer(!showAnswer)}>
          {showAnswer ? "පිළිතුර සඟවන්න" : "පිළිතුර පෙන්වන්න"}
        </button>
        <button onClick={() => setShowSteps(!showSteps)}>
          {showSteps ? "අදියර සඟවන්න" : "අදියර පෙන්වන්න"}
        </button>
      </div>

      {showAnswer && (
        <div className="answer"><strong>පිළිතුර:</strong> {props.finalAnswer}</div>
      )}

      {showSteps && (
        <ol className="steps">
          {props.solutionSteps.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      )}

      {props.tags && props.tags.length > 0 && (
        <div className="tags">{props.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
      )}
    </div>
  );
}