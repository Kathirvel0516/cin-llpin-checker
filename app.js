// CIN & LLPIN Checker — client-side format validation only.
const $ = (id) => document.getElementById(id);
const input = $("identifiers");
let latestResults = [];

const STATES = {
  AN:"Andaman and Nicobar Islands", AP:"Andhra Pradesh", AR:"Arunachal Pradesh",
  AS:"Assam", BR:"Bihar", CH:"Chandigarh", CG:"Chhattisgarh", DN:"Dadra and Nagar Haveli",
  DD:"Daman and Diu", DL:"Delhi", GA:"Goa", GJ:"Gujarat", HR:"Haryana",
  HP:"Himachal Pradesh", JK:"Jammu and Kashmir", JH:"Jharkhand", KA:"Karnataka",
  KL:"Kerala", LA:"Ladakh", LD:"Lakshadweep", MP:"Madhya Pradesh", MH:"Maharashtra",
  MN:"Manipur", ML:"Meghalaya", MZ:"Mizoram", NL:"Nagaland", OD:"Odisha",
  PY:"Puducherry", PB:"Punjab", RJ:"Rajasthan", SK:"Sikkim", TN:"Tamil Nadu",
  TS:"Telangana", TR:"Tripura", UP:"Uttar Pradesh", UK:"Uttarakhand", WB:"West Bengal"
};

const COMPANY_TYPES = {
  PLC:"Public Limited Company",
  PTC:"Private Limited Company",
  OPC:"One Person Company",
  GOI:"Union Government Company",
  SGC:"State Government Company",
  FLC:"Foreign Public Company",
  FTC:"Foreign Private Company",
  NPL:"Section 8 / Non-profit Company",
  ULL:"Unlimited Liability Public Company",
  ULT:"Unlimited Liability Private Company",
  GAP:"Guarantee and Association — Public",
  GAT:"Guarantee and Association — Private"
};

function resultBase(raw) {
  return { input: raw, valid: false, entity: "Unknown", listing: "—", state: "—", year: "—", companyType: "—", detail: "" };
}

