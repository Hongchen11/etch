import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";
import { fetchBuffer } from "../../src/release/download.js";

test("fetchBuffer times out when the server never answers", async () => {
    const server = createServer(() => {
        // Accept the connection and send nothing.
    });

    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

    try {
        const address = server.address();
        assert.ok(address && typeof address === "object");
        await assert.rejects(fetchBuffer(`http://127.0.0.1:${address.port}/`, 5, 100), /timed out/);
    } finally {
        server.closeAllConnections();
        await new Promise<void>((resolve) => server.close(() => resolve()));
    }
});

test("fetchBuffer times out when the server stalls after the headers", async () => {
    const server = createServer((_request, response) => {
        response.writeHead(200, { "content-length": "100" });
        response.write("etch");
    });

    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

    try {
        const address = server.address();
        assert.ok(address && typeof address === "object");
        await assert.rejects(fetchBuffer(`http://127.0.0.1:${address.port}/`, 5, 100), /timed out after 100ms/);
    } finally {
        server.closeAllConnections();
        await new Promise<void>((resolve) => server.close(() => resolve()));
    }
});

test("fetchBuffer returns the body from a responding server", async () => {
    const server = createServer((_request, response) => {
        response.end("etch");
    });

    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

    try {
        const address = server.address();
        assert.ok(address && typeof address === "object");
        const body = await fetchBuffer(`http://127.0.0.1:${address.port}/`, 5, 1000);
        assert.equal(body.toString("utf8"), "etch");
    } finally {
        await new Promise<void>((resolve) => server.close(() => resolve()));
    }
});
