import {stylingTypes,colours,accessoryCategories} from './shared.js';
const patterns={Jeans:/\bjeans?\b/i,Skirt:/\bskirt/i,Shirt:/\bshirt|blouse/i,'T-shirt':/t[ -]?shirt|\btee\b/i,Trousers:/trouser|pants|chino/i,Shorts:/shorts/i,Dress:/dress/i,Jumpsuit:/jumpsuit|romper/i,Knitwear:/knit|sweater|jersey|cardigan|pullover/i,Jacket:/jacket|blazer/i,Coat:/coat/i};
export function matchesType(item,type){if(!type||type==='Any clothing')return true;if(type==='Tops')return item.cat==='top';if(type==='Shoes')return item.cat==='shoe';if(type==='Bag')return item.cat==='bag';if(type==='Accessories')return ['bag','jewellery','belt','hat','eyewear','scarf','hosiery','accessory'].includes(item.cat);return !!patterns[type]?.test(item.name);}
export function quickLooks(state,prefs={},random=Math.random){
 const type=prefs.clothingType||'Any clothing',colour=prefs.colour||'Any colour';
 if(!stylingTypes.includes(type)||(colour!=='Any colour'&&!Object.hasOwn(colours,colour)))throw Error('Choose a clothing type and colour from the lists.');
 const noHeels=prefs.noHeels||(state.stylistFeedback||[]).some(f=>f.reason==='Prefer flat shoes');
 const mood=String(prefs.mood||'').trim();
 const plan=['upgraded','pro'].includes(prefs.plan)?prefs.plan:'free',outerLimit=plan==='pro'?2:plan==='upgraded'?1:0;
 const items=state.items.filter(i=>!i.laundry&&(plan==='pro'||plan==='upgraded'&&(!accessoryCategories.includes(i.cat)||i.cat==='bag')||plan==='free'&&i.cat!=='outer'&&!accessoryCategories.includes(i.cat))&&(!noHeels||i.cat!=='shoe'||!/heel|stiletto|pump|wedge/i.test(i.name)));
 if(!items.length)throw Error('Add an available wardrobe piece first.');
 const focus=items.filter(i=>matchesType(i,type)&&(colour==='Any colour'||i.colour===colour)&&(plan!=='free'||i.cat!=='outer'));
 if(!focus.length)throw Error('No available piece matches those choices. Try Any clothing or Any colour, or add a matching piece.');
 const locks=[...new Set([...(prefs.lockedIds||[]),prefs.anchorId].filter(Boolean))];
 if(locks.some(id=>!items.some(i=>i.id===id)))throw Error('A selected piece is unavailable or conflicts with No heels.');
 const lockedItems=locks.map(id=>items.find(i=>i.id===id));if(plan==='free'&&lockedItems.some(i=>i.cat==='outer'||accessoryCategories.includes(i.cat)))throw Error('Free looks do not include extra layers or accessories.');if(plan==='upgraded'&&lockedItems.some(i=>accessoryCategories.includes(i.cat)&&i.cat!=='bag'))throw Error('Upgraded includes bags; Pro includes the other accessories.');
 const core=chosen=>chosen.filter(i=>['top','bottom','dress'].includes(i.cat)).map(i=>i.id).sort();
 const signatureOf=chosen=>JSON.stringify(core(chosen));
 const old=new Set(state.outfits.map(o=>signatureOf(o.ids.map(id=>state.items.find(i=>i.id===id)).filter(Boolean)))),found=new Map();
 const moodColourHints={happy:/red|orange|yellow|green|pink|gold|multicolour/i,sad:/navy|blue|grey|charcoal|black|indigo/i,calm:/sage|cream|beige|tan|grey|white/i,confident:/black|red|navy|gold|charcoal/i,playful:/pink|purple|yellow|orange|multicolour/i,relaxed:/beige|cream|sage|denim|blue/i,romantic:/pink|red|cream|purple/i,focused:/black|navy|grey|charcoal|white/i,adventurous:/red|orange|green|purple|multicolour/i};
 const moodText=mood.toLowerCase(),moodKey=Object.keys(moodColourHints).find(k=>moodText===k||new RegExp('\\b'+k+'\\b').test(moodText)),moodHint=moodColourHints[moodKey];
 const moodWords=moodText.split(/[^a-z]+/).filter(word=>word.length>3);
 const score=i=>Number(!!i.fav)*2+(prefs.moreRelaxed&&/relax|oversiz|loose|casual/i.test(i.fit+' '+i.style)?3:0)+(moodHint&&moodHint.test(i.colour)?1.25:0)+(moodWords.some(word=>(i.name+' '+i.style+' '+i.colour).toLowerCase().includes(word)) ? 0.75 : 0)+state.outfits.filter(o=>o.saved&&o.ids.includes(i.id)).length+Math.min(i.worn||0,5)*.15-(state.stylistFeedback||[]).filter(f=>['Not my style','Dislike these colours','Too many accessories'].includes(f.reason)&&f.context?.includes(i.name)).length*2;
 const ranked=items.map(i=>({i,weight:score(i)+random()*4})).sort((a,b)=>b.weight-a.weight).map(x=>x.i);
 const addLook=chosen=>{
  const signature=signatureOf(chosen);if(found.has(signature))return;
  const complete=[...chosen],has=c=>complete.some(i=>i.cat===c),missing=[];if(!has('dress')&&!has('top'))missing.push('a top');if(!has('dress')&&!has('bottom'))missing.push('bottoms');if(!has('shoe'))missing.push('shoes');
  const layeredWeather=['Cool','Cold','Rainy'].includes(prefs.weather);if(layeredWeather){const outer=ranked.filter(i=>i.cat==='outer'&&!complete.some(x=>x.id===i.id)).slice(0,Math.max(0,outerLimit-complete.filter(i=>i.cat==='outer').length));complete.push(...outer);}
  const accessoryCats=plan==='pro'?accessoryCategories:plan==='upgraded'?['bag']:[];for(const cat of accessoryCats){const pick=ranked.find(i=>i.cat===cat&&!complete.some(x=>x.id===i.id));if(pick&&complete.filter(i=>accessoryCategories.includes(i.cat)).length<2)complete.push(pick);}
  found.set(signature,{ids:complete.map(i=>i.id),suggestions:[],mood,name:(prefs.occasion||'Everyday')+' · '+(complete.filter(i=>['top','bottom','dress'].includes(i.cat)).map(i=>i.name).join(' + ')||complete[0].name),reason:'A free wardrobe mix using only your available pieces. '+(mood&&mood!=='Any mood'?'Styled with a '+mood.toLowerCase()+' mood in mind. ':'')+(missing.length?'This is a starting combination; add '+missing.join(' and ')+' to complete it.':'Review the combination for fit and occasion.')+(old.has(signature)?' You have seen this combination before.':''),source:'Wardrobe mix',repeat:old.has(signature)});
 };
 // Enumerate real combinations instead of hoping random samples find three.
 let visits=0;const walk=(chosen,groups,index=0)=>{if(++visits>12000||found.size>=120)return;if(index===groups.length){addLook(chosen);return;}const [cat,required]=groups[index];if(chosen.some(i=>i.cat===cat)){walk(chosen,groups,index+1);return;}const pool=ranked.filter(i=>i.cat===cat&&!chosen.some(x=>x.id===i.id));const main=['top','bottom','dress'].includes(cat);const choices=main?(required&&pool.length?pool:[null,...pool]):[required?pool[0]||null:null];for(const piece of choices){if(chosen.length>=12&&piece)continue;walk(piece?[...chosen,piece]:chosen,groups,index+1);}};
 for(const main of ranked.filter(i=>focus.includes(i))){const chosen=locks.map(id=>items.find(i=>i.id===id));if(!chosen.some(i=>i.id===main.id))chosen.push(main);if(chosen.length>12||['bottom','shoe','dress'].some(cat=>chosen.filter(i=>i.cat===cat).length>1))continue;
  const has=c=>chosen.some(i=>i.cat===c);const bases=has('dress')?(has('bottom')?[]:[[]]):has('top')||has('bottom')?[[['top',true],['bottom',true]]]:[[['top',true],['bottom',true]],...(ranked.some(i=>i.cat==='dress')?[[['dress',true]]]:[])];
  for(const base of bases)walk(chosen,[...base,['shoe',true],['outer',plan!=='free'&&['Cool','Cold','Rainy'].includes(prefs.weather)]]);
 }
 if(!found.size)throw Error('Your locked pieces conflict with the clothing or colour choice. Try unlocking a piece.');
 const remaining=[...found.values()],selected=[];
 const idsFor=o=>core(o.ids.map(id=>items.find(i=>i.id===id)).filter(Boolean));
 while(remaining.length&&selected.length<3){const distance=o=>selected.length?Math.min(...selected.map(previous=>{const a=new Set(idsFor(o)),b=new Set(idsFor(previous));return [...a].filter(id=>!b.has(id)).length+[...b].filter(id=>!a.has(id)).length;})):0;remaining.sort((a,b)=>Number(a.repeat)-Number(b.repeat)||distance(b)-distance(a));selected.push(remaining.shift());}
 return selected.map((o,i)=>({...o,name:'Look '+(i+1)+' · '+o.name}));
}
export function mixNotice(looks){return looks.length<3?'Only '+looks.length+' distinct '+(looks.length===1?'outfit fits':'outfits fit')+' these choices. Changing only shoes or accessories does not count as a new outfit. Add another top, bottom or dress, or loosen a filter to make three.':'';}
