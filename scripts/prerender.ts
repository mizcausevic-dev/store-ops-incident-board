import fs from "node:fs";
import path from "node:path";

import {
  incidentLane,
  payload,
  recoveryPosture,
  slaRisksLane,
  summary,
  verification
} from "../src/services/storeOpsIncidentBoardService";
import {
  renderDocs,
  renderIncidentLane,
  renderOverview,
  renderRecoveryPosture,
  renderSlaRisks,
  renderVerification
} from "../src/services/render";

const outputDir = path.resolve(__dirname, "..", "site");
fs.mkdirSync(outputDir, { recursive: true });
fs.mkdirSync(path.join(outputDir, "api"), { recursive: true });
fs.copyFileSync(path.resolve(__dirname, "..", "CNAME"), path.join(outputDir, "CNAME"));

const descriptions: Record<string, string> = {
  "incident-lane.html": "Sample store incidents by owner, status and next action.",
  "sla-risks.html": "SLA risks in the sample store incidents, with required evidence and impact area.",
  "recovery-posture.html": "Recovery packets with confidence, blocker and review window, on sample data.",
  "verification.html": "What this store operations demonstration does and does not claim.",
  "docs.html": "Routes and JSON payloads of the Store Ops Incident Board sample.",
};

function describe(route: string, html: string) {
  const text = descriptions[route.replace(/\\/g, "/")];
  return text ? html.replace(/((?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*"/g, `$1${text}"`) : html;
}

const pages: Record<string, string> = {
  "index.html": renderOverview(),
  "incident-lane.html": renderIncidentLane(),
  "sla-risks.html": renderSlaRisks(),
  "recovery-posture.html": renderRecoveryPosture(),
  "verification.html": renderVerification(),
  "docs.html": renderDocs()
};

const rewrites: Array<[string, string]> = [
  ['href="/incident-lane"', 'href="incident-lane.html"'],
  ['href="/sla-risks"', 'href="sla-risks.html"'],
  ['href="/recovery-posture"', 'href="recovery-posture.html"'],
  ['href="/verification"', 'href="verification.html"'],
  ['href="/docs"', 'href="docs.html"']
];

for (const [filename, html] of Object.entries(pages)) {
  let content = html;
  for (const [from, to] of rewrites) {
    content = content.replaceAll(from, to);
  }
  fs.writeFileSync(path.join(outputDir, filename), describe(filename, content), "utf8");
}

const apiPayloads: Record<string, unknown> = {
  "api/dashboard/summary.json": summary(),
  "api/incident-lane.json": incidentLane(),
  "api/sla-risks.json": slaRisksLane(),
  "api/recovery-posture.json": recoveryPosture(),
  "api/verification.json": verification(),
  "api/sample.json": payload()
};

for (const [filename, data] of Object.entries(apiPayloads)) {
  fs.mkdirSync(path.dirname(path.join(outputDir, filename)), { recursive: true });
  fs.writeFileSync(path.join(outputDir, filename), JSON.stringify(data, null, 2), "utf8");
}

fs.writeFileSync(path.join(outputDir, "404.html"), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Store Ops Incident Board</title><style>:root{color-scheme:light dark}body{font-family:system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 24px;line-height:1.5}a{color:inherit}</style></head><body><main><h1>Page not found</h1><p><a href="/">Back to the Store Ops Incident Board overview</a></p></main></body></html>
`, "utf8");
