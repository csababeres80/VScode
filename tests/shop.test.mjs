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
test('Keep existing 2XL carts as XXL and drop unsupported sizes',()=>{
  assert.deepEqual(parse('{"2XL":2,"3XL":1,"4XL":1,"5XL":1}'),{XXL:2});
});
test('Make to order only within confirmed capacity and use ready shirts first',()=>{
  const options={deliveryFee:0,production:{M:2}};
  assert.equal(quote([m],options).items[0].toMake,2);
  const item=quote([m],{...options,stock:{M:1}}).items[0];
  assert.equal(item.fromStock,1);
  assert.equal(item.toMake,1);
  assert.equal(item.amount,9980);
  assert.throws(()=>quote([{...m,qty:3}],options),/UNAVAILABLE/);
  assert.throws(()=>quote([{...m,size:'3XL'}],options),/INVALID_ITEM/);
});
