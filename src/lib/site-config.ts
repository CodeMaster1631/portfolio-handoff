export function getSiteUrl() {
  if (!process.env.SITE_URL) return undefined;

  const url = new URL(process.env.SITE_URL);
  if (!["http:", "https:"].includes(url.protocol) || url.pathname !== "/" || url.search || url.hash || url.username || url.password) {
    throw new Error("SITE_URL must be an HTTP or HTTPS origin.");
  }
  return url;
}

export function getSpotlightVideo() {
  const configuredId = process.env.SPOTLIGHT_YOUTUBE_ID?.trim();
  const customYouTubeId = configuredId && /^[A-Za-z0-9_-]{11}$/.test(configuredId)
    ? configuredId
    : undefined;
  const approvedVideoId = "3Zcs8nYJgjA";
  const youtubeId = customYouTubeId ?? approvedVideoId;
  const start = process.env.SPOTLIGHT_VIDEO_START_SECONDS?.trim();
  const startSeconds = start && /^\d+$/.test(start) && Number.isSafeInteger(Number(start))
    ? Number(start)
    : 72;

  const hostedSource = process.env.SPOTLIGHT_VIDEO_SRC?.trim() ?? "/video.mp4";
  const videoSource = hostedSource && getMediaSource(hostedSource, startSeconds);
  const youtubeStart = youtubeId === approvedVideoId ? 72 : 0;

  const youtubeWatchUrl = `https://www.youtube.com/watch?v=${youtubeId}&t=${youtubeStart}s`;

  // The bundled MP4 uses non-square pixels. Both recordings display at 8:5.
  const videoAspectRatio = videoSource && /^\/video\.(mp4|webm)([?#]|$)/.test(videoSource) ? "8 / 5" : undefined;

  return { youtubeId, youtubeStart, youtubeWatchUrl, videoSource: videoSource || undefined, videoAspectRatio };
}

function getMediaSource(source: string, startSeconds: number) {
  const localOrigin = "https://portfolio.invalid";
  const url = new URL(source, localOrigin);
  const local = source.startsWith("/") && url.origin === localOrigin;
  if ((!local && !source.startsWith("https://")) || url.username || url.password) {
    throw new Error("SPOTLIGHT_VIDEO_SRC must be a local public path or a direct HTTPS video URL.");
  }

  url.hash = startSeconds ? `t=${startSeconds}` : "";
  return local ? `${url.pathname}${url.search}${url.hash}` : url.href;
}
