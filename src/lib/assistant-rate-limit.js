const MINUTE_WINDOW_MS = 60 * 1000;
const DAY_WINDOW_MS = 24 * 60 * 60 * 1000;
export const MAX_REQUESTS_PER_MINUTE = 8;
export const MAX_REQUESTS_PER_DAY = 40;
const g = globalThis;
function getStore() {
    if (!g.__campusmateAiRateLimit) {
        g.__campusmateAiRateLimit = new Map();
    }
    return g.__campusmateAiRateLimit;
}
export function checkAndRecordAssistantRateLimit(uid, now = Date.now()) {
    const store = getStore();
    let bucket = store.get(uid);
    if (!bucket) {
        bucket = { minute: [], day: [] };
        store.set(uid, bucket);
    }
    bucket.minute = bucket.minute.filter((ts) => now - ts < MINUTE_WINDOW_MS);
    bucket.day = bucket.day.filter((ts) => now - ts < DAY_WINDOW_MS);
    if (bucket.minute.length >= MAX_REQUESTS_PER_MINUTE) {
        const oldest = bucket.minute[0] ?? now;
        const retryAfterSeconds = Math.max(1, Math.ceil((MINUTE_WINDOW_MS - (now - oldest)) / 1000));
        return {
            allowed: false,
            retryAfterSeconds,
            remainingMinute: 0,
            remainingDay: Math.max(0, MAX_REQUESTS_PER_DAY - bucket.day.length),
        };
    }
    if (bucket.day.length >= MAX_REQUESTS_PER_DAY) {
        const oldest = bucket.day[0] ?? now;
        const retryAfterSeconds = Math.max(60, Math.ceil((DAY_WINDOW_MS - (now - oldest)) / 1000));
        return {
            allowed: false,
            retryAfterSeconds,
            remainingMinute: Math.max(0, MAX_REQUESTS_PER_MINUTE - bucket.minute.length),
            remainingDay: 0,
        };
    }
    bucket.minute.push(now);
    bucket.day.push(now);
    // Opportunistic cleanup so memory stays bounded
    if (store.size > 500) {
        for (const [key, val] of store.entries()) {
            const hasRecent = val.day.some((ts) => now - ts < DAY_WINDOW_MS);
            if (!hasRecent)
                store.delete(key);
        }
    }
    return {
        allowed: true,
        retryAfterSeconds: 0,
        remainingMinute: Math.max(0, MAX_REQUESTS_PER_MINUTE - bucket.minute.length),
        remainingDay: Math.max(0, MAX_REQUESTS_PER_DAY - bucket.day.length),
    };
}
export function getRateLimitStatus(uid, now = Date.now()) {
    const bucket = getStore().get(uid);
    const minuteUsed = bucket ? bucket.minute.filter((ts) => now - ts < MINUTE_WINDOW_MS).length : 0;
    const dayUsed = bucket ? bucket.day.filter((ts) => now - ts < DAY_WINDOW_MS).length : 0;
    return {
        limitPerMinute: MAX_REQUESTS_PER_MINUTE,
        limitPerDay: MAX_REQUESTS_PER_DAY,
        remainingMinute: Math.max(0, MAX_REQUESTS_PER_MINUTE - minuteUsed),
        remainingDay: Math.max(0, MAX_REQUESTS_PER_DAY - dayUsed),
    };
}
export function resetAssistantRateLimitForTests() {
    getStore().clear();
}
