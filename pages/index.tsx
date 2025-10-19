import { useEffect, useMemo, useState } from "react";
import QuestionCard from "../components/QuestionCard";
import type { OptionTopic } from "@/lib/types";

type Question = {
  id: string;
  prompt: string;
  finalAnswer: string;
  solutionSteps: string[];
  marks: number;
  tags?: string[];
};

const keyToNiceLabel: Record<NonNullable<OptionTopic["generatorKey"]>, string> = {
  simultaneous: "සමකාලීන රේඛීය සමීකරණ",
  percentages: "ප්‍රතිශත",
  ratio: "අනුපාතය හා සමානුපාතය",
  angles: "ත්‍රිකෝණ / කෝණ"
};

function cleanText(s: string) {
  return (s || "").replace(/[^\p{L}\p{N}\s\.\-:/]/gu, "").replace(/\s+/g, " ").trim();
}
function isGarbageName(s: string) {
  if (!s) return true;
  const letters = (s.match(/\p{L}/gu) || []).length;
  const digits = (s.match(/\d/g) || []).length;
  const nonWordy = (s.match(/[^\p{L}\d]/gu) || []).length;
  if (s.length < 3) return true;
  if (letters < 2 && digits > 0) return true;
  if (nonWordy > letters && digits > 0) return true;
  return false;
}
function buildLabel(o: OptionTopic) {
  const cleaned = cleanText(o.nameSi);
  if (isGarbageName(cleaned)) {
    const fallback = o.generatorKey ? keyToNiceLabel[o.generatorKey] : "පාඩම";
    return o.unitNo ? `${o.unitNo}. ${fallback}` : fallback;
  }
  return o.unitNo ? `${o.unitNo}. ${cleaned}` : cleaned;
}

