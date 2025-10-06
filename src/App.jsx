import React, { useState, useEffect, useRef } from "react";

// Typing Test - single-file React component (default export)
// Drop into a Vite + React project as src/App.jsx (or import into your app)

export default function TypingTest() {
  const SENTENCES = [
    "The quick brown fox jumps over the lazy dog.",
    "Practice makes progress, not perfection.",
    "Learning to code is like learning to write a new language.",
    "Small daily efforts bring big long-term changes.",
    "Design, build, test, repeat — that's how software gets better.",
    "Creativity often shows up when you give it space.",
  ];

  const [target, setTarget] = useState(chooseRandom());
  const [input, setInput] = useState("");
  const [startedAt, setStartedAt] = useState(null);
  const [finishedAt, setFinishedAt] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [correctChars, setCorrectChars] = useState(0);
  const [errors, setErrors] = useState(0);
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const [wpmLive, setWpmLive] = useState(0);

  useEffect(() => {
    // focus input on mount
    if (inputRef.current) inputRef.current.focus();
  }, []);

  useEffect(() => {
    // live metrics updater (every 250ms)
    if (startedAt && !isCompleted) {
      timerRef.current = setInterval(() => {
        const elapsedSec = (Date.now() - startedAt) / 1000;
        const minutes = Math.max(elapsedSec / 60, 1 / 60); // avoid div0
        const wpm = (correctChars / 5) / minutes;
        setWpmLive(Math.max(0, Math.round(wpm)));
      }, 250);
    }
    return () => clearInterval(timerRef.current);
  }, [startedAt, correctChars, isCompleted]);

  useEffect(() => {
    // when target changes reset everything
    reset(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  function chooseRandom() {
    return SENTENCES[Math.floor(Math.random() * SENTENCES.length)];
  }

  function reset(keepTarget = true) {
    setInput("");
    setStartedAt(null);
    setFinishedAt(null);
    setIsCompleted(false);
    setCorrectChars(0);
    setErrors(0);
    setWpmLive(0);
    clearInterval(timerRef.current);
    if (!keepTarget) setTarget(chooseRandom());
    if (inputRef.current) inputRef.current.focus();
  }

  function handleChange(e) {
    const value = e.target.value;

    // start timer on first character
    if (!startedAt && value.length > 0) setStartedAt(Date.now());

    // if already completed, ignore further typing
    if (isCompleted) return;

    setInput(value);

    // compute correct chars and errors
    let correct = 0;
    for (let i = 0; i < value.length; i++) {
      if (i < target.length && value[i] === target[i]) correct++;
    }
    setCorrectChars(correct);
    setErrors(Math.max(0, value.length - correct));

    // completion detection (user typed full sentence)
    if (value.length >= target.length) {
      setFinishedAt(Date.now());
      setIsCompleted(true);
      clearInterval(timerRef.current);
    }
  }

  // computed metrics
  const totalTyped = input.length;
  const accuracy = totalTyped === 0 ? 100 : Math.round((correctChars / totalTyped) * 100);
  const elapsedMs = (isCompleted ? finishedAt : startedAt) ? ((isCompleted ? finishedAt : Date.now()) - (startedAt || Date.now())) : 0;
  const elapsedMinutes = Math.max(elapsedMs / 1000 / 60, 1 / 60);
  const wpmFinal = Math.round((correctChars / 5) / elapsedMinutes);

  // helper to render highlighted target with color marks
  function renderHighlighted() {
    const chars = target.split("");
    return chars.map((ch, i) => {
      const typedChar = input[i];
      let className = "char";
      if (typedChar == null) className += " not-typed";
      else if (typedChar === ch) className += " correct";
      else className += " wrong";
      return (
        <span key={i} className={className}>
          {ch}
        </span>
      );
    });
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.h1}>Typing Test</h1>
      <div style={styles.card}>
        <div style={styles.targetBox}>{renderHighlighted()}</div>

        <textarea
          ref={inputRef}
          placeholder="Type the sentence above..."
          value={input}
          onChange={handleChange}
          rows={3}
          style={styles.textarea}
          disabled={isCompleted}
        />

        <div style={styles.metricsRow}>
          <div style={styles.metricItem}>
            <div style={styles.metricLabel}>Accuracy</div>
            <div style={styles.metricValue}>{accuracy}%</div>
          </div>
          <div style={styles.metricItem}>
            <div style={styles.metricLabel}>Errors</div>
            <div style={styles.metricValue}>{errors}</div>
          </div>
          <div style={styles.metricItem}>
            <div style={styles.metricLabel}>WPM (live)</div>
            <div style={styles.metricValue}>{wpmLive}</div>
          </div>
          <div style={styles.metricItem}>
            <div style={styles.metricLabel}>WPM (final)</div>
            <div style={styles.metricValue}>{isCompleted ? wpmFinal : "—"}</div>
          </div>
        </div>

        <div style={styles.buttonsRow}>
          <button style={styles.button} onClick={() => reset(true)}>
            Restart
          </button>
          <button style={styles.button} onClick={() => setTarget(chooseRandom())}>
            New Sentence
          </button>
          <button
            style={{ ...styles.button, marginLeft: "auto" }}
            onClick={() => {
              navigator.clipboard?.writeText(target);
              alert("Target sentence copied to clipboard");
            }}
          >
            Copy Sentence
          </button>
        </div>

        <div style={styles.note}>
          Tip: accuracy & errors update live. Final WPM is calculated after you finish typing the
          full sentence.
        </div>
      </div>
    
      <style>{`
        .char { white-space: pre; font-family: inherit; font-size: 1rem; padding: 0 2px; }
        .char.correct { background: rgba(76,175,80,0.15); color: #2e7d32; }
        .char.wrong { background: rgba(244,67,54,0.12); color: #b71c1c; text-decoration: underline; }
        .char.not-typed { color: #666; }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 40,
    background: "linear-gradient(180deg,#f7fbff,#ffffff)",
    fontFamily: "Inter, Roboto, Arial, sans-serif",
  },
  h1: { margin: 0, marginBottom: 18 },
  card: {
    width: "min(880px, 94%)",
    background: "white",
    borderRadius: 12,
    padding: 20,
    boxShadow: "0 8px 24px rgba(20,20,30,0.06)",
  },
  targetBox: {
    minHeight: 56,
    border: "1px solid #eee",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 2,
    fontSize: 18,
  },
  textarea: {
    width: "100%",
    padding: 12,
    fontSize: 16,
    borderRadius: 8,
    border: "1px solid #ddd",
    resize: "vertical",
    boxSizing: "border-box",
  },
  metricsRow: {
    display: "flex",
    gap: 12,
    marginTop: 12,
    alignItems: "center",
    flexWrap: "wrap",
  },
  metricItem: { minWidth: 110 },
  metricLabel: { fontSize: 12, color: "#666" },
  metricValue: { fontSize: 18, fontWeight: 700 },
  buttonsRow: { display: "flex", gap: 8, marginTop: 12, alignItems: "center" },
  button: {
    background: "#0f62fe",
    color: "white",
    border: "none",
    padding: "8px 12px",
    borderRadius: 8,
    cursor: "pointer",
  },
  note: { marginTop: 12, fontSize: 13, color: "#444" },
};
