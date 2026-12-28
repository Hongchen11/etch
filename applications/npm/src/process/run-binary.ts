import { spawn, type ChildProcess } from "node:child_process";

const FORWARDED_SIGNALS: NodeJS.Signals[] = ["SIGINT", "SIGTERM", "SIGHUP", "SIGQUIT"];

export function runBinary(binaryPath: string, args: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
        const child = spawn(binaryPath, args, { stdio: "inherit" });

        forwardSignals(child);
        child.on("error", reject);
        child.on("exit", (code, signal) => {
            stopForwardingSignals();

            if (signal) {
                endWithSignal(signal);
                resolve();

                return;
            }

            process.exitCode = code ?? 1;
            resolve();
        });
    });
}

function forwardSignals(child: ChildProcess): void {
    for (const signal of FORWARDED_SIGNALS) {
        process.on(signal, () => child.kill(signal));
    }
}

function stopForwardingSignals(): void {
    for (const forwarded of FORWARDED_SIGNALS) process.removeAllListeners(forwarded);
}

function endWithSignal(signal: NodeJS.Signals): void {
    process.kill(process.pid, signal);
}
