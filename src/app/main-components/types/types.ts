// (alias) getSpotlightVideo(): {
//  youtubeId: string;
//  youtubeStart: number;
//  youtubeWatchUrl: string;
//  videoSource: string | undefined;
// }

export type SpotlightVideo = {
    youtubeId: string;
    youtubeStart: number;
    youtubeWatchUrl: string;
    videoSource: string | undefined;
}

export type TechnicalToolkitProps = {
    leetCodeUrl?: string | null;
}

export type CertificatePreviewProps = {
    issuer: string;
}