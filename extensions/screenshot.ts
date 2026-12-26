import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { StringEnum, type ImageContent, type TextContent } from "@earendil-works/pi-ai";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { Type, type Static } from "typebox";
import { Value } from "typebox/value";

const unit = Type.Number({ minimum: 0, maximum: 1 });
const unitSize = Type.Number({ exclusiveMinimum: 0, maximum: 1 });
const windowIdSchema = Type.Integer({ minimum: 1, maximum: 0xffffffff, description: "Window ID from screenshot_targets." });
const parameters = Type.Object({
  mode: StringEnum(["full", "region", "window"] as const, { description: "Main display, rectangle on the main display, or window by ID." }),
  delaySeconds: Type.Optional(Type.Integer({ minimum: 0, maximum: 30, description: "Delay before full-screen capture only." })),
  region: Type.Optional(Type.Object({ x: unit, y: unit, width: unitSize, height: unitSize }, {
    additionalProperties: false,
    description: "Required for region mode. Fractions from 0 to 1 relative to the entire main display, measured from its top-left corner.",
  })),
  windowId: Type.Optional(windowIdSchema),
}, { additionalProperties: false });
const appFilter = Type.Optional(Type.String({ maxLength: 100, description: "Filter by app name (case-insensitive substring)." }));

const boundsSchema = Type.Object({
  x: Type.Number(), y: Type.Number(),
  width: Type.Number({ exclusiveMinimum: 0 }), height: Type.Number({ exclusiveMinimum: 0 }),
});
const targetsSchema = Type.Object({
  mainDisplay: boundsSchema,
  windows: Type.Array(Type.Object({
    id: windowIdSchema,
    app: Type.String(),
    title: Type.Optional(Type.String()),
    bounds: boundsSchema,
  })),
});

// The built-in JXA bridge exposes Core Graphics without a separate executable or an Accessibility prompt.
const targetsScript = `
ObjC.import("CoreGraphics");
const options = Number($.kCGWindowListOptionOnScreenOnly) | Number($.kCGWindowListExcludeDesktopElements);
const raw = $.CGWindowListCopyWindowInfo(options, 0);
const rows = ObjC.deepUnwrap(ObjC.castRefToObject(raw));
if (!Array.isArray(rows)) throw new Error("macOS did not return a window list.");
const display = $.CGDisplayBounds($.CGMainDisplayID());
const windows = rows.flatMap(row => {
  const b = row.kCGWindowBounds;
  if (row.kCGWindowLayer !== 0 || row.kCGWindowAlpha === 0 || !b || b.Width <= 0 || b.Height <= 0 ||
      !Number.isInteger(row.kCGWindowNumber) || row.kCGWindowNumber <= 0 || typeof row.kCGWindowOwnerName !== "string") return [];
  const window = { id: row.kCGWindowNumber, app: row.kCGWindowOwnerName, bounds: { x: b.X, y: b.Y, width: b.Width, height: b.Height } };
  if (typeof row.kCGWindowName === "string" && row.kCGWindowName) window.title = row.kCGWindowName.slice(0, 200);
  return [window];
});
JSON.stringify({ mainDisplay: { x: display.origin.x, y: display.origin.y, width: display.size.width, height: display.size.height }, windows });
`;

type ScreenshotInput = Static<typeof parameters>;
type Rect = Static<typeof boundsSchema>;
type CaptureRequest =
  | { mode: "full"; delaySeconds?: number }
  | { mode: "region"; region: Rect }
  | { mode: "window"; windowId: number }
  | { mode: "region" | "window"; picker: true };
type Captured = { status: "captured"; path: string; png: Buffer };
type CaptureResult = Captured | { status: "cancelled" | "failed"; message: string };

const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const permissionHint = "If macOS blocked capture, allow your terminal in System Settings > Privacy & Security > Screen & System Audio Recording.";
const cancelled = { status: "cancelled", message: "Screenshot cancelled. No image was captured." } as const;

function toolCaptureRequest({ mode, delaySeconds, region, windowId }: ScreenshotInput): CaptureRequest {
  if (mode !== "full" && delaySeconds !== undefined) throw new Error("delaySeconds is only supported in full-screen mode.");
  if (mode !== "region" && region !== undefined) throw new Error("region is only supported in region mode.");
  if (mode !== "window" && windowId !== undefined) throw new Error("windowId is only supported in window mode.");
  if (mode === "full") return { mode, delaySeconds };
  if (mode === "window") {
    if (windowId === undefined) throw new Error("Window mode requires a windowId. List the current windows first.");
    return { mode, windowId };
  }
  if (!region) throw new Error("region mode requires a rectangle on the main display.");
  if (region.x + region.width > 1 || region.y + region.height > 1) {
    throw new Error("The region must fit entirely inside the main display.");
  }
  return { mode, region };
}

