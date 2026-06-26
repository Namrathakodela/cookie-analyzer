const PDFDocument = require("pdfkit");
const Analysis = require("../models/Analysis");

function safeText(value, fallback = "N/A") {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  return String(value);
}

function addSectionTitle(doc, title) {
  doc.moveDown(1);
  doc.fontSize(16).fillColor("#111827").text(title, { underline: true });
  doc.moveDown(0.5);
}

function addKeyValue(doc, key, value) {
  doc.fontSize(10).fillColor("#374151").text(`${key}: `, { continued: true });
  doc.fillColor("#111827").text(safeText(value));
}

async function resolveAnalysisData(body) {
  if (body.analysisId) {
    const analysis = await Analysis.findById(body.analysisId).lean();

    if (!analysis) {
      throw new Error("Analysis not found");
    }

    return analysis;
  }

  if (body.analysis) {
    return body.analysis;
  }

  if (body.url && body.cookies) {
    return body;
  }

  throw new Error("Send either analysisId or analysis data");
}

async function generateReport(req, res) {
  try {
    const analysis = await resolveAnalysisData(req.body);

    const doc = new PDFDocument({
      margin: 50,
      size: "A4"
    });

    const fileName = `cookie-analysis-${Date.now()}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

    doc.pipe(res);

    doc
      .fontSize(22)
      .fillColor("#0f172a")
      .text("Cookie Analyzer Report", { align: "center" });

    doc.moveDown(0.5);

    doc
      .fontSize(10)
      .fillColor("#64748b")
      .text("Automated privacy and cookie risk analysis", { align: "center" });

    addSectionTitle(doc, "Website Summary");

    addKeyValue(doc, "URL", analysis.url);
    addKeyValue(doc, "Analyzed At", analysis.analyzedAt);
    addKeyValue(doc, "Overall Risk Score", analysis.riskScore);
    addKeyValue(doc, "Risk Level", analysis.riskLevel);
    addKeyValue(doc, "Total Cookies", analysis.totalCookies);

    addSectionTitle(doc, "Cookie Summary");

    const summary = analysis.summary || {};

    addKeyValue(doc, "Essential", summary.essential || 0);
    addKeyValue(doc, "Analytics", summary.analytics || 0);
    addKeyValue(doc, "Marketing", summary.marketing || 0);
    addKeyValue(doc, "Functional", summary.functional || 0);
    addKeyValue(doc, "Unknown", summary.unknown || 0);
    addKeyValue(doc, "Third-party", summary.thirdParty || 0);
    addKeyValue(doc, "Persistent", summary.persistent || 0);

    addSectionTitle(doc, "GDPR Estimate");

    const gdpr = analysis.gdpr || {};

    addKeyValue(doc, "Compliant Estimate", gdpr.compliant ? "Yes" : "No");

    if (Array.isArray(gdpr.issues) && gdpr.issues.length > 0) {
      gdpr.issues.forEach((issue, index) => {
        doc
          .fontSize(10)
          .fillColor("#991b1b")
          .text(`${index + 1}. ${issue}`);
      });
    } else {
      doc.fontSize(10).fillColor("#166534").text("No major cookie compliance warnings detected.");
    }

    doc.moveDown(0.5);
    doc
      .fontSize(9)
      .fillColor("#64748b")
      .text(
        gdpr.disclaimer ||
          "This is an automated estimate based on detected cookies. It is not legal advice."
      );

    addSectionTitle(doc, "Detected Cookies");

    if (!Array.isArray(analysis.cookies) || analysis.cookies.length === 0) {
      doc.fontSize(10).fillColor("#374151").text("No cookies detected.");
    } else {
      analysis.cookies.forEach((cookie, index) => {
        doc
          .fontSize(12)
          .fillColor("#111827")
          .text(`${index + 1}. ${safeText(cookie.name)}`);

        doc.fontSize(9).fillColor("#374151");
        doc.text(`Domain: ${safeText(cookie.domain)}`);
        doc.text(`Type: ${safeText(cookie.type)}`);
        doc.text(`Purpose: ${safeText(cookie.purpose)}`);
        doc.text(`Expiry: ${safeText(cookie.expiry)}`);
        doc.text(`Value Preview: ${safeText(cookie.valuePreview)}`);
        doc.text(`Third-party: ${cookie.thirdParty ? "Yes" : "No"}`);
        doc.text(`Secure: ${cookie.secure ? "Yes" : "No"}`);
        doc.text(`HttpOnly: ${cookie.httpOnly ? "Yes" : "No"}`);
        doc.text(`SameSite: ${safeText(cookie.sameSite)}`);
        doc.text(`Risk Score: ${safeText(cookie.riskScore)}`);
        doc.text(`Risk Level: ${safeText(cookie.riskLevel)}`);

        if (Array.isArray(cookie.reasons) && cookie.reasons.length > 0) {
          doc.text(`Reasons: ${cookie.reasons.join("; ")}`);
        }

        doc.moveDown(0.7);
      });
    }

    doc.end();
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to generate report"
    });
  }
}

module.exports = {
  generateReport
};