export default function Home() {
  const [grade, setGrade] = useState<"10" | "11">("10");
  const [options, setOptions] = useState<OptionTopic[]>([]);
  const [loading, setLoading] = useState(true);

  const [topicId, setTopicId] = useState<string>("");
  const [difficulty, setDifficulty] = useState<"simple" | "medium" | "hard">("medium");
  const [count, setCount] = useState<number>(6);
  const [type, setType] = useState<"short-answer" | "structured">("structured");
  const [showAll, setShowAll] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [error, setError] = useState<string>("");

  const supported = useMemo(() => options.filter((o) => o.supported), [options]);
  const unsupported = useMemo(() => options.filter((o) => !o.supported), [options]);

  const load = async (g: "10" | "11") => {
    setLoading(true);
    try {
      const res = await fetch(`/api?grade=${g}`, { method: "GET" });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`GET /api failed (${res.status}): ${text}`);
      }
      const data = await res.json();
      const list: OptionTopic[] = Array.isArray(data.options) ? data.options : [];
      setOptions(list);

      if (list.length === 0) {
        setTopicId("");
        setShowAll(false);
      } else if (list.some((o) => o.supported)) {
        setTopicId(list.find((o) => o.supported)!.id);
        setShowAll(false);
      } else {
        setShowAll(true);
        setTopicId(list[0].id);
      }
      setError("");
    } catch (e: any) {
      console.error(e);
      setOptions([]);
      setTopicId("");
      setError("Lessons failed to load.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(grade); }, [grade]);

  const selected = options.find((o) => o.id === topicId);

  const onGenerate = async () => {
    setError("");
    if (!topicId) { setError("කරුණාකර පාඩමක් තෝරන්න."); return; }
    if (count < 1 || count > 50 || Number.isNaN(count)) { setError("ප්‍රශ්න ගණන 1 සිට 50 දක්වා විය යුතුය."); return; }
    if (!selected?.supported) { setError("මෙම පාඩම සඳහා ජනනය සක්‍රීය කර නොමැත."); return; }

    setGenerating(true);
    try {
      const res = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grade, topicId, count, difficulty, type })
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`POST /api failed (${res.status}): ${text}`);
      }
      const data = await res.json();
      setQuestions(Array.isArray(data.questions) ? data.questions : []);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to generate");
    } finally {
      setGenerating(false);
    }
  };

  const sortedSupported = useMemo(
    () => supported.slice().sort((a, b) => Number(a.unitNo) - Number(b.unitNo)),
    [supported]
  );
  const sortedUnsupported = useMemo(
    () => unsupported.slice().sort((a, b) => Number(a.unitNo) - Number(b.unitNo)),
    [unsupported]
  );

  return (
    <div className="container">
      <h1>O/L ගණිත මයික්‍රෝ ආධාරකය</h1>
      <p className="subtitle">JSON → ස්වයංක්‍රීය පාඩම් ලැයිස්තුව + ප්‍රශ්න ජනනය.</p>

      <div className="panel panel--tight">
        <div className="field">
          <label>පන්ති</label>
          <select value={grade} onChange={(e) => setGrade((e.target.value as "10" | "11") || "10")}>
            <option value="10">10 ශ්‍රේණිය</option>
            <option value="11">11 ශ්‍රේණිය</option>
          </select>
        </div>

        <div className="field field--wide">
          <label>පාඩම</label>
          {loading ? (
            <div>පාඩම් පූරණය වෙමින්...</div>
          ) : (
            <select value={topicId} onChange={(e) => setTopicId(e.target.value)}>
              <optgroup label={`සහාය කළ පාඩම් (${sortedSupported.length})`}>
                {sortedSupported.map((o) => (
                  <option key={o.id} value={o.id}>{buildLabel(o)}</option>
                ))}
              </optgroup>
              {(showAll || sortedSupported.length === 0) && sortedUnsupported.length > 0 && (
                <optgroup label={`සහාය නොකළ පාඩම් (${sortedUnsupported.length})`}>
                  {sortedUnsupported.map((o) => (
                    <option key={o.id} value={o.id}>{buildLabel(o)}</option>
                  ))}
                </optgroup>
              )}
            </select>
          )}
          {!loading && sortedUnsupported.length > 0 && (
            <div className="toggle-row">
              <input id="toggle-all" type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
              <label htmlFor="toggle-all">සියල්ල පෙන්වන්න (සහාය නොකළ ද ඇතුළු)</label>
            </div>
          )}
        </div>

        <div className="field">
          <label>අසීරුතාවය</label>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as any)}>
            <option value="simple">සරල</option>
            <option value="medium">මධ්‍යම</option>
            <option value="hard">ඉහළ</option>
          </select>
        </div>

        <div className="field">
          <label>ප්‍රශ්න ගණන</label>
          <input type="number" min={1} max={50} value={count}
                 onChange={(e) => { const v = parseInt(e.target.value || "0", 10); setCount(Number.isNaN(v) ? 1 : v); }} />
        </div>

        <div className="field">
          <label>වර්ගය</label>
          <select value={type} onChange={(e) => setType(e.target.value as any)}>
            <option value="structured">සංරචිත</option>
            <option value="short-answer">කෙටි පිළිතුරු</option>
          </select>
        </div>

        <button className="primary primary--wide" onClick={onGenerate} disabled={generating || !selected?.supported}>
          {generating ? "නිර්මාණය වෙමින්..." : "ප්‍රශ්න නිර්මාණය කරන්න"}
        </button>

        {error && <div className="error error--full">{error}</div>}
      </div>

      <div className="info-row">
        <span>ලැබුණු පාඩම්: {options.length}</span>
        <span>සහාය කළ: {supported.length}</span>
        <span>සහාය නොකළ: {unsupported.length}</span>
      </div>

      {questions.length > 0 && (
        <div className="results">
          {questions.map((q, i) => (
            <QuestionCard key={q.id} index={i} prompt={q.prompt} finalAnswer={q.finalAnswer}
                          solutionSteps={q.solutionSteps} marks={q.marks} tags={q.tags}/>
          ))}
        </div>
      )}
    </div>
  );
}