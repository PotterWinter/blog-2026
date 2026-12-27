"use client";

import { useEffect, useRef } from "react";
import TransitionLink from "../TransitionLink";
import styles from "./Post.module.css";

// Scrolled this far past the point where it meets the nav bar, it's full ink
const FULL_AFTER = 10;

// 04 "Back to Blog" / "Back to Projects": scrolls up with the page, then stays under the
// nav bar to the end of the article (owner, 27 Dec 69). From where it meets the bar, 10px
// of scrolling take it from its faint 45% to full ink (--stuck, 0 to 1); it's drawn in
// difference, so it turns light over anything dark (Post.module.css .back).
export default function BackLink({ project }: { project: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const above = el?.previousElementSibling; // the cover: where it would be, unstuck
    if (!el || !above) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const own = above.getBoundingClientRect().bottom + parseFloat(getComputedStyle(el).marginTop);
      const past = el.getBoundingClientRect().top - own;
      el.style.setProperty("--stuck", String(Math.min(1, Math.max(0, past / FULL_AFTER))));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(measure);
    };
    measure();
    // Capture: the editor's Preview scrolls in a box of its own, not the page
    window.addEventListener("scroll", ask, { capture: true, passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask, { capture: true });
      window.removeEventListener("resize", ask);
    };
  }, []);

  return (
    <div ref={ref} className={styles.back} data-reveal>
      <TransitionLink href={project ? "/project" : "/"} className={`label ${styles.backLink}`}>
        <svg
          viewBox="0 0 26 14"
          width="1.3em"
          height="0.7em"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="square"
          aria-hidden="true"
        >
          <path vectorEffect="non-scaling-stroke" d="M26 7H2M7 1.5 1 7l6 5.5" />
        </svg>{" "}
        {project ? "Back to Projects" : "Back to Blog"}
      </TransitionLink>
    </div>
  );
}
