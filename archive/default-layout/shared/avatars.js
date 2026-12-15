/* Member photos: one registry for every page, so the same person always has the same face.
   JibbleAvatars.photo(name) → image URL. Every member in the data has their own photo (Figma concept + generated portraits);
   a name not listed (new data) falls back to a stable photo from the pool, picked by a hash of their name (never Jane Long's,
   she is the signed-in user). Load before any script that renders avatars. Organisation avatars keep initials. */
(() => {
  const base = new URL("assets/avatars/", document.currentScript.src).href;
  const OWN = ["Jane Long", "Angela Bower", "Angus MacGyver", "Chikayo Kodama", "Dalma Zayas Orta", "Devon Miles",
    "Hanna Ingveldardóttir", "Hazel C. Kennedy", "Jonathan Higgins", "Latanya D. Walls", "Mario B. Hardin",
    "Michael Knight", "Oliver Kuprešak", "Peter Thornton", "Rick Wright", "Scott R. Maag", "Thaís Rodrigues Pereira", "Xiong Yao",
    // Generated portraits (Figma AI, 2026-12-11) for the rest of the illustrative members.
    "Amara Kowalski", "Amara Okafor", "Bruno Nakamura", "Camila Mensah", "Dmytro Novak", "Dmytro Tanaka",
    "Elif Demir", "Elif Lindqvist", "Farah Rahman", "Gustavo Brennan", "Gustavo Costa", "Hiro Brennan",
    "Hiro Haddad", "Ines Moreau", "Jonas Duarte", "Kofi Fischer", "Kofi Ivanova", "Kwame Nkansah", "Lena Silva",
    "Luis Ferreira", "Marcus Thompson", "Mateo Kowalski", "Nadia Nakamura", "Nadia Okafor", "Noah Bergström",
    "Omar Mensah", "Omar Nakamura", "Priya Nair", "Priya Novak", "Quentin Tanaka", "Rosa Bianchi", "Rosa Lindqvist",
    "Rosa Rahman", "Sofia Järvinen", "Sven Costa", "Tamar Brennan", "Tomasz Wójcik", "Umar Haddad", "Vera Duarte",
    "Vera Moreau", "Wen Fischer", "Yara Ivanova", "Yuki Sato", "Zoltan Kowalski", "Zoltan Silva"];
  const slug = n => n.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\./g, "").trim().toLowerCase().replace(/\s+/g, "-");
  const POOL = OWN.filter(n => n !== "Jane Long");
  const photo = name => {
    if (OWN.includes(name)) return `${base}${slug(name)}.png`;
    let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return `${base}${slug(POOL[h % POOL.length])}.png`;
  };
  const img = (name, size) => `<img src="${photo(name)}" alt="" width="${size}" height="${size}" loading="lazy">`;
  /* Clock-in selfies: several distinct shots per member (Figma AI, 2026-12-11), so face-verified time entries
     don't repeat the profile photo. selfie(name, i) → <img> or null when the member has none (callers fall back). */
  const SELFIES = ["Amara Okafor", "Angus MacGyver", "Angela Bower", "Chikayo Kodama", "Dalma Zayas Orta",
    "Devon Miles", "Hanna Ingveldardóttir", "Hazel C. Kennedy"];
  const SHOTS = 3;
  const selfieBase = new URL("assets/selfies/", document.currentScript.src).href;
  const selfie = (name, i, size) => SELFIES.includes(name)
    ? `<img src="${selfieBase}${slug(name)}-${(i % SHOTS) + 1}.png" alt="" width="${size}" height="${size}" loading="lazy">`
    : null;
  window.JibbleAvatars = { photo, img, selfie };
})();
