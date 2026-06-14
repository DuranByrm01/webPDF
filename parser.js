const fs = require("fs");
const pdf = require("pdf-parse");
const path = require("path");

async function parsePdf(filePath, rules = {}) {

    const buffer = fs.readFileSync(filePath);
    const data = await pdf(buffer);

    const text = data.text;

    const minTemp = rules.minTemp ?? 2;
    const maxTemp = rules.maxTemp ?? 8;

    const highest = parseFloat(
        (text.match(/Highest\s+Temperature\s*:?\s*(-?[\d.]+)/i) || [])[1]
    ) || null;

    const lowest = parseFloat(
        (text.match(/Lowest\s+Temperature\s*:?\s*(-?[\d.]+)/i) || [])[1]
    ) || null;

    const points = parseInt(
        (text.match(/Data\s+Points\s*:?\s*(\d+)/i) || [])[1]
    ) || null;

    const invalid = (v) =>
        v === null || v < minTemp || v > maxTemp;

    let reasons = [];

    if (invalid(highest)) reasons.push("Highest");
    if (invalid(lowest)) reasons.push("Lowest");
    if (points !== 30) reasons.push("Points");

    return {
        file: path.basename(filePath),
        highest,
        lowest,
        points,
        status: reasons.length ? "FAIL" : "PASS",
        reason: reasons.join(", ")
    };
}

module.exports = { parsePdf };