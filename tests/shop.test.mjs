import test from 'node:test';
import assert from 'node:assert/strict';
import {parse,count,price} from '../src/shop.mjs';
import {quote} from '../server/quote.mjs';
const m={sku:'signature-black',qty:2,size:'M',price:1};
const config={stock:{M:2,L:1},deliveryFee:1000};
test('Stored sizes and totals',()=>{
  assert.equal(count(parse('{"M":2,"L":1}'))*price,14970);
  assert.deepEqual(parse('bad'),{});
  assert.deepEqual(parse('{"L":-1,"M":"2","unknown":1,"S":1.1}'),{});
});
test('Ignore client pricing and use trusted delivery fee',()=>{
  assert.equal(quote([m],config).total,10980);
});
test('Refuse missing settings, invalid quantities and unavailable stock',()=>{
  assert.throws(()=>quote([m]));
  for(const lines of [[],[m,m],[{...m,qty:3}],[{...m,size:'XL'}],[{...m,qty:-1}],[{...m,sku:'tank'}]])assert.throws(()=>quote(lines,config));
});
