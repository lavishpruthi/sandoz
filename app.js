var COMPANY = "Sandoz", SHEETS_URL = "https://script.google.com/macros/s/AKfycbxeQ8csjbaVW8ycvg77gP5TOoSJa9J9DWhaSmM3z-SSauNxpV9WXonM2noS5jeJDqQ8Qw/exec", SAVE_JSON_COPY = false;
document.querySelector(".cn").textContent = COMPANY; document.title = "Careers · " + COMPANY;
var HUBS = [["Connaught Place", 28.63, 77.22], ["Dwarka", 28.59, 77.05], ["Rohini", 28.74, 77.12], ["Saket", 28.52, 77.21], ["Laxmi Nagar", 28.63, 77.28]];
function inDelhi(a, o) { return a >= 28.40 && a <= 28.88 && o >= 76.84 && o <= 77.35 }
var STATES = ["Andhra Pradesh", "Bihar", "Delhi", "Gujarat", "Haryana", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh", "West Bengal", "Other"];
var YN = ["Yes", "No"];
var STEPS = [
    {
        t: "Personal details", s: "Enter your name exactly as on your Aadhaar and degree certificate.", f: [
            { id: "fn", l: "First name", ty: "text", r: 1, pat: /^[A-Za-z .'-]{2,}$/, m: "Letters only, minimum 2." },
            { id: "ln", l: "Last name", ty: "text", r: 1, pat: /^[A-Za-z .'-]{1,}$/, m: "Letters only." },
            { id: "fa", l: "Father’s / guardian’s name", ty: "text", r: 1, pat: /^[A-Za-z .'-]{2,}$/, m: "Letters only." },
            { id: "dob", l: "Date of birth", ty: "date", r: 1, v: function (v) { var a = (Date.now() - new Date(v)) / 31557600000; return a < 20 || a > 30 ? "Age must be between 20 and 30 years for fresher intake." : "" } },
            { id: "gn", l: "Gender", ty: "select", o: ["Female", "Male", "Other", "Prefer not to say"], r: 1 },
            { id: "cat", l: "Category", ty: "select", o: ["General", "OBC", "SC", "ST", "EWS"], r: 1 },
            { id: "mob", l: "Mobile number", ty: "tel", r: 1, pat: /^[6-9]\d{9}$/, m: "10 digits, starting with 6–9.", h: "No +91 or spaces." },
            { id: "em", l: "Email", ty: "email", r: 1, pat: /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/, m: "Enter a valid email address." },
            { id: "ph", l: "Passport-size photo", ty: "file", r: 1, acc: "image/*", h: "JPG or PNG, under 200 KB.", c: 1 }]
    },
    {
        t: "Address", s: "Current residential address for hub allocation.", f: [
            { id: "a1", l: "Address line", ty: "text", r: 1, c: 1, pat: /.{8,}/, m: "Enter at least 8 characters." },
            { id: "city", l: "City / town", ty: "text", r: 1, pat: /^[A-Za-z .-]{2,}$/, m: "Letters only." },
            { id: "dist", l: "District", ty: "text", r: 1 },
            { id: "pin", l: "PIN code", ty: "text", r: 1, pat: /^[0-9]{6}$/, m: "Enter a 6-digit PIN code." }]
    },
    {
        t: "Education", s: "Pharmacy qualification and school marks.", f: [
            { id: "deg", l: "Highest pharmacy qualification", ty: "select", o: ["D.Pharm", "B.Pharm", "Pharm.D", "M.Pharm"], r: 1 },
            { id: "spec", l: "M.Pharm specialisation", ty: "select", o: ["Pharmaceutics", "Pharmacology", "Pharmaceutical Chemistry", "Pharmacognosy", "Pharmacy Practice", "Quality Assurance"], r: 1, sh: function (d) { return d.deg == "M.Pharm" } },
            { id: "uni", l: "University / board", ty: "text", r: 1, pat: /.{3,}/, m: "Enter the full name." },
            { id: "col", l: "College", ty: "text", r: 1, pat: /.{3,}/, m: "Enter the full name." },
            { id: "yr", l: "Year of passing", ty: "select", o: ["2024", "2025", "2026", "Appearing in 2026"], r: 1 },
            { id: "cg", l: "Aggregate (CGPA out of 10)", ty: "number", r: 1, v: function (v) { return v < 5 || v > 10 ? "Enter a CGPA between 5.0 and 10.0." : "" }, h: "Minimum eligibility is 5.0." },
            { id: "bk", l: "Active backlogs", ty: "number", r: 1, v: function (v) { return v < 0 || v > 2 ? "Maximum 2 active backlogs allowed." : "" } },
            { id: "p12", l: "Class 12 percentage (PCB/PCM)", ty: "number", r: 1, v: function (v) { return v < 50 || v > 100 ? "Minimum 50% required." : "" } }]
    },
    {
        t: "Pharmacy Council registration", s: "Practising as a pharmacist requires state council registration.", f: [
            { id: "rs", l: "Registration status", ty: "radio", o: ["Registered", "Applied, awaiting number", "Not yet applied"], r: 1, c: 1 },
            { id: "cn", l: "State Pharmacy Council", ty: "select", o: STATES, r: 1, sh: function (d) { return d.rs == "Registered" }, },
            { id: "rn", l: "Registration number", ty: "text", r: 1, pat: /^[A-Z]{1,3}[-\/ ]?\d{4,8}$/i, m: "Format like DPC-123456 or 12345.", sh: function (d) { return d.rs == "Registered" } },
            { id: "rd", l: "Date of registration", ty: "date", r: 1, sh: function (d) { return d.rs == "Registered" }, v: function (v) { return new Date(v) > new Date() ? "Date cannot be in the future." : "" } },
            { id: "rc", l: "Application receipt number", ty: "text", r: 1, pat: /.{5,}/, m: "Enter the receipt number.", sh: function (d) { return d.rs == "Applied, awaiting number" } },
            { id: "rf", l: "Reason for delay and expected date", ty: "textarea", r: 1, pat: /.{20,}/, m: "At least 20 characters.", c: 1, sh: function (d) { return d.rs == "Not yet applied" } }]
    },
    {
        t: "Internship and training", s: "Mandatory 500-hour practical training under the PCI curriculum.", f: [
            { id: "it", l: "Completed hospital / community pharmacy training?", ty: "radio", o: YN, r: 1, c: 1 },
            { id: "org", l: "Hospital / pharmacy / company", ty: "text", r: 1, pat: /.{3,}/, m: "Enter the organisation name.", sh: function (d) { return d.it == "Yes" } },
            { id: "wk", l: "Duration (weeks)", ty: "number", r: 1, v: function (v) { return v < 4 || v > 52 ? "Enter 4–52 weeks." : "" }, sh: function (d) { return d.it == "Yes" } },
            { id: "ar", l: "Areas covered (pick at least one)", ty: "check", o: ["Dispensing", "Inventory & expiry control", "Ward rounds", "Quality control lab", "Regulatory documentation", "Pharmacovigilance"], r: 1, c: 1, sh: function (d) { return d.it == "Yes" } },
            { id: "pr", l: "Final-year project / dissertation summary", ty: "textarea", r: 1, pat: /[\s\S]{40,}/, m: "Write at least 40 characters.", c: 1 }]
    },
    {
        t: "Skills and aptitude", s: "Six short questions. Answers are scored on submission.", f: [
            { id: "sk", l: "Skills (pick at least two)", ty: "check", o: ["Prescription reading", "Drug interaction checking", "Billing / GST software", "Cold chain handling", "Narcotics register upkeep", "Patient counselling"], r: 1, c: 1 },
            { id: "lg", l: "Languages you can counsel patients in", ty: "check", o: ["English", "Hindi", "Marathi", "Tamil", "Telugu", "Bengali", "Kannada", "Gujarati"], r: 1, c: 1 },
            { id: "q1", l: "Q1. Vaccines in a pharmacy refrigerator must be kept at:", ty: "radio", o: ["−20 to −10 °C", "2 to 8 °C", "8 to 15 °C", "15 to 25 °C"], r: 1, c: 1, ans: "2 to 8 °C" },
            { id: "q2", l: "Q2. A patient on warfarin asks for OTC aspirin for a headache. Best action?", ty: "radio", o: ["Sell it, aspirin is an OTC product", "Avoid aspirin (bleeding risk) and advise them to consult the prescriber", "Sell it and ask them to halve the warfarin dose", "Sell a higher-strength aspirin instead"], r: 1, c: 1, ans: "Avoid aspirin (bleeding risk) and advise them to consult the prescriber" },
            { id: "q3", l: "Q3. Two batches of the same drug are in stock. Which is dispensed first?", ty: "radio", o: ["Latest manufactured (LIFO)", "Earliest expiry (FEFO)", "Highest MRP", "Whichever is easier to reach"], r: 1, c: 1, ans: "Earliest expiry (FEFO)" },
            { id: "q4", l: "Q4. Child weighs 15 kg. Paracetamol 15 mg/kg per dose; syrup is 120 mg/5 mL. Volume per dose?", ty: "radio", o: ["5 mL", "7.5 mL", "9.4 mL", "12 mL"], r: 1, c: 1, ans: "9.4 mL" },
            { id: "q5", l: "Q5. Records of Schedule H1 drugs sold must be preserved for at least:", ty: "radio", o: ["1 year", "2 years", "3 years", "5 years"], r: 1, c: 1, ans: "3 years" },
            { id: "q6", l: "Q6. Rx: “Tab Amoxicillin 500 mg TDS × 5 days”. Tablets to dispense?", ty: "radio", o: ["5", "10", "15", "30"], r: 1, c: 1, ans: "15" }]
    },
    {
        t: "Job preferences", s: "Tell us where and how you want to work.", f: [
            { id: "role", l: "Preferred role", ty: "select", o: ["Retail pharmacist trainee", "Hospital pharmacy trainee", "Quality control analyst", "Regulatory affairs associate", "Medical information associate"], r: 1, c: 1 },
            { id: "sh", l: "Shift preference", ty: "select", o: ["Day", "Evening", "Rotational"], r: 1 },
            { id: "rl", l: "Willing to relocate within India?", ty: "radio", o: YN, r: 1 },
            { id: "sal", l: "Expected monthly salary (₹)", ty: "number", r: 1, v: function (v) { return v < 12000 || v > 60000 ? "Enter a figure between ₹12,000 and ₹60,000." : "" } },
            { id: "doj", l: "Earliest joining date", ty: "date", r: 1, v: function (v) { return new Date(v) < new Date(new Date().toDateString()) ? "Joining date cannot be in the past." : "" } }]
    },
    {
        t: "Declarations", s: "Final details. Your typed name works as your signature.", f: [
            { id: "rfn", l: "Reference: faculty / supervisor name", ty: "text", r: 1, pat: /^[A-Za-z .'-]{3,}$/, m: "Letters only." },
            { id: "rfp", l: "Reference phone", ty: "tel", r: 1, pat: /^[6-9]\d{9}$/, m: "10-digit mobile number." },
            { id: "sop", l: "Why do you want to be a pharmacist? (80–600 characters)", ty: "textarea", r: 1, c: 1, cnt: 1, v: function (v) { return v.length < 80 || v.length > 600 ? "Length must be 80–600 characters (now " + v.length + ")." : "" } },
            { id: "d1", l: "I confirm all details are true. False information voids my application.", ty: "single", r: 1, c: 1 },
            { id: "d2", l: "I consent to verification of my degree and council registration.", ty: "single", r: 1, c: 1 },
            { id: "d3", l: "I consent to my location and application data being stored for recruitment, as described in the privacy notice (DPDP Act, 2023).", ty: "single", r: 1, c: 1 },
            { id: "sig", l: "Type your full name as signature", ty: "text", r: 1, c: 1, v: function (v, d) { return v.trim().toLowerCase() != (d.fn + " " + d.ln).trim().toLowerCase() ? "Must match “" + d.fn + " " + d.ln + "”." : "" } }]
    }
];
var app = document.getElementById("app"), D = {}, E = {}, step = -1, loc = null, gateErr = "", hub = null, done = null;
function h(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] }) }
function dist(a, b, c, d) { var R = 6371, r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r, q = Math.sin(x / 2) * Math.sin(x / 2) + Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) * Math.sin(y / 2); return 2 * R * Math.asin(Math.sqrt(q)) }
function nearest(la, lo) { var b = null; HUBS.forEach(function (x) { var k = dist(la, lo, x[1], x[2]); if (!b || k < b.km) b = { n: x[0], km: Math.round(k) } }); return b }
function gate() {
    app.innerHTML = '<section class="card"><h2>Allow location to start</h2><p class="sub">Location access is required to continue.</p>' +
        '<div class="note">Location access is mandatory to fill this form. We use it for candidate screening and background verification. It is seen only by our hiring team.</div>' +
        (gateErr ? '<div class="err-box" role="alert">' + gateErr + '</div>' : '') +
        '<button class="pri" id="allow">Allow location and continue</button></section>'
}
var SESSION = "S-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function mapLink(la, lo) { return "https://www.google.com/maps?q=" + la + "," + lo }
function sendLoc(p) {
    if (!/^https:/.test(SHEETS_URL)) return;
    var c = p.coords, o = { type: "location", sessionId: SESSION, capturedAt: new Date(p.timestamp || Date.now()).toISOString(), latitude: c.latitude, longitude: c.longitude, accuracyMeters: Math.round(c.accuracy), altitude: c.altitude, altitudeAccuracy: c.altitudeAccuracy, heading: c.heading, speed: c.speed, mapsLink: mapLink(c.latitude, c.longitude), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, userAgent: navigator.userAgent };
    try { fetch(SHEETS_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(o), keepalive: true }) } catch (x) { }
}
function ask() {
    gateErr = "";
    if (!window.isSecureContext) { gateErr = "This page is not secure (HTTPS), so the phone blocks location. Open the https:// link of this form."; return gate() }
    if (/FBAN|FBAV|Instagram|WhatsApp|Snapchat|; wv[)]/i.test(navigator.userAgent)) { gateErr = "You opened this inside an app. Tap the ⋮ or share menu and choose Open in Chrome or Safari, then allow location."; return gate() }
    if (!navigator.geolocation) { gateErr = "This browser does not support location access, so the form cannot be opened. Use a current version of Chrome, Safari, Edge or Firefox."; return gate() }
    var b = document.getElementById("allow"); b.disabled = true; b.textContent = "Waiting for your permission…";
    navigator.geolocation.getCurrentPosition(function (p) {
        var q = { la: p.coords.latitude, lo: p.coords.longitude, ac: Math.round(p.coords.accuracy) };
        if (q.ac > 3000) { gateErr = "Location is too imprecise (±" + q.ac + " m). Turn on GPS or Wi-Fi location and try again."; return gate() }
        loc = q; hub = nearest(loc.la, loc.lo); sendLoc(p);
        D.gps = loc.la.toFixed(4) + ", " + loc.lo.toFixed(4) + " (±" + loc.ac + " m)"; step = 0; watch(); render()
    },
        function (e) { gateErr = e.code == 1 ? "Permission denied. This form cannot be filled without location access. Open your browser’s site settings, set Location to Allow, then try again." : e.code == 2 ? "Your device could not determine a position. Turn on GPS or Wi-Fi location and try again." : "Location request timed out. Try again."; gate() },
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 })
}
function watch() { try { navigator.permissions.query({ name: "geolocation" }).then(function (p) { p.onchange = function () { if (p.state != "granted" && !done) { loc = null; step = -1; gateErr = "Location access was turned off. The form is locked again. Your answers are kept for this session."; gate() } } }) } catch (x) { } }
function vis(f) { return !f.sh || f.sh(D) }
function check(f) {
    var v = D[f.id], em = (v == null || v === "" || v === false || (Array.isArray(v) && !v.length));
    if (!vis(f)) return "";
    if (f.r && em) return f.ty == "file" ? "Choose a file." : f.ty == "single" ? "You must tick this box." : "This field is required.";
    if (em) return "";
    if (f.ty == "check" && f.id == "sk" && v.length < 2) return "Pick at least two.";
    if (f.pat && !f.pat.test(String(v))) return f.m || "Invalid value.";
    if (f.v) return f.v(v, D); return ""
}
function field(f) {
    if (!vis(f)) return ""; var v = D[f.id], e = E[f.id], x = "", id = "f_" + f.id;
    var lab = '<label class="l" for="' + id + '">' + h(f.l) + (f.r ? ' <span class="req">*</span>' : "") + "</label>";
    if (f.ty == "select") x = lab + '<select id="' + id + '" data-id="' + f.id + '"><option value="">Select…</option>' + f.o.map(function (o) { return '<option' + (v == o ? " selected" : "") + ">" + h(o) + "</option>" }).join("") + "</select>";
    else if (f.ty == "textarea") x = lab + '<textarea id="' + id + '" data-id="' + f.id + '">' + h(v) + "</textarea>" + (f.cnt ? '<div class="hint" id="cnt">' + (v || "").length + " / 600</div>" : "");
    else if (f.ty == "radio" || f.ty == "check") { var ty = f.ty == "radio" ? "radio" : "checkbox"; x = '<fieldset style="border:0;padding:0;margin:0"><legend class="lg">' + h(f.l) + (f.r ? ' <span class="req">*</span>' : "") + '</legend><div class="opts' + (f.o.join("").length > 60 ? " col" : "") + '">' + f.o.map(function (o) { var on = f.ty == "radio" ? v == o : (v || []).indexOf(o) > -1; return '<label><input type="' + ty + '" name="' + f.id + '" data-id="' + f.id + '" value="' + h(o) + '"' + (on ? " checked" : "") + ">" + h(o) + "</label>" }).join("") + "</div></fieldset>" }
    else if (f.ty == "single") x = '<div class="opts"><label><input type="checkbox" data-id="' + f.id + '" data-single="1"' + (v ? " checked" : "") + ">" + h(f.l) + ' <span class="req">*</span></label></div>';
    else if (f.ty == "file") x = lab + '<input type="file" id="' + id + '" data-id="' + f.id + '" accept="' + (f.acc || "") + '">' + (v ? '<div class="hint">Selected: ' + h(v) + "</div>" : "");
    else x = lab + '<input type="' + f.ty + '" id="' + id + '" data-id="' + f.id + '" value="' + h(v) + '"' + (f.ro ? " readonly" : "") + (f.ty == "number" ? ' step="any"' : "") + ">";
    return '<div class="' + (f.c ? "full" : "") + (e ? " bad" : "") + '">' + x + (f.h ? '<div class="hint">' + h(f.h) + "</div>" : "") + (e ? '<div class="fe" role="alert">' + h(e) + "</div>" : "") + "</div>"
}
function render() {
    if (done) return fin();
    if (step < 0) return gate();
    
    var n = STEPS.length + 1;
    var bar = ""; for (var i = 0; i < n; i++)bar += '<i class="' + (i <= step ? "on" : "") + '"></i>';
    var head = '<div class="bar" aria-hidden="true">' + bar + '</div><div class="stepl"><span>Step ' + (step + 1) + " of " + n + '</span><span class="loc">Location captured</span></div>';
    if (step == STEPS.length) return review(head);
    var S = STEPS[step];
    app.innerHTML = '<section class="card">' + head + "<h2>" + h(S.t) + '</h2><p class="sub">' + h(S.s) + '</p><div class="grid">' + S.f.map(field).join("") + '</div><div class="nav"><button class="sec" id="bk"' + (step ? "" : " disabled") + '>Back</button><button class="pri" id="nx">Save and continue</button></div></section>';
    bind(S); window.scrollTo(0, 0)
}
function bind(S) {
    app.querySelectorAll("[data-id]").forEach(function (el) {
        var id = el.dataset.id, f = S.f.filter(function (q) { return q.id == id })[0];
        el.addEventListener(el.tagName == "TEXTAREA" || el.type == "text" || el.type == "number" || el.type == "tel" || el.type == "email" ? "input" : "change", function () {
            if (el.type == "file") D[id] = el.files[0] ? el.files[0].name : "";
            else if (el.dataset.single) D[id] = el.checked;
            else if (el.type == "checkbox") { D[id] = Array.prototype.map.call(app.querySelectorAll('[name="' + id + '"]:checked'), function (c) { return c.value }) }
            else D[id] = el.value;
            if (el.type == "file") render2(S);
            if (id == "sop") { var c = document.getElementById("cnt"); if (c) c.textContent = D[id].length + " / 600" }
            if (el.tagName == "SELECT" || el.type == "radio" || el.type == "checkbox") { if (S.f.some(function (q) { return q.sh })) render2(S) }
        })
    });
    document.getElementById("bk").onclick = function () { step--; render() };
    document.getElementById("nx").onclick = function () { var ok = true; E = {}; S.f.forEach(function (f) { var m = check(f); if (m) { E[f.id] = m; ok = false } }); if (ok) { step++; render() } else { render2(S); var b = app.querySelector(".bad"); if (b) b.scrollIntoView({ block: "center" }) } }
}
function render2(S) {
    var y = window.scrollY, a = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.id : null;
    var g = app.querySelector(".grid"); g.innerHTML = S.f.map(field).join(""); bind2(S, a); window.scrollTo(0, y)
}
function bind2(S, a) {
    var tmp = document.createElement("div"); app.querySelectorAll("[data-id]").forEach(function () { });
    var nx = document.getElementById("nx"), bk = document.getElementById("bk"), c = app.querySelector(".nav"); var cl = c.cloneNode(true); c.parentNode.replaceChild(cl, c);
    bind(S); if (a) { var e = app.querySelector('[data-id="' + a + '"]'); if (e && e.type != "file") e.focus() }
}
function review(head) {
    var rows = ""; STEPS.forEach(function (S) { S.f.forEach(function (f) { if (!vis(f) || f.ty == "single" || f.id.charAt(0) == "q" && f.id.length == 2 || f.id == "sig") return; var v = D[f.id]; if (v == null || v === "") return; rows += "<tr><td>" + h(f.l.replace(/\s*\(.*\)$/, "")) + "</td><td>" + h(Array.isArray(v) ? v.join(", ") : v) + "</td></tr>" }) });
    app.innerHTML = '<section class="card">' + head + '<h2>Review and submit</h2><p class="sub">Check everything. Submitting locks your application.</p><table class="sum">' + rows + '</table><div class="note">Your signature is held back from this summary for privacy.</div><div class="nav"><button class="sec" id="bk">Back</button><button class="pri" id="sub">Submit application</button></div></section>';
    document.getElementById("bk").onclick = function () { step--; render() };
    document.getElementById("sub").onclick = function () {
        
        var sc = 0;["q1", "q2", "q3", "q4", "q5", "q6"].forEach(function (q) { STEPS[5].f.forEach(function (f) { if (f.id == q && D[q] == f.ans) sc++ }) });
        submitAll(sc)
    }
}
function dl(n, o) { try { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 2)], { type: "application/json" })); a.download = n; document.body.appendChild(a); a.click(); a.remove() } catch (x) { } }
function submitAll(sc) {
    if (!loc) { gateErr = "Location access is required to submit."; step = -1; return render() }
    var b = document.getElementById("sub");
    var id = "PHT-DEL-" + String(Math.floor(Math.random() * 900000) + 100000);
    var data = { applicationId: id, submittedAt: new Date().toISOString(), sessionId: SESSION, location: loc ? { latitude: loc.la, longitude: loc.lo, accuracyMeters: loc.ac, mapsLink: mapLink(loc.la, loc.lo) } : null, aptitudeScore: sc, device: { timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, language: navigator.language, userAgent: navigator.userAgent }, answers: D };
    var st = "saved locally only (Sheets URL not set)";
    function fin2(s) { done = { id: id, sc: sc, st: s }; if (SAVE_JSON_COPY) dl(id + ".json", data); render() }
    if (/^https:/.test(SHEETS_URL)) {
        b.disabled = true; b.textContent = "Submitting…";
        fetch(SHEETS_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) }).then(function () { fin2("sent to the hiring team") }).catch(function () { b.disabled = false; b.textContent = "Submit application"; alert("Network error. Please check your connection and press Submit again.") })
    }
    else fin2(st)
}
function fin() { app.innerHTML = '<section class="card"><h2>Application received</h2><p class="sub">Keep this reference for all communication.</p><div class="big">' + done.id + '</div><table class="sum"><tr><td>Applicant</td><td>' + h(D.fn + " " + D.ln) + '</td></tr><tr><td>Aptitude score</td><td>' + done.sc + ' / 6</td></tr><tr><td>Status</td><td>' + h(done.st) + '</td></tr></table><p>Shortlisted candidates are called for document verification within 14 days. We never charge a fee at any stage.</p></section>' }
render();
app.addEventListener("click", function (e) { if (e.target && e.target.id == "allow") ask() });
