const RELEASE_PLATFORMS = new Map([
    ["linux:x64", "linux-x86_64"],
    ["linux:arm64", "linux-arm64"],
    ["darwin:arm64", "macos-arm64"],
]);

export function releasePlatformFor(platformKey: string): string | undefined {
    return RELEASE_PLATFORMS.get(platformKey);
}

export function detectReleasePlatform(): string {
    const platformKey = `${process.platform}:${process.arch}`;
    const platform = releasePlatformFor(platformKey);

    if (!platform) throw new Error(`unsupported platform ${platformKey}; supported: linux x64, linux arm64, macOS arm64`);

    return platform;
}
