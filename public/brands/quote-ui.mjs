import {calculateQuote} from './quote.mjs';
const form = document.querySelector('form');
const result = document.querySelector('#result');
const error = document.querySelector('#error');
form.oninput = () => { result.hidden = true; error.textContent = ''; };
form.onsubmit = event => {
  event.preventDefault();
  try {
    const quote = calculateQuote(Object.fromEntries(new FormData(form)));
    document.querySelector('#item').textContent = quote.item;
    for (const key of ['price', 'total', 'profit']) {
      const cents = quote[key];
      document.getElementById(key).textContent = '$' + (cents / 100n).toLocaleString('en-US') + '.' + String(cents % 100n).padStart(2, '0');
    }
    error.textContent = '';
    result.hidden = false;
  } catch (failure) { result.hidden = true; error.textContent = failure.message; }
};
