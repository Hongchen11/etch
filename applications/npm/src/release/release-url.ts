const RELEASES_URL = "https://github.com/francogalfre/etch/releases/download";

export function releaseAssetName(platform: string): string {
    return `etch-${platform}.tar.gz`;
}

export function releaseBaseUrl(environment: NodeJS.ProcessEnv, packageVersion: string): string {
    if (environment.ETCH_DOWNLOAD_URL) return environment.ETCH_DOWNLOAD_URL.replace(/\/$/, "");

    return `${RELEASES_URL}/${environment.ETCH_VERSION || `v${packageVersion}`}`;
}
