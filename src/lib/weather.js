export function mapWmoCode(code) {
    if (code === 0)
        return { condition: "Clear sky", severity: "clear" };
    if (code === 1)
        return { condition: "Mainly clear", severity: "clear" };
    if (code === 2)
        return { condition: "Partly cloudy", severity: "cloudy" };
    if (code === 3)
        return { condition: "Overcast", severity: "cloudy" };
    if (code === 45 || code === 48)
        return { condition: "Foggy / misty", severity: "fog" };
    if (code >= 51 && code <= 55)
        return { condition: "Light drizzle", severity: "rain" };
    if (code === 56 || code === 57)
        return { condition: "Freezing drizzle", severity: "rain" };
    if (code === 61)
        return { condition: "Slight rain", severity: "rain" };
    if (code === 63)
        return { condition: "Moderate rain", severity: "rain" };
    if (code === 65)
        return { condition: "Heavy rain", severity: "rain" };
    if (code === 66 || code === 67)
        return { condition: "Freezing rain", severity: "rain" };
    if (code >= 71 && code <= 77)
        return { condition: "Snow / sleet", severity: "cloudy" };
    if (code === 80)
        return { condition: "Light rain showers", severity: "rain" };
    if (code === 81)
        return { condition: "Moderate rain showers", severity: "rain" };
    if (code === 82)
        return { condition: "Violent rain showers", severity: "storm" };
    if (code === 85 || code === 86)
        return { condition: "Snow showers", severity: "cloudy" };
    if (code === 95)
        return { condition: "Thunderstorm", severity: "storm" };
    if (code === 96 || code === 99)
        return { condition: "Thunderstorm with hail", severity: "storm" };
    return { condition: "Variable conditions", severity: "cloudy" };
}
export function buildStudentSuggestions(input) {
    const tips = [];
    if (input.severity === "storm") {
        tips.push({
            title: "Thunderstorm alert",
            detail: "Stay inside campus blocks during lightning and postpone outdoor ground activities until skies clear.",
            tone: "warn",
        });
    }
    else if (input.severity === "rain" || input.rainProbabilityPercent >= 50) {
        tips.push({
            title: "Carry an umbrella or raincoat",
            detail: `Rain probability is ${Math.round(input.rainProbabilityPercent)}%. Keep lab records and laptops in a waterproof sleeve.`,
            tone: "warn",
        });
    }
    if (input.temperatureC >= 32 || (input.temperatureC >= 29 && input.humidityPercent >= 75)) {
        tips.push({
            title: "Stay hydrated between lectures",
            detail: "Warm and humid coastal weather in Adyar. Carry a water bottle and prefer shaded walkways.",
            tone: "info",
        });
    }
    if (input.windSpeedKmh >= 25) {
        tips.push({
            title: "Breezy conditions on campus",
            detail: `Winds around ${Math.round(input.windSpeedKmh)} km/h. Secure loose project sheets and watch for wet walkways.`,
            tone: "info",
        });
    }
    if (tips.length === 0) {
        tips.push({
            title: "Comfortable campus weather",
            detail: "Good conditions for walking between blocks, bus commute, and evening outdoor activities.",
            tone: "good",
        });
    }
    if (input.rainProbabilityPercent < 30 && input.temperatureC >= 27) {
        tips.push({
            title: "Sun protection recommended",
            detail: "Low rain risk with bright conditions; consider sunglasses or light cotton clothing for afternoon classes.",
            tone: "info",
        });
    }
    return tips.slice(0, 3);
}
export function getSafeInPulseUrl() {
    const configured = process.env.NEXT_PUBLIC_INPULSE_PORTAL_URL?.trim();
    const fallback = "https://app.inpulse.education/signin";
    if (!configured)
        return fallback;
    try {
        const parsed = new URL(configured);
        if (parsed.protocol === "https:" && parsed.hostname === "app.inpulse.education") {
            return parsed.toString();
        }
        return fallback;
    }
    catch {
        return fallback;
    }
}
