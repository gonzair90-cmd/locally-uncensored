function hundredths(text,label,{positive=false,max=99999999}={}){
 const s=String(text??'').trim();
 if(!/^(?:0|[1-9]\d{0,6})(?:\.\d{1,2})?$/.test(s))throw Error('Enter '+label+' with up to two decimal places.');
 const [a,b='']=s.split('.');const n=+a*100+Number(b.padEnd(2,'0'));
 if(n>max||(positive&&n===0))throw Error('Check '+label+' is within the allowed range.');
 return n;
}
const halfUp=(n,d)=>Math.floor((n+Math.floor(d/2))/d);
const economics=(price,cost)=>({price,profit:price-cost,margin:price===0?null:(price-cost)/price,markup:cost===0?null:(price-cost)/cost});
export function priceScenario(raw){
 const qty=Number(raw.qty);
 if(!/^[1-9]\d{0,4}$/.test(String(raw.qty??''))||qty>10000)throw Error('Enter an order quantity from 1 to 10,000.');
 const garment=hundredths(raw.garment,'garment/production cost');
 const decoration=hundredths(raw.decoration,'decoration per unit');
 const labor=hundredths(raw.labor,'direct labor per unit');
 const packaging=hundredths(raw.packaging,'packaging per unit');
 const setup=hundredths(raw.setup,'setup per job');
 const inbound=hundredths(raw.inbound,'inbound freight per job');
 const unit=garment+decoration+labor+packaging;
 const runCost=unit*qty+setup+inbound;
 if(!runCost)throw Error('Enter a direct cost greater than zero.');
 const basis=Math.ceil(runCost/qty);
 const wholesaleFactor=hundredths(raw.wholesaleFactor,'wholesale multiplier',{positive:true,max:2000});
 const retailFactor=hundredths(raw.retailFactor,'retail multiplier',{positive:true,max:2000});
 if(wholesaleFactor<100||retailFactor<100)throw Error('Enter multipliers between 1.00 and 20.00.');
 const w=halfUp(basis*wholesaleFactor,100),r=halfUp(w*retailFactor,100);
 const target=hundredths(raw.target,'target teamwear gross margin',{max:9900});
 const minimum=Math.ceil(basis*10000/(10000-target));
 const proposed=String(raw.proposed??'').trim()===''?null:hundredths(raw.proposed,'proposed teamwear price');
 return {qty,runCost,basis,wholesaleFactor,retailFactor,wholesale:economics(w,basis),
 retail:economics(r,w),directRetail:economics(r,basis),target,minimum,
 proposed:proposed===null?null:{...economics(proposed,basis),meetsTarget:proposed>=minimum,orderRevenue:proposed*qty,orderGrossProfit:proposed*qty-runCost}};
}
