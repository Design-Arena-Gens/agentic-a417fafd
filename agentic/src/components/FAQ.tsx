"use client";

import { useState } from "react";

const faqs = [
  {
    question: "How realistic are the generated figures?",
    answer:
      "The stage renders physically-based, human-proportioned silhouettes with soft anatomical detail but no facial or identifying features. This keeps the footage cinematic while preserving anonymity.",
  },
  {
    question: "Can I match the lighting to my documentary footage?",
    answer:
      "Yes. Upload a reference frame to derive palette and rim highlights, or write a prompt describing the lighting intentions. The engine remixes both to produce tailored lighting rigs.",
  },
  {
    question: "Do you store uploaded references?",
    answer:
      "No. All palette extraction happens in-browser. Your frames never leave your machine, and you can clear the cache with a single click.",
  },
  {
    question: "How do I integrate clips into my edit?",
    answer:
      "Download ultra-high-resolution stills or loopable motion. Drop them on your timeline, adjust color grading if needed, and they are ready as VO beds, transitions, or contextual overlays.",
  },
];

export function FAQ() {
  const [active, setActive] = useState<number | null>(0);
  return (
    <section
      id="faq"
      className="rounded-[40px] border border-white/10 bg-white/5 p-10"
    >
      <div className="space-y-3">
        <h2 className="text-2xl font-semibold text-white">FAQ</h2>
        <p className="text-sm text-white/60">
          Everything you need to know before weaving Liminal Atlas into your
          storytelling workflow.
        </p>
      </div>
      <div className="mt-8 divide-y divide-white/10">
        {faqs.map((faq, index) => {
          const open = active === index;
          return (
            <button
              key={faq.question}
              type="button"
              onClick={() => setActive(open ? null : index)}
              className="flex w-full flex-col gap-3 py-5 text-left transition hover:text-white"
            >
              <div className="flex items-center justify-between">
                <p className="text-base font-medium text-white">{faq.question}</p>
                <span className="text-sm text-white/40">
                  {open ? "−" : "+"}
                </span>
              </div>
              {open && (
                <p className="text-sm text-white/60">{faq.answer}</p>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
