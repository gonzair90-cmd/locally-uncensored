const prefix = 'nine-authority.brand.v1.';
export function saveProfile(storage, id, fields) {
  const name = fields.name.trim();
  if (!name) throw Error('Enter a brand name.');
  const palette = fields.palette.trim().split(/[\s,]+/).filter(Boolean);
  if (!palette.every(color => /^#[0-9a-f]{6}$/i.test(color))) {
    throw Error('Use six-digit hex colors, such as #224466.');
  }
  const profile = {id, name, palette, tone: fields.tone.trim(), logo: fields.logo.trim()};
  storage.setItem(prefix + id, JSON.stringify(profile));
  return profile;
}
export function listProfiles(storage) {
  const profiles = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(prefix)) profiles.push(JSON.parse(storage.getItem(key)));
  }
  return profiles.sort((a,b) => a.name.localeCompare(b.name));
}
export function deleteProfile(storage, id) {
  storage.removeItem(prefix + id);
}
