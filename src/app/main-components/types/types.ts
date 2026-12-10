export type SpotlightVideo = {
    youtubeId: string;
    youtubeStart: number;
    youtubeWatchUrl: string;
    videoSource: string | undefined;
    videoAspectRatio?: string;
}

export type TechnicalToolkitProps = {
    leetCodeUrl?: string | null;
}

export type CertificatePreviewProps = {
    issuer: string;
}