function regionFlag(region: Rect, display: Rect): string {
  const x = display.x + Math.floor(region.x * display.width);
  const y = display.y + Math.floor(region.y * display.height);
  const right = display.x + Math.ceil((region.x + region.width) * display.width);
  const bottom = display.y + Math.ceil((region.y + region.height) * display.height);
  if (right <= x || bottom <= y) throw new Error("The region is smaller than one screen point.");
  return `-R${x},${y},${right - x},${bottom - y}`;
}

export default function (pi: ExtensionAPI): void {
  let capturing = false;

  async function getTargets(signal?: AbortSignal): Promise<Static<typeof targetsSchema>> {
    if (process.platform !== "darwin") throw new Error("Screenshot targets are only supported on macOS.");
    signal?.throwIfAborted();
    const result = await pi.exec("/usr/bin/osascript", ["-l", "JavaScript", "-e", targetsScript], {
      signal, timeout: 5_000, maxBuffer: 131_072,
    });
    signal?.throwIfAborted();
    if (result.killed || result.code !== 0) {
      throw new Error(`Could not list macOS screenshot targets: ${result.stderr.trim().slice(0, 512) || "the metadata query failed"}.`);
    }
    const targets: unknown = JSON.parse(result.stdout);
    if (!Value.Check(targetsSchema, targets)) throw new Error("macOS returned invalid screenshot target metadata.");
    return targets;
  }

  async function captureFlags(request: CaptureRequest, signal?: AbortSignal): Promise<string[]> {
    if (request.mode === "full") return ["-m", `-T${request.delaySeconds ?? 0}`];
    if ("picker" in request) return ["-i", request.mode === "region" ? "-s" : "-w"];

    const targets = await getTargets(signal);
    if (request.mode === "region") return [regionFlag(request.region, targets.mainDisplay)];
    if (!targets.windows.some(window => window.id === request.windowId)) {
      throw new Error(`Window ${request.windowId} is no longer available. List the current windows again.`);
    }
    return [`-l${request.windowId}`, "-o"];
  }

  async function capture(request: CaptureRequest, ctx: ExtensionContext, signal?: AbortSignal): Promise<CaptureResult> {
    if (signal?.aborted) return cancelled;
    if (process.platform !== "darwin") return { status: "failed", message: "Screenshots are only supported on macOS." };
    if (capturing) return { status: "failed", message: "A screenshot is already in progress." };

    const { mode } = request;
    const interactive = "picker" in request;
    if (interactive && !ctx.hasUI) {
      return { status: "failed", message: "The manual picker requires an interactive Pi session on the Mac." };
    }

    capturing = true;
    let directory: string | undefined;
    let keep = false;
    try {
      const flags = await captureFlags(request, signal);
      if (signal?.aborted) return cancelled;
      directory = await mkdtemp(join(tmpdir(), "pi-screenshot-"));
      const path = join(directory, `${mode}.png`);
      if (signal?.aborted) return cancelled;
      if (interactive) {
        ctx.ui.notify(mode === "region" ? "Drag to select a region, or press Escape to cancel." : "Click a window, or press Escape to cancel.", "info");
      }
      const result = await pi.exec("/usr/sbin/screencapture", ["-x", "-tpng", ...flags, path], {
        signal,
        timeout: interactive ? 120_000 : 45_000,
        maxBuffer: 16_384,
      });
      if (signal?.aborted) return cancelled;
      if (result.killed) {
        return { status: "failed", message: result.truncated ? "Screenshot failed: macOS returned too much diagnostic output." : "Screenshot timed out." };
      }

      const diagnostic = (result.stderr.trim() || result.stdout.trim()).slice(0, 512);
      // The native picker can exit without a file or a diagnostic after Escape.
      if (interactive && (/\bcancell?(?:ed|ing)\b/i.test(diagnostic) || (result.code === 1 && !diagnostic))) return cancelled;
      if (result.code !== 0) {
        return { status: "failed", message: `Screenshot failed: ${diagnostic || `screencapture exited with code ${result.code}`}. ${permissionHint}` };
      }

      const png = await readFile(path, { signal }).catch((error: NodeJS.ErrnoException) => {
        if (error.code === "ENOENT") return undefined;
        throw error;
      });
      if (signal?.aborted) return cancelled;
      if (!png && interactive && !diagnostic) return cancelled;
      if (!png || png.length <= pngSignature.length || !png.subarray(0, pngSignature.length).equals(pngSignature)) {
        return { status: "failed", message: `macOS did not produce a valid PNG. ${permissionHint}` };
      }

      keep = true;
      return { status: "captured", path, png };
    } catch (error) {
      if (signal?.aborted) return cancelled;
      return { status: "failed", message: `Screenshot failed: ${error instanceof Error ? error.message : String(error)}` };
    } finally {
      if (directory && !keep) await rm(directory, { recursive: true, force: true }).catch(() => {});
      capturing = false;
    }
  }

  function formatCapture(result: Captured, ctx: ExtensionContext): { text: TextContent; image?: ImageContent } {
    const saved = `Screenshot saved to ${result.path}.`;
    if (!ctx.model?.input.includes("image")) {
      return { text: { type: "text", text: `${saved} The active model cannot inspect images.` } };
    }
    if (pi.getSettings().images?.blockImages) {
      return { text: { type: "text", text: `${saved} Image input is blocked in Pi settings.` } };
    }
    return {
      text: { type: "text", text: saved },
      image: { type: "image", mimeType: "image/png", data: result.png.toString("base64") },
    };
  }

  async function listTargets(app: string | undefined, signal?: AbortSignal) {
    const { mainDisplay, windows } = await getTargets(signal);
    const filter = app?.trim().toLowerCase();
    const matches = filter ? windows.filter(window => window.app.toLowerCase().includes(filter)) : windows;
    return {
      content: [{ type: "text" as const, text: JSON.stringify({
        mainDisplay,
        windows: matches.slice(0, 40),
        ...(matches.length > 40 ? { more: matches.length - 40 } : {}),
      }) }],
      details: undefined,
    };
  }

  async function captureForTool(input: ScreenshotInput, ctx: ExtensionContext, signal?: AbortSignal) {
    const request = toolCaptureRequest(input);
    const result = await capture(request, ctx, signal);
    if (result.status !== "captured") {
      return { content: [{ type: "text" as const, text: result.message }], details: undefined, isError: result.status === "failed" };
    }
    const { text, image } = formatCapture(result, ctx);
    return { content: image ? [text, image] : [text], details: { path: result.path, mode: request.mode } };
  }

  pi.registerTool({
    name: "screenshot_targets",
    label: "Screenshot Targets",
    description: "List the main display's bounds and IDs, titles when available, and bounds of regular on-screen macOS windows. Bounds are in screen points. Does not capture an image or change Spaces.",
    promptSnippet: "Find on-screen macOS window IDs and display bounds for screenshot",
    parameters: Type.Object({ app: appFilter }, { additionalProperties: false }),
    execute: (_id, { app }, signal) => listTargets(app, signal),
  });

  pi.registerTool({
    name: "screenshot",
    label: "Screenshot",
    description: "Capture the local Mac's main display, a rectangle on it, or a window by ID without a picker. Returns a temporary PNG and, when supported, the image itself.",
    promptSnippet: "Capture a macOS screenshot for visual verification",
    promptGuidelines: [
      "Use screenshot for the user's current visual verification task. Prefer a known window or region over capturing unrelated screen content.",
      "Use screenshot_targets to find a window ID. For a region screenshot, express the rectangle relative to the whole main display, not a previous window or region crop.",
      "If a targeted screenshot fails, do not fall back to a full-screen capture without asking.",
    ],
    parameters,
    executionMode: "sequential",
    execute: (_id, input, signal, _onUpdate, ctx) => captureForTool(input, ctx, signal),
  });

  pi.registerCommand("screenshot", {
    description: "Capture and send a screenshot: /screenshot [full|region|window] (default: full; region and window use the picker)",
    async handler(args, ctx) {
      const mode = args.trim() || "full";
      if (mode !== "full" && mode !== "region" && mode !== "window") {
        ctx.ui.notify("Usage: /screenshot [full|region|window]", "warning");
        return;
      }
      if (!ctx.isIdle()) {
        ctx.ui.notify("Wait for the agent to finish before running /screenshot.", "warning");
        return;
      }
      const request: CaptureRequest = mode === "full" ? { mode } : { mode, picker: true };
      const result = await capture(request, ctx, ctx.signal);
      if (result.status !== "captured") {
        ctx.ui.notify(result.message, result.status === "failed" ? "error" : "info");
        return;
      }
      const { text, image } = formatCapture(result, ctx);
      if (!image) {
        ctx.ui.notify(text.text, "warning");
        return;
      }
      pi.sendUserMessage([{ type: "text", text: `${text.text} Inspect it for the current task.` }, image], { deliverAs: "followUp" });
    },
  });
}
