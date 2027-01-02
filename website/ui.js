const $ = (s) => document.querySelector(s);
let raw = "",
  mode = 0,
  error = false;
function render() {
  $("#link").placeholder = "Paste a link";
  $("#go").textContent = "Check";
  $("#qr").textContent = "Scan QR image";
  $("#source").textContent = ["Current tab", "Pasted link", "QR image"][mode];
  $("section").hidden = !mode;
  $("#title").textContent = "Check before you click.";
  $("#intro").textContent =
    "Check a link or QR image for warning signs without opening it. Your input stays in this browser.";
  $("#example").textContent = "Try an example";
  $("#how").textContent = "What does the score mean?";
  $("#limits").textContent =
    "Points add up for clues like hidden destinations, brand lookalikes and unencrypted HTTP. A score of 60 or more triggers a high-risk warning. The checker does not visit sites, follow redirects or verify sellers. It can miss scams and flag legitimate links.";
  $("#install").textContent = "How to install the free Chrome extension";
  $("#download").textContent = "Download extension (.zip)";
  $("#steps").replaceChildren(
    ...[
      "Download and extract the ZIP on your computer. Keep the folder.",
      "In desktop Chrome, open chrome://extensions and enable Developer mode.",
      "Click Load unpacked and choose the folder containing manifest.json. Pin ScamShield.",
      "This is a manual installation outside the Chrome Web Store. Review the files before loading. Updates are manual.",
    ].map((x) => {
      let l = document.createElement("li");
      l.textContent = x;
      return l;
    }),
  );
  const r = check(raw);
  $("#host").textContent = r?.host || "No web link found";
  const level = !r ? 0 : r.score >= 60 ? 2 : r.score ? 1 : 0;
  $("section").style.setProperty(
    "--tone",
    !r ? "#506374" : ["#087561", "#925100", "#bc2342"][level],
  );
  $("#state").textContent = !r
    ? ""
    : ["No URL rules triggered", "Check carefully", "High risk"][level];
  $("#points").textContent = r ? r.score + " / 100" : "";
  $("meter").style.display = r ? "block" : "none";
  $("meter").value = r?.score || 0;
  $("ul").replaceChildren();
  for (const msg of r?.reasons || []) {
    const li = document.createElement("li");
    li.textContent = msg;
    $("ul").append(li);
  }
  $("#note").textContent = r
    ? (r.inferred ? "Assumed HTTPS. " : "") +
      "URL clues only. This score is not a probability. Even 0 cannot guarantee safety."
    : error
      ? "Try a clear PNG, JPEG or WebP under 8 MB."
      : "Open a web page or paste an HTTP or HTTPS link.";
  $("#domain").hidden = !r;
  $("#comparison").replaceChildren();
  if (r && $("#domain").open && $("#expected").value.trim()) compareHost();
  $("section").scrollTop = 0;
}
let request = 0;
function show(s, m, e = false) {
  request++;
  raw = s;
  mode = m;
  error = e;
  render();
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  show($("#link").value, 1);
};
$("#qr").onclick = () => $("#file").click();
$("#file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  e.target.value = "";
  $("#link").value = "";
  const token = ++request;
  try {
    if (
      f.size > 8388608 ||
      !["image/png", "image/jpeg", "image/webp"].includes(f.type)
    )
      throw Error();
    const img = await createImageBitmap(f),
      scale = Math.min(1, 1600 / Math.max(img.width, img.height));
    const w = Math.round(img.width * scale),
      h = Math.round(img.height * scale);
    const ctx = new OffscreenCanvas(w, h).getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);
    img.close();
    const qr = jsQR(ctx.getImageData(0, 0, w, h).data, w, h);
    if (!qr) throw Error();
    if (token === request) {
      show(qr.data, 2);
      if (check(raw)) $("#link").value = raw;
    }
  } catch {
    if (token === request) show("", 2, true);
  }
};
$("#example").onclick = () => {
  $("#link").value = "http://paypal.verify-prize.example";
  show($("#link").value, 1);
};
$("#link").oninput = () => {
  request++;
  mode = 0;
  raw = "";
  $("section").hidden = true;
};
render();

function compareHost(event) {
  if (event) event.preventDefault();
  const checked = check(raw);
  const out = $("#comparison");
  if (!checked) return;
  clearComparison();
  const match = compareDestination(checked.host, $("#expected").value);
  if (!match) {
    out.textContent = "Enter just the website name, such as example.org.";
    return;
  }
  const heading = document.createElement("b");
  heading.textContent = match.same ? "Exact hostname match" :
    match.sub ? "Different host under the entered name" : "Different hostname";
  if (!match.same && checked.score < 60) {
    $("#state").textContent = "Hostname differs";
    $("section").style.setProperty("--tone", "#925100");
  }
  out.dataset.exact = String(match.same);
  out.append(heading);
  for (const [label, value] of [["Expected", match.expected], ["Link", checked.host]]) {
    const line = document.createElement("span");
    const address = document.createElement("bdi");
    address.dir = "ltr";
    address.textContent = value;
    line.append(label, address);
    out.append(line);
  }
  out.append(match.same ? "Only the hostname matches. The page, port and any redirects are unverified." :
    "Use a trusted bookmark or type the address yourself. This check does not verify site ownership.");
}
$("#compare").onsubmit = compareHost;
function clearComparison() {
  $("#comparison").replaceChildren();
  delete $("#comparison").dataset.exact;
  const r = check(raw);
  if (r && r.score < 60) {
    $("#state").textContent = r.score ? "Check carefully" : "No URL rules triggered";
    $("section").style.setProperty("--tone", r.score ? "#925100" : "#087561");
  }
}
$("#expected").oninput = clearComparison;
