// Money is calculated in cents and margins in hundredths of a percent.
function hundredths(input, label) {
  const text = String(input).trim();
  if (!/^(?:\d{1,12}(?:\.\d{1,2})?|\.\d{1,2})$/.test(text)) {
    throw Error(label + ' must be nonnegative with at most two decimal places.');
  }
  const [whole, fraction = ''] = text.split('.');
  return BigInt(whole || '0') * 100n + BigInt(fraction.padEnd(2, '0'));
}
export function calculateQuote(fields) {
  const item = fields.item.trim();
  if (!item) throw Error('Enter an item name.');
  if (!/^\d{1,12}$/.test(fields.quantity) || BigInt(fields.quantity) < 1n) {
    throw Error('Enter a positive whole quantity of up to 12 digits.');
  }
  const quantity = BigInt(fields.quantity);
  const unitCost = hundredths(fields.cost, 'Unit cost');
  const decoration = hundredths(fields.decoration, 'Decoration');
  const shipping = hundredths(fields.shipping, 'Shipping');
  const margin = hundredths(fields.margin, 'Margin');
  if (margin >= 10000n) throw Error('Desired gross margin must be below 100%.');
  const cost = (unitCost + decoration) * quantity + shipping;
  const denominator = quantity * (10000n - margin);
  const price = (cost * 10000n + denominator - 1n) / denominator;
  const total = price * quantity;
  return {item, price, total, profit: total - cost};
}
