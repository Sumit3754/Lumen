'use client';

import { CheckCircle2, XCircle } from 'lucide-react';

/**
 * Per-question review: what the learner picked, the right answer and why.
 * `review` items: { question, options, selectedIndex, correctIndex, isCorrect, explanation }
 */
export function QuizReview({ review = [] }) {
  if (!review.length) return null;

  return (
    <div className="grid gap-3">
      {review.map((item, index) => (
        <div key={`${index}-${item.question}`} className="rounded-input border border-[#ded7cd] bg-white/80 p-4">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm font-extrabold leading-6 text-text">
              {index + 1}. {item.question}
            </p>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-badge px-3 py-1.5 text-xs font-extrabold ${
                item.isCorrect ? 'bg-primary/10 text-primary' : 'bg-danger/10 text-danger'
              }`}
            >
              {item.isCorrect ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
              {item.isCorrect ? 'Correct' : 'Incorrect'}
            </span>
          </div>
          <ul className="mt-3 grid gap-1.5">
            {(item.options ?? []).map((option, optionIndex) => {
              const isAnswer = optionIndex === item.correctIndex;
              const isPicked = optionIndex === item.selectedIndex;
              return (
                <li
                  key={`${optionIndex}-${option}`}
                  className={`rounded-input border px-3 py-2 text-sm ${
                    isAnswer
                      ? 'border-primary/40 bg-primary/10 font-bold text-primary'
                      : isPicked
                        ? 'border-danger/40 bg-danger/10 text-danger'
                        : 'border-[#ece6dd] text-muted'
                  }`}
                >
                  {option}
                  {isAnswer && ' ✓'}
                  {isPicked && !isAnswer && ' — your answer'}
                </li>
              );
            })}
          </ul>
          {item.explanation && <p className="mt-3 text-sm leading-7 text-muted">{item.explanation}</p>}
        </div>
      ))}
    </div>
  );
}
