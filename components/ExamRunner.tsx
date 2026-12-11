"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// public/exam-data.json-এর কাঠামো: ১২টি লেভেল, প্রতিটিতে ৩০টি প্রশ্ন।
export type ExamQuestion = {
  q: string;
  options: string[];
  answer: number; // 0-based index
  topic: string;
  explanation: string;
  source: string;
  exams?: string[];
};

type LevelData = {
  level: number;
  questions: ExamQuestion[];
};

// basePath সহ fetch — GitHub Pages-এ সাইট /student-tools-nextjs-এর নিচে থাকে,
// dev-এও basePath প্রযোজ্য হয়।
const EXAM_DATA_URL = "/student-tools-nextjs/exam-data.json";

const EXAM_DURATION_SECONDS = 30 * 60;

const TOPIC_LABELS: Record<string, string> = {
  Bangla: "বাংলা",
  English: "ইংরেজি",
  Math: "গণিত",
  "Bangladesh Affairs": "বাংলাদেশ বিষয়াবলি",
  International: "আন্তর্জাতিক",
  "International Affairs": "আন্তর্জাতিক",
  Science: "বিজ্ঞান",
  "General Science": "বিজ্ঞান",
  ICT: "আইসিটি",
  "Mental Ability": "মানসিক দক্ষতা",
};

export const topicLabel = (topic: string) =>
  TOPIC_LABELS[topic] ?? topic;

const bn = (n: number) => n.toLocaleString("bn-BD");

const OPTION_LETTERS = ["ক", "খ", "গ", "ঘ"];

