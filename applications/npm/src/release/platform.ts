const RELEASE_PLATFORMS = new Map([
    ["linux:x64", "linux-x86_64"],
    ["linux:arm64", "linux-arm64"],
    ["darwin:arm64", "macos-arm64"],
]);

const WINDOWS_MESSAGE =
    "Etch does not run natively on Windows; run it inside WSL, where the Linux binary works: https://learn.microsoft.com/windows/wsl/install";

export function releasePlatformFor(platformKey: string): string | undefined {
    return RELEASE_PLATFORMS.get(platformKey);
}

export function unsupportedPlatformMessage(platformKey: string): string {
    if (platformKey.startsWith("win32:")) return WINDOWS_MESSAGE;

    return `unsupported platform ${platformKey}; supported: linux x64, linux arm64, macOS arm64`;
}

export function detectReleasePlatform(): string {
    const platformKey = `${process.platform}:${process.arch}`;
    const platform = releasePlatformFor(platformKey);

    if (!platform) throw new Error(unsupportedPlatformMessage(platformKey));

    return platform;
}
