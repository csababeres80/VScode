export const price=4990;
export const ft=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' Ft';
export const key='bres.signature.black.v1';
export const sizes = [["S","48,5","69,5"],["M","53,5","72"],["L","56","74,5"],["XL","61","77"],["2XL","66","78,5"],["3XL","71","80"],["4XL","76","81,5"],["5XL","81","83"]];
export function parse(raw){
  const cart={};
  try {
    const data=JSON.parse(raw);
    for(const [size] of sizes){
      const n=data?.[size];
      if(Number.isInteger(n)&&n>0&&n<=99) cart[size]=n;
    }
  } catch {}
  return cart;
}
export function count(cart){return Object.values(cart).reduce((a,b)=>a+b,0)}
