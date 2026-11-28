"use client";

import { useEffect, useState } from "react";
import { LoaderDiagram, loaderVariants } from "./loader-diagrams";
import styles from "./portfolio-loader.module.css";

function useLoaderPlayback() {
  const [variantIndex, setVariantIndex] = useState<number>();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame: number;
    let startTime: number | undefined;
    let lastFrame = 0;

    function animate(timestamp: number) {
      startTime ??= timestamp;
      const time = timestamp - startTime;
      // Sample the small diagrams at about 30 fps while the fallback is mounted.
      if (time - lastFrame >= 32) {
        lastFrame = time;
        setElapsed(time);
      }
      frame = window.requestAnimationFrame(animate);
    }

    function updatePlayback() {
      window.cancelAnimationFrame(frame);
      startTime = undefined;
      lastFrame = 0;
      setElapsed(0);
      if (!motionPreference.matches) frame = window.requestAnimationFrame(animate);
    }

    // Pick on the client so a prefetched fallback can show a new variant each time.
    const selectionFrame = window.requestAnimationFrame(() => {
      setVariantIndex(Math.floor(Math.random() * loaderVariants.length));
      updatePlayback();
    });

    motionPreference.addEventListener("change", updatePlayback);
    return () => {
      window.cancelAnimationFrame(selectionFrame);
      window.cancelAnimationFrame(frame);
      motionPreference.removeEventListener("change", updatePlayback);
    };
  }, []);

  return { variantIndex, elapsed };
}

const formatIndex = (index: number) => String(index).padStart(2, "0");

export default function PortfolioLoader() {
  const { variantIndex, elapsed } = useLoaderPlayback();
  const variant = variantIndex === undefined ? undefined : loaderVariants[variantIndex];

  return (
    <div className={styles.screen} data-route-loader>
      <p className="sr-only" role="status">Loading page…</p>
      <div className={styles.layout} aria-hidden="true">
        <div className={styles.header}>
          <span className={`wordmark ${styles.wordmark}`}>ab<span>.</span></span>
          <span>The Computer Science Series</span>
        </div>

        <div className={styles.content}>
          {variant && (
            <>
              <LoaderDiagram Diagram={variant.Diagram} elapsed={elapsed} />
              <div className={styles.metadata}>
                <p className={styles.category}>{variant.category}</p>
                <p className={styles.title}>{variant.title}<span>.</span></p>
                <p className={styles.formula}>{variant.formula}</p>
                <p className={styles.description}>{variant.description}</p>
              </div>
            </>
          )}
          <div className={styles.progress}>
            <div className={styles.track} />
            <span>Loading experience</span>
          </div>
        </div>

        <div className={styles.footer}>
          <span>Always a student of technology.</span>
          {variantIndex !== undefined && <span>{formatIndex(variantIndex + 1)} / {formatIndex(loaderVariants.length)}</span>}
        </div>
      </div>
    </div>
  );
}
