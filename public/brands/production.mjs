const prefix = 'nine-authority.production.v1.';
export function records(storage, kind) {
  return Object.keys(storage).filter(k => k.startsWith(prefix + kind + '.')).map(k => JSON.parse(storage.getItem(k))).sort((a,b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}
export const statuses = {asset:['Draft','In review','Ready'],order:['Planned','In production','Complete']};
export function save(storage, kind, fields, brands, id) {
  if (!statuses[kind]?.includes(fields.status)) throw Error('Choose a valid status.');
  if (!brands.some(b => b.id === fields.brand)) throw Error('Select an existing brand.');
  const title = fields.title.trim();
  if (!title) throw Error('Enter a name.');
  const date = fields.date;
  const parsed = new Date(date + 'T12:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(parsed) || parsed.toISOString().slice(0,10) !== date) throw Error('Enter a valid due date.');
  const record = {id, brand:fields.brand,title,date,status:fields.status,notes:fields.notes.trim(),reference:fields.reference.trim()};
  if (kind === 'order') {
    const quantity = Number(fields.quantity);
    if (!/^\d+$/.test(fields.quantity) || !Number.isSafeInteger(quantity) || quantity < 1) throw Error('Enter a positive whole quantity.');
    record.quantity = quantity;
  }
  storage.setItem(prefix + kind + '.' + id, JSON.stringify(record));
  return record;
}
export function remove(storage, kind, id) { storage.removeItem(prefix + kind + '.' + id); }