function validateOne(raw) {
  const value = raw.trim().toUpperCase();

  const result = {
    input: raw.trim(),
    valid: false,
    entity: "Unknown",
    listing: "—",
    state: "—",
    year: "—",
    companyType: "—",
    detail: ""
  };

  if (!value) {
    result.detail = "Empty identifier.";
    return result;
  }

  // 1. Check LLPIN
  if (/^[A-Z]{3}-?[0-9]{4}$/.test(value)) {
    result.valid = true;
    result.entity = "LLP";
    result.detail =
      "LLPIN format matches: 3 letters followed by 4 digits. State and incorporation year are not encoded.";
    return result;
  }

  // 2. Check malformed LLPIN candidates
  if (/^[A-Z]{3}-/.test(value)) {
    result.entity = "LLP";
    result.detail =
      "Invalid LLPIN: expected 3 letters, an optional hyphen, and exactly 4 digits. Example: AAA-1234.";
    return result;
  }

  // 3. Check CIN length
  if (value.length !== 21) {
    result.detail =
      `Incorrect length: received ${value.length} characters. A CIN must contain exactly 21 characters.`;
    return result;
  }

  // 4. Identify a CIN candidate using its remaining 20 positions
  const cinBody = value.slice(1);

  if (!/^[0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/.test(cinBody)) {
    result.detail =
      "Invalid identifier: it does not match the CIN structure. Check the industry, state, year, company type and registration number positions.";
    return result;
  }

  result.entity = "Company";

  const listing = value[0];
  const industry = value.slice(1, 6);
  const stateCode = value.slice(6, 8);
  const yearText = value.slice(8, 12);
  const typeCode = value.slice(12, 15);
  const registration = value.slice(15, 21);

  const issues = [];

  // 5. Validate listing status
  if (!["L", "U"].includes(listing)) {
    issues.push("Character 1 must be L (listed) or U (unlisted).");
  } else {
    result.listing = listing === "L" ? "Listed" : "Unlisted";
  }

  // 6. Decode state
  if (STATES[stateCode]) {
    result.state = STATES[stateCode];
  } else {
    result.state = `Unknown (${stateCode})`;
    issues.push(`Unknown state/UT code: ${stateCode}.`);
  }

  // 7. Validate incorporation year
  const year = Number(yearText);
  const currentYear = new Date().getFullYear();

  if (year < 1850 || year > currentYear) {
    issues.push(`Invalid incorporation year: ${yearText}.`);
  } else {
    result.year = yearText;
  }

  // 8. Decode company type
  if (COMPANY_TYPES[typeCode]) {
    result.companyType = COMPANY_TYPES[typeCode];
  } else {
    result.companyType = `Unknown (${typeCode})`;
    issues.push(`Unrecognised company type code: ${typeCode}.`);
  }

  // 9. Return validation result
  result.valid = issues.length === 0;

  if (result.valid) {
    result.detail =
      `Structure looks correct. Industry code: ${industry}; ROC registration number: ${registration}.`;
  } else {
    result.detail = issues.join(" ");
  }

  return result;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}

function renderResults(results) {
  latestResults = results;
  $("totalCount").textContent = results.length;
  $("validCount").textContent = results.filter(r => r.valid).length;
  $("invalidCount").textContent = results.filter(r => !r.valid).length;
  $("resultsDescription").textContent = `Showing ${results.length.toLocaleString()} ${results.length === 1 ? "identifier" : "identifiers"}.`;
  $("resultsBody").innerHTML = results.map(r => `
    <tr>
      <td>${escapeHTML(r.input)}</td>
      <td><span class="status ${r.valid ? "valid" : "invalid"}">${r.valid ? "Format valid" : "Invalid"}</span></td>
      <td>${escapeHTML(r.entity)}</td>
      <td>${escapeHTML(r.listing)}</td>
      <td>${escapeHTML(r.state)}</td>
      <td>${escapeHTML(r.year)}</td>
      <td>${escapeHTML(r.companyType)}</td>
      <td class="${r.valid ? "" : "issue"}">${escapeHTML(r.detail)}</td>
    </tr>`).join("");
  $("resultsSection").hidden = false;
  $("resultsSection").scrollIntoView({ behavior: "smooth", block: "start" });
}

function checkIdentifiers() {
  const lines = input.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  $("formMessage").textContent = "";
  if (!lines.length) {
    $("formMessage").textContent = "Please enter at least one CIN or LLPIN to check.";
    input.focus();
    $("resultsSection").hidden = true;
    return;
  }
  if (lines.length > 5000) {
    $("formMessage").textContent = "Please check 5,000 identifiers or fewer at a time.";
    return;
  }
  renderResults(lines.map(validateOne));
}

function exportCSV() {
  if (!latestResults.length) return;
  const columns = ["Input","Valid format","Entity","Listing status","State","Year","Company type","Details"];
  const rows = latestResults.map(r => [r.input, r.valid ? "Yes" : "No", r.entity, r.listing, r.state, r.year, r.companyType, r.detail]);
  const csv = [columns, ...rows].map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "cin-llpin-validation-results.csv"; a.click();
  URL.revokeObjectURL(url);
}

input.addEventListener("input", () => {
  const count = input.value.split(/\r?\n/).filter(line => line.trim()).length;
  $("lineCount").textContent = `${count.toLocaleString()} ${count === 1 ? "entry" : "entries"}`;
});
$("checkButton").addEventListener("click", checkIdentifiers);
$("clearButton").addEventListener("click", () => {
  input.value = ""; latestResults = [];
  $("lineCount").textContent = "0 entries";
  $("formMessage").textContent = "";
  $("resultsSection").hidden = true;
  input.focus();
});
$("loadSample").addEventListener("click", () => {
  input.value = ["L17110MH1973PLC019786", "AAA-1234", "U74900DL2015PTC282029", "X12345MH2020PTC123456", "U123MH2020PTC123456"].join("\n");
  input.dispatchEvent(new Event("input"));
  checkIdentifiers();
});
$("exportButton").addEventListener("click", exportCSV);
$("yearNow").textContent = new Date().getFullYear();
