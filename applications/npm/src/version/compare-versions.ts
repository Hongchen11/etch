const VERSION_PART_COUNT = 3;

export function compareVersions(left: string, right: string): number {
    const leftParts = numericParts(left);
    const rightParts = numericParts(right);

    for (let index = 0; index < VERSION_PART_COUNT; index += 1) {
        const difference = (leftParts[index] ?? 0) - (rightParts[index] ?? 0);

        if (difference !== 0) return difference;
    }

    return 0;
}

function numericParts(version: string): number[] {
    return version.split(".").map((part) => Number.parseInt(part, 10) || 0);
}