const formatTime = (totalSeconds: number) => {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${bn(m).padStart(2, "০")}:${bn(s).padStart(2, "০")}`;
};

type ExamRunnerProps = {
  level: number;
  title: string;
  /** মক টেস্টে ফলাফলের নিচে লিডারবোর্ডের নোট দেখায়। */
  leaderboardNote?: boolean;
};

export default function ExamRunner({
  level,
  title,
  leaderboardNote = false,
}: ExamRunnerProps) {
  const [questions, setQuestions] = useState<ExamQuestion[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [submitted, setSubmitted] = useState(false);
  const [bestScore, setBestScore] = useState<number | null>(null);

  const submitRef = useRef<() => void>(() => {});
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // এই লেভেলের আগের সেরা স্কোর (এই ডিভাইসে)।
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(`st_best_score_L${level}`);
      setBestScore(saved === null ? null : Number(saved));
    } catch {
      setBestScore(null);
    }
  }, [level]);

  const loadLevel = useCallback(async () => {
    setLoadError(false);
    setQuestions(null);
    setSubmitted(false);
    setSecondsLeft(EXAM_DURATION_SECONDS);
    try {
      const res = await fetch(EXAM_DATA_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as LevelData[];
      const found = data.find((d) => d.level === level);
      if (!found || !Array.isArray(found.questions)) {
        throw new Error(`Level ${level} not found`);
      }
      setQuestions(found.questions);
      setAnswers(Array(found.questions.length).fill(null));
    } catch {
      setLoadError(true);
    }
  }, [level]);

  useEffect(() => {
    loadLevel();
  }, [loadLevel]);

  const doSubmit = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setSubmitted((already) => {
      if (already) return already;
      return true;
    });
  }, []);

  // সাবমিটের সময় স্কোর হিসাব করে সেরা স্কোর আপডেট করি।
  const handleSubmit = useCallback(
    (fromTimer = false) => {
      if (submitted) return;
      if (!fromTimer && questions) {
        const unanswered = answers.filter((a) => a === null).length;
        if (
          unanswered > 0 &&
          !window.confirm(
            `তুমি এখনো ${bn(unanswered)}টি প্রশ্নের উত্তর দাওনি। তবুও জমা দিতে চাও?`,
          )
        ) {
          return;
        }
      }
      doSubmit();
    },
    [submitted, questions, answers, doSubmit],
  );

  // সাবমিট হলে স্কোর বের করে localStorage-এ সেরা স্কোর সংরক্ষণ করি।
  useEffect(() => {
    if (!submitted || !questions) return;
    const score = questions.reduce(
      (sum, q, i) => sum + (answers[i] === q.answer ? 1 : 0),
      0,
    );
    try {
      const key = `st_best_score_L${level}`;
      const prev = Number(window.localStorage.getItem(key) ?? "0");
      const best = Math.max(prev, score);
      window.localStorage.setItem(key, String(best));
      setBestScore(best);
    } catch {
      // localStorage না থাকলেও পরীক্ষা চলবে, শুধু সেরা স্কোর থাকবে না।
    }
  }, [submitted, questions, answers, level]);

  // টাইমার: প্রশ্ন লোড হলে শুরু, ০:০০ হলে নিজে থেকে জমা দেয়।
  useEffect(() => {
    if (!questions || submitted) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [questions, submitted]);

  // টাইমার শেষ হলে অটো-সাবমিট (ref দিয়ে stale closure এড়াই)।
  submitRef.current = () => handleSubmit(true);
  useEffect(() => {
    if (secondsLeft === 0 && questions && !submitted) {
      submitRef.current();
    }
  }, [secondsLeft, questions, submitted]);

  const score =
    questions && submitted
      ? questions.reduce(
          (sum, q, i) => sum + (answers[i] === q.answer ? 1 : 0),
          0,
        )
      : null;

  const topicBreakdown = useCallback(() => {
    if (!questions) return [];
    const order: string[] = [];
    const map = new Map<string, { total: number; correct: number }>();
    questions.forEach((q, i) => {
      if (!map.has(q.topic)) {
        map.set(q.topic, { total: 0, correct: 0 });
        order.push(q.topic);
      }
      const entry = map.get(q.topic)!;
      entry.total += 1;
      if (answers[i] === q.answer) entry.correct += 1;
    });
    return order.map((topic) => ({ topic, ...map.get(topic)! }));
  }, [questions, answers]);

  const answeredCount = answers.filter((a) => a !== null).length;
  const timeUp = secondsLeft === 0;

  return (
    <div>
      {/* হেডার + টাইমার */}
      <div className="glass rounded-[20px] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-[22px] font-bold leading-snug sm:text-[26px]">
              {title}
            </h2>
            <p className="mt-1 text-[15px] text-muted">
              {questions
                ? `${bn(questions.length)}টি প্রশ্ন • ${bn(answeredCount)}টির উত্তর দেওয়া হয়েছে`
                : "প্রশ্ন লোড হচ্ছে…"}
              {bestScore !== null && (
                <span className="ml-2 font-bold text-navy">
                  • সেরা স্কোর: {bn(bestScore)}/{bn(30)}
                </span>
              )}
            </p>
          </div>
          <div
            className={`rounded-full px-4 py-2 text-center text-[17px] font-bold ${
              timeUp || secondsLeft <= 60
                ? "bg-red-100 text-red-700"
                : "bg-navy text-white"
            }`}
            aria-live="polite"
          >
            ⏱ {formatTime(secondsLeft)}
          </div>
        </div>
        {timeUp && !submitted && (
          <p className="mt-3 text-[15px] font-bold text-red-700">
            সময় শেষ! উত্তর জমা দেওয়া হচ্ছে…
          </p>
        )}
      </div>

      {/* লোডিং / এরর */}
      {!questions && !loadError && (
        <div className="glass mt-6 rounded-[20px] p-8 text-center">
          <p className="text-[17px] font-bold">প্রশ্ন লোড হচ্ছে…</p>
          <p className="mt-2 text-[15px] text-muted">
            একটু অপেক্ষা করো, প্রশ্নপত্র তৈরি হচ্ছে।
          </p>
        </div>
      )}
      {loadError && (
        <div className="glass mt-6 rounded-[20px] p-8 text-center">
          <p className="text-[17px] font-bold text-red-700">
            প্রশ্ন লোড করা যায়নি
          </p>
          <p className="mt-2 text-[15px] text-muted">
            ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করো।
          </p>
          <button
            type="button"
            onClick={loadLevel}
            className="mt-4 rounded-full bg-navy px-6 py-2.5 text-[15px] font-bold text-white"
          >
            আবার চেষ্টা করো
          </button>
        </div>
      )}

      {/* প্রশ্নপত্র (জমা দেওয়ার আগ পর্যন্ত) */}
      {questions && !submitted && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(false);
          }}
        >
          <ol className="mt-6 space-y-5">
            {questions.map((q, qi) => (
              <li key={qi} className="glass rounded-[20px] p-5 sm:p-6">
                <p className="text-[16px] font-bold leading-relaxed sm:text-[17px]">
                  <span className="text-accent">{bn(qi + 1)}.</span> {q.q}
                </p>
                <p className="mt-1 text-[13px] font-bold text-muted">
                  {topicLabel(q.topic)}
                </p>
                <div className="mt-4 space-y-2">
                  {q.options.map((opt, oi) => {
                    const selected = answers[qi] === oi;
                    return (
                      <label
                        key={oi}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-[15px] leading-relaxed transition ${
                          selected
                            ? "border-accent bg-accent/10 font-bold text-navy"
                            : "border-white/80 bg-white/60 hover:border-accent/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`q-${qi}`}
                          checked={selected}
                          onChange={() =>
                            setAnswers((prev) => {
                              const next = [...prev];
                              next[qi] = oi;
                              return next;
                            })
                          }
                          className="mt-1 accent-[#2E6BFF]"
                        />
                        <span>
                          <span className="mr-2 font-bold">
                            {OPTION_LETTERS[oi]}.
                          </span>
                          {opt}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </li>
            ))}
          </ol>

          <div className="sticky bottom-4 mt-8 flex justify-center">
            <button
              type="submit"
              className="rounded-full bg-navy px-10 py-3.5 text-[17px] font-bold text-white shadow-lg shadow-navy/30"
            >
              জমা দাও ({bn(answeredCount)}/{bn(questions.length)})
            </button>
          </div>
        </form>
      )}

      {/* ফলাফল */}
      {questions && submitted && score !== null && (
        <div className="mt-6">
          <div className="glass rounded-[20px] p-6 text-center sm:p-8">
            <p className="text-[15px] font-bold text-muted">তোমার স্কোর</p>
            <p className="mt-2 text-[clamp(40px,8vw,56px)] font-bold leading-none text-navy">
              {bn(score)}
              <span className="text-[24px] text-muted">
                /{bn(questions.length)}
              </span>
            </p>
            <p className="mt-2 text-[17px] font-bold">
              {bn(Math.round((score / questions.length) * 100))}% সঠিক
            </p>
            <p className="mt-1 text-[15px] text-muted">
              সেরা স্কোর: {bn(bestScore ?? score)}/{bn(30)}
            </p>
            {score === questions.length && (
              <p className="mt-3 text-[16px] font-bold text-green-700">
                🎉 অভিনন্দন! সব প্রশ্নের সঠিক উত্তর দিয়েছো!
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setAnswers(Array(questions.length).fill(null));
                setSecondsLeft(EXAM_DURATION_SECONDS);
              }}
              className="mt-5 rounded-full bg-accent px-6 py-2.5 text-[15px] font-bold text-white"
            >
              আবার পরীক্ষা দাও
            </button>
          </div>

          {/* বিষয়ভিত্তিক ফলাফল */}
          <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
            <h3 className="text-[19px] font-bold">বিষয়ভিত্তিক ফলাফল</h3>
            <ul className="mt-4 space-y-3">
              {topicBreakdown().map(({ topic, total, correct }) => (
                <li key={topic}>
                  <div className="flex items-center justify-between text-[15px]">
                    <span className="font-bold">{topicLabel(topic)}</span>
                    <span className="font-bold text-navy">
                      {bn(correct)}/{bn(total)}
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-navy/10">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{
                        width: `${total ? (correct / total) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* উত্তরপত্র */}
          <div className="mt-6">
            <h3 className="text-[19px] font-bold">উত্তরপত্র</h3>
            <ol className="mt-4 space-y-5">
              {questions.map((q, qi) => {
                const userAnswer = answers[qi];
                const isCorrect = userAnswer === q.answer;
                return (
                  <li key={qi} className="glass rounded-[20px] p-5 sm:p-6">
                    <p className="text-[16px] font-bold leading-relaxed sm:text-[17px]">
                      <span className="text-accent">{bn(qi + 1)}.</span> {q.q}
                      <span
                        className={`ml-2 rounded-full px-2.5 py-0.5 text-[13px] ${
                          isCorrect
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {isCorrect ? "✓ সঠিক" : "✗ ভুল"}
                      </span>
                    </p>
                    <div className="mt-3 space-y-2">
                      {q.options.map((opt, oi) => {
                        const isAnswer = oi === q.answer;
                        const isUserPick = oi === userAnswer;
                        return (
                          <p
                            key={oi}
                            className={`rounded-xl px-4 py-2.5 text-[15px] leading-relaxed ${
                              isAnswer
                                ? "bg-green-100 font-bold text-green-800"
                                : isUserPick
                                  ? "bg-red-100 font-bold text-red-800"
                                  : "bg-white/50 text-muted"
                            }`}
                          >
                            <span className="mr-2 font-bold">
                              {OPTION_LETTERS[oi]}.
                            </span>
                            {opt}
                            {isAnswer && " ✓ সঠিক উত্তর"}
                            {isUserPick && !isAnswer && " — তোমার উত্তর"}
                          </p>
                        );
                      })}
                    </div>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted">
                      <span className="font-bold text-ink">ব্যাখ্যা: </span>
                      {q.explanation}
                    </p>
                    <p className="mt-1 text-[13px] text-muted">
                      উৎস: {q.source}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>

          {leaderboardNote && (
            <p className="glass mt-6 rounded-[20px] p-5 text-center text-[15px] leading-relaxed text-muted">
              🏆 শেয়ার্ড লিডারবোর্ড শীঘ্রই আসছে — আপাতত র‍্যাংকিং শুধু এই
              ডিভাইসেই দেখা যাবে।
            </p>
          )}
        </div>
      )}
    </div>
  );
}
