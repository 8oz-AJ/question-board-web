"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8787";

export default function QuestionPage() {
  const params = useParams();
  const router = useRouter();
  const questionId = params.id;

  const [questionData, setQuestionData] = useState(null);
  const [replyList, setReplyList] = useState([]);
  const [missingMsg, setMissingMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const [authorName, setAuthorName] = useState("");
  const [replyText, setReplyText] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function loadDetails() {
    const qRes = await fetch(`${API}/questions/${questionId}`);
    const qJson = await qRes.json();

    if (!qRes.ok) {
      setMissingMsg(qJson.errorMessage || "Question not found");
      setLoading(false);
      return;
    }

    setQuestionData(qJson);
    setMissingMsg("");

    const aRes = await fetch(`${API}/questions/${questionId}/answers`);
    if (aRes.ok) {
      const aJson = await aRes.json();
      setReplyList(aJson);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadDetails();
  }, [questionId]);

  async function sendReply(event) {
    event.preventDefault();
    setErrMsg("");

    const res = await fetch(`${API}/questions/${questionId}/answers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        author: authorName,
        answer: replyText,
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      setErrMsg(data.errorMessage || "Could not send reply");
      return;
    }

    setReplyText("");
    await loadDetails();
  }

  async function removeQuestion() {
    setErrMsg("");
    setDeleting(true);

    const res = await fetch(`${API}/questions/${questionId}`, {
      method: "DELETE",
    });
    const data = await res.json();

    if (!res.ok) {
      setErrMsg(data.errorMessage || "Could not delete question");
      setDeleting(false);
      return;
    }

    router.push("/");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-600 flex items-center justify-center px-4">
        <p className="text-sm font-medium">Loading...</p>
      </main>
    );
  }

  if (missingMsg || !questionData) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 max-w-sm w-full">
          <p className="text-lg font-bold text-red-600">
            {missingMsg || "Question not found"}
          </p>
          <Link
            href="/"
            className="inline-block text-sm font-semibold text-slate-700 hover:text-slate-900"
          >
            Back to board
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            Back to board
          </Link>

          <button
            type="button"
            onClick={removeQuestion}
            disabled={deleting}
            className="rounded-xl bg-red-50 hover:bg-red-100 disabled:opacity-50 text-red-600 border border-red-200 px-4 py-2 text-sm font-semibold cursor-pointer"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>

        <article className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            <span className="text-slate-500">
              #{questionData.id} · {questionData.student}
            </span>
            <span
              className={`rounded-full px-3 py-1 ${
                questionData.answered
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {questionData.answered ? "Answered" : "Waiting for answer"}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {questionData.question}
          </h1>
        </article>

        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-bold">Answers ({replyList.length})</h2>

          {replyList.length === 0 ? (
            <p className="text-sm text-slate-500">No answers yet</p>
          ) : (
            <div className="space-y-2.5">
              {replyList.map((reply) => (
                <div
                  key={reply.id}
                  className="rounded-2xl bg-slate-50 border border-slate-100 p-4 space-y-1"
                >
                  <div className="text-xs font-bold text-slate-700">
                    {reply.author}
                  </div>
                  <p className="text-sm text-slate-900">{reply.answer}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <form
          onSubmit={sendReply}
          className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3"
        >
          <h2 className="text-lg font-bold">Write an answer</h2>

          <input
            type="text"
            placeholder="Your name"
            value={authorName}
            onChange={(event) => setAuthorName(event.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
          />

          <textarea
            rows={3}
            placeholder="Type your answer"
            value={replyText}
            onChange={(event) => setReplyText(event.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
          />

          {errMsg && (
            <p className="text-sm font-medium text-red-600">{errMsg}</p>
          )}

          <button
            type="submit"
            className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-5 py-2.5 cursor-pointer"
          >
            Reply
          </button>
        </form>
      </div>
    </main>
  );
}
