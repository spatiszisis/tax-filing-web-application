import { ApiError, apiRequest, streamApiPost } from "@/lib/api";
import { tokens } from "@/lib/tokens";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("apiRequest", () => {
  beforeEach(() => {
    tokens.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    tokens.clear();
  });

  it("attaches Authorization header when access token exists", async () => {
    tokens.setAccess("test-token");
    const mock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", mock);

    await apiRequest("/me");

    const init = mock.mock.calls[0][1] as RequestInit;
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer test-token");
  });

  it("omits auth when auth: false", async () => {
    tokens.setAccess("test-token");
    const mock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", mock);

    await apiRequest("/login", { auth: false, method: "POST", body: { x: 1 } });

    const init = mock.mock.calls[0][1] as RequestInit;
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
  });

  it("throws ApiError with status on non-2xx", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: "Bad" }), { status: 422 })),
    );
    await expect(apiRequest("/x")).rejects.toBeInstanceOf(ApiError);
  });

  it("attempts refresh on 401 and retries", async () => {
    tokens.set("expired-access", "valid-refresh");
    const fetchMock = vi
      .fn()
      // First call: 401
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      // Refresh call succeeds
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: "new-access" }), { status: 200 }),
      )
      // Retry succeeds
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await apiRequest("/me");

    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(tokens.getAccess()).toBe("new-access");
  });

  it("clears tokens when refresh fails", async () => {
    tokens.set("expired-access", "stale-refresh");
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 401 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiRequest("/me")).rejects.toBeInstanceOf(ApiError);
    expect(tokens.getAccess()).toBeNull();
    expect(tokens.getRefresh()).toBeNull();
  });
});

describe("streamApiPost", () => {
  beforeEach(() => {
    tokens.clear();
    vi.restoreAllMocks();
  });

  it("yields decoded chunks", async () => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode("Hello "));
        controller.enqueue(encoder.encode("world"));
        controller.close();
      },
    });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(stream, { status: 200 })));

    const chunks: string[] = [];
    for await (const chunk of streamApiPost("/tax/advice", { x: 1 })) {
      chunks.push(chunk);
    }
    expect(chunks.join("")).toBe("Hello world");
  });
});
