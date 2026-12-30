"use client";

import { useEffect, useRef, useState } from "react";

type Message = { text: string; isError: boolean };
type Question = { text: string; okLabel: string; answer: (ok: boolean) => void };

const STORAGE_KEY = "notice";

// 画面に置いた <Notice /> とつながる。置かれるまでは何もしない
let showMessage: (message: Message) => void = () => {};
let showQuestion: (question: Question) => void = () => {};

// 完了のお知らせを出す（alertの代わり）
export function notify(text: string) {
  showMessage({ text, isError: false });
}

// 失敗のお知らせを出す
export function notifyError(text: string) {
  showMessage({ text, isError: true });
}

// ページを読み込み直した後に、失敗のお知らせを出す
export function notifyErrorAfterReload(text: string) {
  sessionStorage.setItem(STORAGE_KEY, text);
}

// 実行してよいか確かめる（confirmの代わり）。実行するならtrueが返る
export function ask(text: string, okLabel: string): Promise<boolean> {
  return new Promise((answer) => showQuestion({ text, okLabel, answer }));
}

export default function Notice() {
  const [message, setMessage] = useState<Message | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    showMessage = setMessage;
    showQuestion = setQuestion;
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      sessionStorage.removeItem(STORAGE_KEY);
      notifyError(saved);
    }
  }, []);

  // しばらくしたらお知らせを消す。失敗は読む時間を長めにとる
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), message.isError ? 8000 : 4000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    if (question) dialog.current?.showModal();
  }, [question]);

  const close = (ok: boolean) => {
    question?.answer(ok);
    setQuestion(null);
    dialog.current?.close();
  };

  return (
    <>
      <div aria-live="polite" className="fixed inset-x-4 bottom-5 z-50 flex justify-center">
        {message && (
          <div
            data-notice
            className={`flex max-w-lg items-center gap-3 rounded-lg py-2 pr-2 pl-5 font-semibold text-white shadow-lg ${
              message.isError ? "bg-danger" : "bg-ink"
            }`}
          >
            <p className="whitespace-pre-line">{message.text}</p>
            <button
              type="button"
              aria-label="お知らせを閉じる"
              onClick={() => setMessage(null)}
              className="size-11 shrink-0 cursor-pointer rounded-md text-xl transition-colors hover:bg-white/25"
            >
              ×
            </button>
          </div>
        )}
      </div>

      {/* Escキーで閉じたときは「やめる」と同じ扱いにする */}
      <dialog
        ref={dialog}
        onCancel={() => close(false)}
        aria-labelledby="question"
        className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-xl bg-paper p-6 backdrop:bg-ink/60"
      >
        <p id="question" className="text-lg font-semibold">
          {question?.text}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn-plain" onClick={() => close(false)}>
            やめる
          </button>
          <button type="button" className="btn-primary" onClick={() => close(true)}>
            {question?.okLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}
