export function validateEmailInput(email) {
    const normalized = String(email ?? "").trim().toLowerCase();
    if (!normalized) {
        return { valid: false, normalized, reason: "Email address is required." };
    }
    if (normalized.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized)) {
        return { valid: false, normalized, reason: "Please enter a valid email address." };
    }
    return { valid: true, normalized };
}
export function validatePasswordInput(password, { minLength = 8, requireComplexity = false } = {}) {
    const value = String(password ?? "");
    if (!value) {
        return { valid: false, reason: "Password is required." };
    }
    if (value.length < minLength) {
        return { valid: false, reason: `Password must be at least ${minLength} characters long.` };
    }
    if (requireComplexity && (!/[A-Za-z]/.test(value) || !/\d/.test(value))) {
        return { valid: false, reason: "Password must include at least one letter and one number." };
    }
    return { valid: true };
}
export const SAHYADRI_BRANCHES = [
    { code: "CS", name: "Computer Science & Engineering", aliases: ["cs", "cse"] },
    { code: "CA", name: "CSE (Artificial Intelligence & Machine Learning)", aliases: ["ca", "ai", "aiml"] },
    { code: "IS", name: "Information Science & Engineering", aliases: ["is", "ise"] },
    { code: "EC", name: "Electronics & Communication Engineering", aliases: ["ec", "ece"] },
    { code: "ME", name: "Mechanical Engineering", aliases: ["me", "mech"] },
    { code: "RA", name: "Robotics & Automation", aliases: ["ra", "rob"] },
    { code: "CV", name: "Civil Engineering", aliases: ["cv", "ce"] },
    { code: "MB", name: "MBA", aliases: ["mb", "mba"] },
];
/**
 * Validates official Sahyadri student email patterns such as:
 *   name.branchinitialsAdmissionYear@sahyadri.edu.in
 * e.g. prashanth.cs24@sahyadri.edu.in or aarav.is2024@sahyadri.edu.in
 * Note: domain & format validation alone does not prove institutional verification.
 */
export function validateSahyadriStudentEmail(email) {
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
        return { valid: false, reason: "College email address is required.", normalized };
    }
    if (!normalized.endsWith("@sahyadri.edu.in")) {
        return {
            valid: false,
            reason: "Please use an official @sahyadri.edu.in college email address.",
            normalized,
        };
    }
    const studentPattern = /^[a-z][a-z0-9._-]{1,40}\.[a-z]{2,5}(?:\d{2}|\d{4})@sahyadri\.edu\.in$/;
    if (!studentPattern.test(normalized)) {
        return {
            valid: false,
            reason: "Student email must follow the Sahyadri format: name.branchYY@sahyadri.edu.in (for example, aarav.cs24@sahyadri.edu.in).",
            normalized,
        };
    }
    return { valid: true, normalized };
}
export function validateUsn(usn) {
    const normalized = usn.trim().toUpperCase();
    if (!/^4SF\d{2}[A-Z]{2,4}\d{3}$/.test(normalized)) {
        return {
            valid: false,
            normalized,
            reason: "USN must match the Sahyadri format such as 4SF23CS001.",
        };
    }
    return { valid: true, normalized };
}
/**
 * Verifies that an institutional Sahyadri email (name.branchYY@sahyadri.edu.in)
 * corresponds to the supplied USN (4SFYYBBNNN), selected branch, and admission year.
 */
export function validateStudentEnrollmentMatch(params) {
    const emailCheck = validateSahyadriStudentEmail(params.email);
    if (!emailCheck.valid) {
        return { valid: false, reason: emailCheck.reason };
    }
    const usnCheck = validateUsn(params.usn);
    if (!usnCheck.valid) {
        return { valid: false, reason: usnCheck.reason };
    }
    const localPart = emailCheck.normalized.split("@")[0];
    const segmentMatch = localPart.match(/\.([a-z]{2,5})(\d{2}|\d{4})$/);
    const usnMatch = usnCheck.normalized.match(/^4SF(\d{2})([A-Z]{2,4})(\d{3})$/);
    if (!segmentMatch || !usnMatch) {
        return { valid: false, reason: "Unable to verify institutional email against USN." };
    }
    const [, emailBranchRaw, emailYearRaw] = segmentMatch;
    const [, usnYearYY, usnBranchCode] = usnMatch;
    const emailYearYY = emailYearRaw.slice(-2);
    const selectedYearYY = String(params.admissionYear).slice(-2);
    if (emailYearYY !== usnYearYY || selectedYearYY !== usnYearYY) {
        return {
            valid: false,
            reason: `Admission year in your email (.${emailBranchRaw}${emailYearRaw}) and USN (4SF${usnYearYY}...) must match.`,
        };
    }
    const selectedBranchObj = SAHYADRI_BRANCHES.find((b) => b.code === params.branch.toUpperCase());
    const acceptedAliases = selectedBranchObj
        ? [selectedBranchObj.code.toLowerCase(), ...selectedBranchObj.aliases]
        : [params.branch.toLowerCase()];
    if (!acceptedAliases.includes(emailBranchRaw.toLowerCase()) ||
        !acceptedAliases.includes(usnBranchCode.toLowerCase())) {
        return {
            valid: false,
            reason: `Branch code in your email (.${emailBranchRaw}) and USN (${usnBranchCode}) must match your selected branch (${params.branch}).`,
        };
    }
    return { valid: true };
}
export const DISALLOWED_ASSISTANCE_KEYWORDS = [
    "alcohol",
    "liquor",
    "beer",
    "wine",
    "vodka",
    "whiskey",
    "cigarette",
    "tobacco",
    "vape",
    "nicotine",
    "weed",
    "cannabis",
    "drug",
    "weapon",
    "knife",
    "firecracker",
    "explosive",
];
export function validateAssistanceItemName(itemName, description) {
    const combined = `${itemName} ${description}`.toLowerCase();
    for (const term of DISALLOWED_ASSISTANCE_KEYWORDS) {
        if (combined.includes(term)) {
            return `Requests involving "${term}" are not permitted. Campusmate assistance is strictly for lawful essential campus items.`;
        }
    }
    return null;
}
export const COLLECTION_POINTS = [
    "Main Building Reception",
    "Food Court",
    "Student Lounge - 1",
    "Student Lounge - 2",
    "Sahyadri Stationery Society (Room 023)",
    "Boys Hostel Gate",
    "Girls Hostel Gate",
    "Security Gate",
];
