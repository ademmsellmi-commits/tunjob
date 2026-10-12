// Fonctions communes : parler à la base de données Supabase (API REST)

function apiHeaders(extra) {
  const h = { apikey: SUPABASE_KEY, "Content-Type": "application/json" };
  // Les anciennes clés "anon" sont des JWT et vont aussi dans Authorization
  if (SUPABASE_KEY.startsWith("eyJ")) h.Authorization = "Bearer " + SUPABASE_KEY;
  return Object.assign(h, extra || {});
}

function configOk() {
  return !SUPABASE_URL.includes("VOTRE-PROJET") && !SUPABASE_KEY.includes("VOTRE_CLE");
}

async function dbInsert(table, row) {
  const r = await fetch(SUPABASE_URL + "/rest/v1/" + table, {
    method: "POST",
    headers: apiHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify(row),
  });
  if (!r.ok) throw new Error((await r.text()) || r.statusText);
}

async function dbSelect(table, query) {
  const r = await fetch(SUPABASE_URL + "/rest/v1/" + table + "?" + query, {
    headers: apiHeaders(),
  });
  if (!r.ok) throw new Error((await r.text()) || r.statusText);
  return r.json();
}

// Sécurité : on n'insère jamais du texte brut dans le HTML
function esc(s) {
  const d = document.createElement("div");
  d.textContent = s == null ? "" : String(s);
  return d.innerHTML;
}
// Pour les liens tel: on garde seulement chiffres, + et espaces
function telHref(s) {
  return "tel:" + String(s || "").replace(/[^0-9+]/g, "");
}

function showMsg(el, text, ok) {
  el.style.color = ok ? "#2d3250" : "red";
  el.textContent = text;
}

// Branche un formulaire sur une table
function bindForm(formId, msgId, table, buildRow) {
  const form = document.getElementById(formId);
  const msg = document.getElementById(msgId);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!configOk()) return showMsg(msg, "Configurez config.js (URL et clé Supabase).", false);
    const row = buildRow(new FormData(form));
    if (row.error) return showMsg(msg, row.error, false);
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      await dbInsert(table, row.data);
      showMsg(msg, "Enregistrement réussi pour " + row.name + " !", true);
      form.reset();
    } catch (err) {
      showMsg(msg, "Erreur : " + err.message, false);
    }
    btn.disabled = false;
  });
}
