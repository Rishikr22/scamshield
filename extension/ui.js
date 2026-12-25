const $ = (s) => document.querySelector(s);
let raw = "",
  mode = 0,
  error = false;
function render() {
  $("#link").placeholder = "Paste a link";
  $("#go").textContent = "Check";
  $("#tab").textContent = "Current tab";
  $("#qr").textContent = "Scan QR image";
  $("#alerts").textContent = "Toolbar warnings";
  $("#privacy").textContent =
    "Checks run locally. Toolbar warnings need tab URL access. Pin ScamShield to see them.";
  $("#source").textContent = ["Current tab", "Pasted link", "QR image"][mode];
  const r = check(raw);
  $("#host").textContent = r?.host || "No web link found";
  const level = !r ? 0 : r.score >= 60 ? 2 : r.score ? 1 : 0;
  $("section").style.setProperty(
    "--tone",
    !r ? "#506374" : ["#087561", "#925100", "#bc2342"][level],
  );
  $("#state").textContent = !r
    ? ""
    : ["No signs detected", "Check carefully", "High risk"][level];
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
async function current() {
  const token = ++request;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (token === request) {
    $("#link").value = "";
    show(tab?.url || "", 0);
  }
}
$("#tab").onclick = current;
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
const perm = { permissions: ["tabs"] };
async function sync() {
  $("#auto").checked = await chrome.permissions.contains(perm);
}
$("#auto").onchange = async (e) => {
  try {
    if (e.target.checked) await chrome.permissions.request(perm);
    else await chrome.permissions.remove(perm);
  } finally {
    sync();
  }
};
render();
current();
sync();
