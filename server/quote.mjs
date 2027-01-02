import {price,sizes} from '../src/shop.mjs';
// Call with trusted inventory and shipping data, never with prices from the browser.
// This calculates a quote only. Reserve stock and production capacity atomically before accepting payment.
export function quote(lines,{stock={},deliveryFee,production={}}={}){
  if(!stock || !production || !Number.isSafeInteger(deliveryFee) || deliveryFee<0) throw Error('NOT_CONFIGURED');
  if(!Array.isArray(lines)||!lines.length||lines.length>sizes.length) throw Error('INVALID_CART');
  const seen=new Set();
  const items=lines.map(({sku,size,qty})=>{
    if(sku!=='signature-black'||!sizes.some(([s])=>s===size)||seen.has(size)||!Number.isInteger(qty)||qty<1||qty>99) throw Error('INVALID_ITEM');
    // Only confirmed, currently available production slots per size are eligible.
    const ready=stock[size] ?? 0;
    const capacity=production[size] ?? 0;
    if(![ready,capacity].every(n=>Number.isSafeInteger(n)&&n>=0)) throw Error('NOT_CONFIGURED');
    const fromStock=Math.min(qty,ready);
    const toMake=qty-fromStock;
    if(toMake>capacity)throw Error('UNAVAILABLE');
    seen.add(size);
    return {sku,size,qty,fromStock,toMake,unitPrice:price,amount:qty*price};
  });
  const subtotal=items.reduce((sum,item)=>sum+item.amount,0);
  if(!Number.isSafeInteger(subtotal+deliveryFee))throw Error('INVALID_TOTAL');
  return {currency:'HUF',items,subtotal,deliveryFee,total:subtotal+deliveryFee};
}
