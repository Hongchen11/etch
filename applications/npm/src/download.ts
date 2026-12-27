import http, { type IncomingMessage } from "node:http";
import https from "node:https";

const MAXIMUM_REDIRECTS = 5;
const HTTP_OK = 200;

export async function fetchBuffer(url: string, redirectsLeft = MAXIMUM_REDIRECTS): Promise<Buffer> {
    const response = await openResponse(url);
    const location = redirectLocation(response);

    if (location !== undefined) {
        response.resume();

        return fetchBuffer(redirectTarget(url, location, redirectsLeft), redirectsLeft - 1);
    }
    if (response.statusCode !== HTTP_OK) {
        response.resume();

        throw new Error(`${url} answered ${response.statusCode}`);
    }

    return readBody(response);
}

function openResponse(url: string): Promise<IncomingMessage> {
    return new Promise((resolve, reject) => {
        const request = url.startsWith("https:") ? https.get(url, resolve) : http.get(url, resolve);

        request.on("error", reject);
    });
}

function redirectLocation(response: IncomingMessage): string | undefined {
    const status = response.statusCode ?? 0;

    if (status < 300 || status >= 400) return undefined;

    return response.headers.location;
}

function redirectTarget(from: string, location: string, redirectsLeft: number): string {
    if (redirectsLeft === 0) throw new Error(`too many redirects from ${from}`);

    const target = new URL(location, from).href;

    if (from.startsWith("https:") && !target.startsWith("https:")) throw new Error(`insecure redirect from ${from}`);

    return target;
}

function readBody(response: IncomingMessage): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        const chunks: Buffer[] = [];

        response.on("data", (chunk: Buffer) => chunks.push(chunk));
        response.on("end", () => resolve(Buffer.concat(chunks)));
        response.on("error", reject);
    });
}
