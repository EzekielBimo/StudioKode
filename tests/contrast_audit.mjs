// Contrast Audit Tool for StudioKode Soft & Organic Luxury 4-Color Palette
// Uses standard WCAG 2.1 relative luminance and contrast ratio algorithms.

function parseHex(hex) {
    hex = hex.replace('#', '');
    if (hex.length === 3) {
        hex = hex.split('').map(c => c + c).join('');
    }
    const num = parseInt(hex, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function alphaComposite(fgRgb, bgRgb, alpha) {
    return [
        Math.round(alpha * fgRgb[0] + (1 - alpha) * bgRgb[0]),
        Math.round(alpha * fgRgb[1] + (1 - alpha) * bgRgb[1]),
        Math.round(alpha * fgRgb[2] + (1 - alpha) * bgRgb[2]),
    ];
}

function srgbToLinear(c) {
    const val = c / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
}

function relativeLuminance(rgb) {
    const r = srgbToLinear(rgb[0]);
    const g = srgbToLinear(rgb[1]);
    const b = srgbToLinear(rgb[2]);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(rgb1, rgb2) {
    const l1 = relativeLuminance(rgb1);
    const l2 = relativeLuminance(rgb2);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
}

const jetBlack = parseHex('#0D0D0D');
const forestGreen = parseHex('#224F10');
const softIvory = parseHex('#EAFFD0');
const limeGreen = parseHex('#B0E454');

const forestTint15 = alphaComposite(forestGreen, jetBlack, 0.15);
const forestTint20 = alphaComposite(forestGreen, jetBlack, 0.20);
const forestTint40 = alphaComposite(forestGreen, jetBlack, 0.40);
const ivory75 = alphaComposite(softIvory, jetBlack, 0.75);
const ivory70 = alphaComposite(softIvory, jetBlack, 0.70);
const ivory65 = alphaComposite(softIvory, jetBlack, 0.65);
const ivory75OnTint20 = alphaComposite(softIvory, forestTint20, 0.75);
const ivory65OnTint15 = alphaComposite(softIvory, forestTint15, 0.65);

const pairings = [
    // Primary Typography
    { name: 'Soft Ivory (#EAFFD0) on Jet Black Canvas (#0D0D0D)', fg: softIvory, bg: jetBlack, target: 7.0 },
    { name: 'Soft Ivory (#EAFFD0) on Forest 15% Surface', fg: softIvory, bg: forestTint15, target: 7.0 },
    { name: 'Soft Ivory (#EAFFD0) on Forest 20% Surface', fg: softIvory, bg: forestTint20, target: 7.0 },

    // Body & Muted Typography (65% - 75% opacity)
    { name: 'Body Soft Ivory 75% on Jet Black (#0D0D0D)', fg: ivory75, bg: jetBlack, target: 4.5 },
    { name: 'Muted Soft Ivory 70% on Jet Black (#0D0D0D)', fg: ivory70, bg: jetBlack, target: 4.5 },
    { name: 'Placeholder Soft Ivory 65% on Jet Black (#0D0D0D)', fg: ivory65, bg: jetBlack, target: 4.5 },
    { name: 'Body Soft Ivory 75% on Forest 20% Surface', fg: ivory75OnTint20, bg: forestTint20, target: 4.5 },
    { name: 'Placeholder Soft Ivory 65% on Forest 15% Input', fg: ivory65OnTint15, bg: forestTint15, target: 4.5 },

    // Eyebrows & Accents
    { name: 'Lime Green Accent (#B0E454) on Jet Black (#0D0D0D)', fg: limeGreen, bg: jetBlack, target: 7.0 },
    { name: 'Lime Green Accent (#B0E454) on Forest 20% Surface', fg: limeGreen, bg: forestTint20, target: 4.5 },

    // Buttons
    { name: 'Primary Button Soft Ivory (#EAFFD0) on Forest Green (#224F10)', fg: softIvory, bg: forestGreen, target: 7.0 },
    { name: 'Primary Button Hover Jet Black (#0D0D0D) on Lime Green (#B0E454)', fg: jetBlack, bg: limeGreen, target: 7.0 },
    { name: 'Secondary Button Soft Ivory (#EAFFD0) on Forest 40% Tint', fg: softIvory, bg: forestTint40, target: 4.5 },

    // Badges
    { name: 'Badge Foliage Lime Green (#B0E454) on Forest 20% Tint', fg: limeGreen, bg: forestTint20, target: 4.5 },
    { name: 'Badge Forest Lime Green (#B0E454) on Solid Forest Green (#224F10)', fg: limeGreen, bg: forestGreen, target: 4.5 },

    // Selection & Notifications
    { name: 'Selection Soft Ivory (#EAFFD0) on Forest Green (#224F10)', fg: softIvory, bg: forestGreen, target: 7.0 },
    { name: 'Success Banner Soft Ivory (#EAFFD0) on Forest 20% Tint', fg: softIvory, bg: forestTint20, target: 4.5 },
    { name: 'Error Banner Soft Ivory (#EAFFD0) on Jet Black (#0D0D0D)', fg: softIvory, bg: jetBlack, target: 7.0 },
];

console.log('| Pairing | Ratio | Target | WCAG AA | WCAG AAA |');
console.log('|---|---|---|---|---|');

let failures = 0;
for (const p of pairings) {
    const ratio = contrastRatio(p.fg, p.bg);
    const aaPass = ratio >= p.target ? 'PASS' : 'FAIL';
    const aaaPass = ratio >= 7.0 ? 'PASS' : (ratio >= 4.5 ? 'AA-ONLY' : 'FAIL');
    if (aaPass === 'FAIL') failures++;
    console.log(`| ${p.name} | ${ratio.toFixed(2)}:1 | ${p.target}:1 | ${aaPass} | ${aaaPass} |`);
}

console.log(`\nTotal checked: ${pairings.length}, Failures: ${failures}`);
if (failures > 0) process.exit(1);
