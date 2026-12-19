import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedFirebaseUserFromRequest } from "@/lib/firebase-server";
import { checkAndRecordAssistantRateLimit, getRateLimitStatus, MAX_REQUESTS_PER_DAY, MAX_REQUESTS_PER_MINUTE, } from "@/lib/assistant-rate-limit";
import { CampusmateAssistantError, getGeminiConfig, runCampusmateAssistant, } from "@/lib/gemini-assistant";
const MAX_BODY_BYTES = 16_384;
const assistantRequestSchema = z.object({
    message: z
        .string()
        .trim()
        .min(1, "Please enter a question for Campusmate AI.")
        .max(1000, "Message is too long. Please keep questions under 1,000 characters."),
    history: z
        .array(z.object({
        // Explicitly disallow "system" role from untrusted clients
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1200),
    }))
        .max(6, "Conversation history window exceeds the maximum of 6 turns.")
        .optional()
        .default([]),
});
function isAuthorizedForAssistant(user) {
    if (user.role === "ADMIN" || user.role === "FACULTY") {
        return true;
    }
    if (user.role === "STUDENT" &&
        (user.membershipStatus === "VERIFIED_STUDENT" || user.membershipStatus === "STAFF")) {
        return true;
    }
    return false;
}
export async function GET(req) {
    const user = await getVerifiedFirebaseUserFromRequest(req);
    if (!user) {
        return NextResponse.json({ error: "Authentication required to check Campusmate AI status." }, { status: 401, headers: { "Cache-Control": "no-store" } });
    }
    const authorized = isAuthorizedForAssistant(user);
    const cfg = getGeminiConfig();
    const usage = getRateLimitStatus(user.uid);
    return NextResponse.json({
        configured: cfg.configured,
        model: cfg.model,
        authorized,
        rateLimit: {
            ...usage,
            limitPerMinute: MAX_REQUESTS_PER_MINUTE,
            limitPerDay: MAX_REQUESTS_PER_DAY,
        },
        readOnly: true,
    }, { status: 200, headers: { "Cache-Control": "no-store" } });
}
export async function POST(req) {
    // 1. Enforce valid Firebase Authentication (Bearer ID token or HttpOnly session cookie)
    const user = await getVerifiedFirebaseUserFromRequest(req);
    if (!user) {
        return NextResponse.json({ error: "Please sign in with your verified Campusmate account to use Campusmate AI." }, { status: 401, headers: { "Cache-Control": "no-store" } });
    }
    // 2. Enforce server-side role & active membership authorization
    if (!isAuthorizedForAssistant(user)) {
        return NextResponse.json({
            error: "Campusmate AI is available only to verified students, faculty, and administrators. Complete institutional email verification or await demo enrollment approval.",
        }, { status: 403, headers: { "Cache-Control": "no-store" } });
    }
    // 3. Guard against oversized request payloads before parsing
    const contentLength = Number(req.headers.get("content-length") || "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
        return NextResponse.json({ error: "Request payload is too large." }, { status: 413, headers: { "Cache-Control": "no-store" } });
    }
    let rawBodyText = "";
    try {
        rawBodyText = await req.text();
    }
    catch {
        return NextResponse.json({ error: "Unable to read request body." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
    if (Buffer.byteLength(rawBodyText, "utf8") > MAX_BODY_BYTES) {
        return NextResponse.json({ error: "Request payload exceeds the maximum allowed size." }, { status: 413, headers: { "Cache-Control": "no-store" } });
    }
    let parsedBody;
    try {
        parsedBody = JSON.parse(rawBodyText);
    }
    catch {
        return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
    // 4. Validate request structure with Zod (never trusts client system prompts or user identity)
    const validation = assistantRequestSchema.safeParse(parsedBody);
    if (!validation.success) {
        const firstIssue = validation.error.issues[0]?.message || "Invalid request input.";
        return NextResponse.json({ error: firstIssue }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
    // 5. Return a helpful setup error before burning user rate limit if Gemini is not configured
    const cfg = getGeminiConfig();
    if (!cfg.configured) {
        return NextResponse.json({
            code: "MISSING_API_KEY",
            error: "Gemini API is not configured yet. Add a free-tier GEMINI_API_KEY (from Google AI Studio) to .env.local and restart the server.",
        }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
    // 6. Conservative per-UID rate limiting to protect the free Gemini quota
    const limit = checkAndRecordAssistantRateLimit(user.uid);
    if (!limit.allowed) {
        return NextResponse.json({
            code: "RATE_LIMITED",
            error: `Usage limit reached to conserve the free Gemini quota. Please wait ${limit.retryAfterSeconds} seconds before sending another question.`,
            retryAfterSeconds: limit.retryAfterSeconds,
        }, {
            status: 429,
            headers: {
                "Cache-Control": "no-store",
                "Retry-After": String(limit.retryAfterSeconds),
            },
        });
    }
    // 7. Execute read-only LangChain + Gemini chain (zero student PII forwarded)
    try {
        const result = await runCampusmateAssistant({
            message: validation.data.message,
            history: validation.data.history,
        });
        return NextResponse.json({
            ...result,
            remainingRequests: {
                minute: limit.remainingMinute,
                day: limit.remainingDay,
            },
            timestamp: new Date().toISOString(),
        }, { status: 200, headers: { "Cache-Control": "no-store" } });
    }
    catch (err) {
        if (err instanceof CampusmateAssistantError) {
            return NextResponse.json({
                code: err.code,
                error: err.message,
            }, { status: err.status, headers: { "Cache-Control": "no-store" } });
        }
        return NextResponse.json({
            code: "UPSTREAM_ERROR",
            error: "Campusmate AI encountered an unexpected error. Please try again later.",
        }, { status: 500, headers: { "Cache-Control": "no-store" } });
    }
}
