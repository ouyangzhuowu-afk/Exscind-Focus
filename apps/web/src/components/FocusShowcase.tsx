import type { LandingCopy } from "../copy/landing";
import { FrictionCard } from "./FrictionCard";

interface FocusShowcaseProps {
  readonly copy: LandingCopy;
}

export function FocusShowcase({ copy }: FocusShowcaseProps) {
  const isZh = /[\u4e00-\u9fff]/.test(copy.focus.title);

  return (
    <section
      id="method"
      className="border-t border-rule bg-paper py-24 sm:py-32"
    >
      <div className="ink-container grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="min-w-0 lg:col-span-5">
          <h2 className="ink-section-title">
            {isZh && copy.focus.title.startsWith("硬拦截只会") ? (
              <>
                <span className="block">硬拦截只会</span>
                <span className="block">{copy.focus.title.slice(5)}</span>
              </>
            ) : (
              copy.focus.title
            )}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-ink-2">{copy.focus.body}</p>
          <ul className="ink-ruled mt-8">
            {copy.focus.points.map((point) => (
              <li key={point} className="py-4 text-sm leading-relaxed text-ink-2">
                {point}
              </li>
            ))}
          </ul>
        </div>

        {/* Single containment layer directly on paper — ZERO card inside a card */}
        <div className="min-w-0 lg:col-span-7">
          <FrictionCard copy={copy} />
        </div>
      </div>
    </section>
  );
}
