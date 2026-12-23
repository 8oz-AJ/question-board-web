"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL;

const BoardPage = () => {
  const [items, setItems] = useState([]);
  const [studentName, setStudentName] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const loadBoard = async () => {
    const res = await fetch(`${API}/questions`);
    const data = await res.json();

    if (!res.ok) {
      setErrMsg(data.errorMessage || "Failed to load questions");
      setLoading(false);
      return;
    }

    setItems(data);
    setErrMsg("");
    setLoading(false);
  };

  useEffect(() => {
    loadBoard();
  }, []);

  const submitQuestion = async (event) => {
    event.preventDefault();
    setErrMsg("");

    const res = await fetch(`${API}/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student: studentName,
        question: questionText,
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      setErrMsg(data.errorMessage || "Could not post question");
      return;
    }

    setQuestionText("");
    await loadBoard();
  };

  const pendingItems = items.filter((entry) => !entry.answered);
  const resolvedItems = items.filter((entry) => entry.answered);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Question Board
        </h1>

        <form
          onSubmit={submitQuestion}
          className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Your name"
              value={studentName}
              onChange={(event) => setStudentName(event.target.value)}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
            />
            <input
              type="text"
              placeholder="Ask a question..."
              value={questionText}
              onChange={(event) => setQuestionText(event.target.value)}
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            {errMsg ? (
              <p className="text-sm font-medium text-red-600">{errMsg}</p>
            ) : (
              <span className="text-xs text-slate-400">Server connected</span>
            )}
            <button
              type="submit"
              className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-5 py-2.5 cursor-pointer"
            >
              Ask
            </button>
          </div>
        </form>

        {loading ? (
          <p className="text-sm text-slate-500 text-center py-6">Loading...</p>
        ) : (
          <div className="space-y-6">
            <section className="space-y-3">
              <h2 className="text-base font-bold text-slate-900">
                Waiting for answer ({pendingItems.length})
              </h2>

              {pendingItems.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 text-sm text-slate-400">
                  No unanswered questions.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {pendingItems.map((entry) => (
                    <Link
                      key={entry.id}
                      href={`/${entry.id}`}
                      className="block bg-white rounded-2xl border border-slate-200 p-4 hover:border-slate-300"
                    >
                      <p className="font-semibold text-slate-900">
                        {entry.question}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        #{entry.id} · {entry.student}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-slate-600">
                Answered ({resolvedItems.length})
              </h2>

              {resolvedItems.length === 0 ? (
                <div className="bg-slate-100 rounded-2xl border border-slate-200 p-5 text-sm text-slate-400">
                  No answered questions.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {resolvedItems.map((entry) => (
                    <Link
                      key={entry.id}
                      href={`/${entry.id}`}
                      className="block bg-slate-100 rounded-2xl border border-slate-200 p-4 hover:bg-slate-200/60"
                    >
                      <p className="font-semibold text-slate-700">
                        {entry.question}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        #{entry.id} · {entry.student}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
};

export default BoardPage;
