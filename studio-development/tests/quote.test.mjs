import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateQuote} from '../../public/brands/quote.mjs';
const base = {item:'Sample',cost:'4',decoration:'1',shipping:'10',quantity:'10',margin:'25'};
test('gross margin uses sales as denominator and shipping once per order',()=>{
  assert.deepEqual(calculateQuote(base),{item:'Sample',price:800n,total:8000n,profit:2000n});
});
test('rounds unit price up and supports zero and fractional margins',()=>{
  assert.equal(calculateQuote({...base,quantity:'3',margin:'0'}).price,834n);
  assert.equal(calculateQuote({...base,quantity:'1',margin:'12.50'}).price,1715n);
  assert.equal(calculateQuote({...base,margin:'99.99'}).price,6000000n);
});
test('rejects invalid counts, costs and margins',()=>{
  for(const quantity of ['0','1.5','-1','']) assert.throws(()=>calculateQuote({...base,quantity}));
  for(const margin of ['100','101','-1','NaN','']) assert.throws(()=>calculateQuote({...base,margin}));
  for(const cost of ['-1','0.001','']) assert.throws(()=>calculateQuote({...base,cost}));
});
