import type { CSSProperties } from "react";
import tokens from "../../design-tokens.json";

const { colors, layout, typography } = tokens;

export const designStyle: CSSProperties & Record<`--${string}`, string> = {
  "--accent": colors.accent,
  "--ink": colors.ink,
  "--muted": colors.muted,
  "--background": colors.background,
  "--surface": colors.surface,
  "--border": colors.border,
  "--tint": colors.tint,
  "--body-font": `"${typography.primary} Variable", ${typography.primary}, sans-serif`,
  "--secondary-font": `"${typography.technical} Variable", var(--body-font)`,
  "--content-width": `${layout.desktopContent}px`,
  "--mobile-margin": `${layout.mobileMargin}px`,
  "--section-padding": `${layout.sectionPaddingDesktop}px`,
  "--button-padding": `${layout.buttonHorizontalPadding}px`,
  "--button-radius": `${layout.buttonRadius}px`,
  "--cover-radius": `${layout.coverRadius}px`,
  "--video-ratio": layout.videoAspectRatio.replace(":", " / "),
};
