/* node tools/check.js: runs every generator many times and recomputes the graded answers. */
const fs=require('fs'),p=require('path'),vm=require('vm');
const ctx={console,Math,Number,String,Object,Array,JSON,Set};ctx.globalThis=ctx;ctx.window=ctx;vm.createContext(ctx);
const parse=[p.join(__dirname,'..','..','games','brand','chemparse.v2.js')];vm.runInContext(fs.readFileSync(parse[0],'utf8'),ctx);
if(!ctx.ChemParse&&ctx.window.ChemParse)ctx.ChemParse=ctx.window.ChemParse;
vm.runInContext(fs.readFileSync(p.join(__dirname,'engine-src.js'),'utf8')+';globalThis.E={GEN_SETUP,syringeQ,W,IV,P,CASES,QUIZ_PLAN,TOPICS,SLIPS,gradeNum,gradeSet,gradeSetup,solution,valueOf,isTie,LB,quizMsg,CATCH,CATCH_ALL,catchQ,SENSE,labelQ,labelRead,noteQ,NOTE,PATHS,TOPIC_GEN,MODE_GEN,bsaOf,mcgRate,FOCUS,chartForm,chartTip,isChartForm,CSPEC,convNum,convSet,STOPS,CQUIZ_PLAN,whichQ,exactQ,powTrapQ,CONV_TOPICS,fac,CEQ,EX};',ctx);
const {GEN_SETUP,syringeQ,W,IV,P,CASES,QUIZ_PLAN,TOPICS,SLIPS,gradeNum,gradeSet,gradeSetup,solution,isTie,quizMsg,CATCH_ALL,catchQ,SENSE,labelQ,labelRead,noteQ,PATHS,TOPIC_GEN,MODE_GEN,bsaOf,mcgRate,FOCUS,chartForm,chartTip,isChartForm,CSPEC,STOPS,CQUIZ_PLAN,CONV_TOPICS,fac,CEQ,EX}=ctx.E,CP=ctx.ChemParse;
const RETRY=/\bhint\b|\btap\b|adjust|remove it|now round|try again|recheck/i;
function checkQuizWords(q,k){const rs=[];
 if(q.type==='num'){rs.push(gradeNum(q,String(q.answer*7.3)));for(const s of q.slips)rs.push(gradeNum(q,String(s.v)));rs.push(q.whole?gradeNum(q,String(q.answer+.25)):gradeNum(q,q.answer.toPrecision(q.sf+1)))}
 if(q.type==='syringe'||q.type==='pump')rs.push(gradeSet(q,q.answer>q.step?q.answer-q.step:q.answer+q.step));
 if(q.type==='setup'){const sol=solution(q),off=q.tiles.find(t=>t.off);rs.push(gradeSetup(q,[...sol,{id:off.id,flip:false}]),gradeSetup(q,sol.slice(1)),gradeSetup(q,sol.map(c=>({...c,flip:!c.flip}))))}
 if(q.type==='mc')for(const o of q.options)if(!o.ok)rs.push({kind:'wrong',msg:o.w});
 for(const r of rs)if(!r.ok)ok(!RETRY.test(quizMsg(q,r)),k+':quiz retry wording',quizMsg(q,r))}
let n=0;const bad={},fail=(k,x)=>{bad[k]=bad[k]||{count:0,x};bad[k].count++},ok=(c,k,x)=>{n++;if(!c)fail(k,x)};
const REAL=/\b(acetaminophen|ibuprofen|amoxicillin|morphine|insulin|heparin|albuterol|lidocaine|fentanyl)\b/i;
function common(q,k){ok(q.prompt&&q.why&&q.hints&&q.hints.length,k+':text',q.prompt);ok(TOPICS[q.topic],k+':topic',q.topic);ok(!/undefined|NaN|null/.test(q.prompt+q.why+q.hints.join('')),k+':bad text',q.prompt+q.why);ok(!REAL.test(q.prompt),k+':real drug',q.prompt);for(const s of q.slips||[])ok(SLIPS[s.code],k+':slip code',s.code)}
/* charting (v1.5): the charting form of every typed answer passes, a wrong value in charting form fails, and the tip never shows a trailing zero or a bare leading point */
const TRAIL=/\d\.\d*0(?!\d)|\d\.(?!\d)/,BARE=/(^|[^\d])\.\d/;
function checkChart(q,k){const tip=chartTip(q),c=chartForm(q.show);ok(isChartForm(c),k+':chart form',[q.show,c]);ok(Math.abs(CP.parseValue(c)-CP.parseValue(q.show))<=Math.abs(CP.parseValue(q.show))*1e-12,k+':chart value',[q.show,c]);
 if(tip){const t=tip.replace(/<[^>]+>/g,'');ok(!TRAIL.test(t)&&!BARE.test(t),k+':chart tip zeros',t);ok(t.includes(c+' '+q.unit),k+':chart tip value',t)}else ok(c===String(q.show),k+':chart tip missing',q.show);
 if(q.type==='num'){ok(gradeNum(q,c).ok,k+':chart form accepted',[q.show,c]);if(!q.whole){ok(gradeNum(q,q.show).ok,k+':course form accepted',q.show);for(const m of[1.07,.93,10,.1]){const w=chartForm(f3(q.answer*m,q.sf));ok(!gradeNum(q,w).ok,k+':wrong chart value accepted',[q.show,w])}for(const x of q.slips)ok(!gradeNum(q,chartForm(f3(x.v,q.sf))).ok,k+':slip in chart form accepted',[q.show,x]);const sh=String(q.show);if(sh.includes('.')&&/0$/.test(sh)&&sh!==c&&/\.\d*0$/.test(sh)){const mid=sh.slice(0,-1);if(mid!==c&&!mid.endsWith('.'))ok(!gradeNum(q,mid).ok&&gradeNum(q,mid).kind==='sf',k+':half-trimmed still nudged',[sh,mid])}}}}
const f3=(x,s)=>CP.fmt(x,s).replace(' × 10','E').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+$/,m=>[...m].map(ch=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(ch)<0?'-':'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(ch)).join(''));
/* Class method (batch 2): every worked answer is a conversion-factor chain. Parse each chain line the student sees,
   multiply the tops and divide by the bottoms, and check that it equals the line's result and, on the last line, the graded answer.
   Shortcut formulas (÷) may appear only in the optional "Nurses also write it as" note or in true formulas (dilution, BSA, percent change). */
const FORMULA_OK=/^(percent\.(dilute|water)|catch\.dil|case\.(bsa\.1|victor\.3|burn\.[34]))$/;
const tok=x=>{const m=String(x).replace(/<[^>]+>/g,'').replace(/,/g,'').trim().match(/^\d*\.?\d+\.?(\s*×\s*10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?/);return m?m[0]:null};
const numOf=t=>{let v=1;for(const x of String(t).replace(/<[^>]+>/g,'').split('·')){const m=tok(x);if(m)v*=CP.parseValue(m)}return v};
/* half of the last shown place: 1.1 g covers 1.05–1.15, 42 gtt/min covers 41.5–42.5.
   A worked line may show an earlier result rounded to 3+ sig figs while the math carries the unrounded value (class rule),
   so each such term adds its rounding share to the allowed difference; given numbers and exact factors (1, 60, 1000, 250) add none. */
const relRound=t=>{let r=0;for(const x of String(t).replace(/<[^>]+>/g,'').split('·')){const m=tok(x);if(m&&CP.sfCount(m)>=3)r+=halfPlace(m)/Math.abs(CP.parseValue(m))}return r};
const halfPlace=t=>{const m=tok(t);if(!m)return 0;const v=CP.parseValue(m),sf=CP.sfCount(m);return 10**(Math.floor(Math.log10(Math.abs(v)))-sf+1)/2*1.0001};
function chainLines(why){const out=[];const W=String(why).replace(/<div class="note also">[\s\S]*?<\/div>/g,'');for(const m of W.matchAll(/<div class="work">([\s\S]*?)<\/div>(?=<div|[^<]|$)/g)){const body=m[1],eq=body.lastIndexOf('<span class="op">=</span>');if(eq<0)continue;
 const left=body.slice(0,eq),right=body.slice(eq).replace(/<[^>]+>/g,'').replace('=','').trim(),terms=left.split('<span class="op">×</span>');let v=1,rel=0;
 for(const t of terms){const fm=t.match(/<span class="fr"><span>([\s\S]*?)<\/span><span>([\s\S]*?)<\/span><\/span>/);v*=fm?numOf(fm[1])/numOf(fm[2]):numOf(t);rel+=fm?relRound(fm[1])+relRound(fm[2]):relRound(t)}
 const sh=right.split('→')[0];out.push({v,rel,shown:numOf(sh),half:halfPlace(sh),after:right.includes('→')?numOf(right.split('→')[1]):null,text:left.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')+' = '+right})}return out}
let chains=0;
function checkChain(q,k){const code=q.item||k,txt=(q.hints||[]).join(' ')+' '+String(q.why||'').replace(/<div class="note also">[\s\S]*?<\/div>/g,'');
 if(!FORMULA_OK.test(code))ok(!/÷/.test(txt),k+':shortcut formula instead of a chain',txt.replace(/<[^>]+>/g,'').slice(0,200));
 const L=chainLines(q.why);for(const c of L){chains++;ok(Math.abs(c.v-c.shown)<=c.half+Math.abs(c.v)*c.rel+Math.abs(c.shown)*1e-9,k+':chain arithmetic',c.text)}
 if(!L.length)return;const last=L[L.length-1];
 /* ruth.1, hana.3, ben.1: the chain is one step; the answer then adds or subtracts (checked below in the text) */
 if(q.type==='num'&&!/^case\.(ruth\.1|hana\.3|ben\.1)$/.test(code)){const exact=q.whole?q.exact:q.answer,good=Math.abs(last.v-exact)<=Math.abs(exact)*(last.rel+1e-6)||(q.whole&&Math.floor(last.v+1e-9)===q.answer&&/round\w* down/i.test(String(q.why).replace(/<[^>]+>/g,'')))||(q.whole&&last.after===q.answer&&Math.round(last.v)===q.answer);ok(good,k+':chain ends at the answer',[last.text,q.answer])}
 if(q.type==='syringe'||q.type==='pump')ok(Math.abs(last.v-q.answer)<=q.step/2+1e-9,k+':chain ends at the set value',[last.text,q.answer])}

/* Unit conversions (v2.0): sig figs only (no charting form), the answer keeps the fewest measured sig figs, and the tracking code is conv-* */
function checkChem(q,k){ok(String(q.item||'').startsWith('conv-'),k+':conv item',q.item);ok(CONV_TOPICS.includes(q.topic),k+':conv topic',q.topic);ok(!/Chart it as|charting/i.test(q.why+(q.hints||[]).join('')),k+':no charting words',q.why);
 if(q.type==='num'&&!q.whole){const off=q.show.includes('.')?null:null;const lessSf=CP.fmt(q.answer,Math.max(1,q.sf-1));if(CP.sfCount(lessSf)===q.sf-1&&Math.abs(CP.parseValue(lessSf)-q.answer)>1e-12)ok(!gradeNum(q,lessSf.replace(' × 10','E')).ok,k+':too few sig figs accepted',[q.show,lessSf])}
 if(q.type==='mc')ok(q.options.length===4,k+':four choices',q.options.map(o=>o.t));
 if(q.type!=='mc'&&q.sf){const t=f3(q.answer,q.sf);ok(!/^[0-9,]*[1-9][0-9,]*0$/.test(t),k+':answer has no unclear trailing zeros',[q.prompt.replace(/<[^>]+>/g,''),t])}
 if(q.type==='num'){for(const m of[10,.01,1000]){const w=f3(q.answer*m,q.sf),r=gradeNum(q,w);ok(!r.ok&&r.kind==='slip'&&(r.code==='pow10'||q.slips.some(x=>x.code===r.code)),k+':power of ten named',[q.show,w,r])}}}
function checkQ(q,k){common(q,k);if(q.show&&q.type!=='mc'&&!q.chem)checkChart(q,k);if(q.chem)checkChem(q,k);checkChain(q,k);
 if(q.type==='num'){ok(Number.isFinite(q.answer)&&q.answer>0,k+':answer',q.answer);if(q.whole){ok(q.answer===Math.round(q.answer),k+':whole',q.answer);ok(gradeNum(q,String(q.answer)).ok,k+':whole passes',q)}else{ok(CP.sfCount(q.show)===q.sf,k+':shown sf',q.show);ok(!q.show.includes('×'),k+':sci answer',q.show);ok(!isTie(q.answer,q.sf),k+':tie',q.answer);ok(gradeNum(q,q.show.replace(' × 10','E')).ok,k+':show passes',q.show)}
  for(const s of q.slips){const r=gradeNum(q,String(s.v));ok(!r.ok,k+':slip accepted',s);ok(r.kind==='slip'&&r.code,k+':slip recognized',s)}}
 if(q.type==='setup'){const sol=solution(q);const r=gradeSetup(q,sol);ok(r.ok,k+':solution',{r,p:q.prompt});if(q.tiles.some(t=>t.upside)){const wrong=sol.map(c=>({...c,flip:!c.flip}));ok(!gradeSetup(q,wrong).ok,k+':all flipped passes',q.prompt)}const off=q.tiles.find(t=>t.off);ok(off&&!gradeSetup(q,[...sol,{id:off.id,flip:false}]).ok,k+':distractor passes',q.prompt);ok(!gradeSetup(q,sol.slice(1)).ok,k+':partial passes',q.prompt)}
 if(q.type==='syringe'){ok(q.answer>0&&q.answer<=q.cap,k+':fits syringe',q);ok(Math.abs(q.answer/q.step-Math.round(q.answer/q.step))<1e-6,k+':on a line',q.answer);ok(gradeSet(q,q.answer).ok,k+':set',q);ok(!gradeSet(q,q.answer+q.step).ok,k+':one line off',q);for(const x of q.slips){ok(Math.abs(x.v/q.step-Math.round(x.v/q.step))<1e-6,k+':slip on a line',x);if(x.code==='decimal')ok(Math.abs(x.v/q.answer-10)<1e-6||Math.abs(q.answer/x.v-10)<1e-6,k+':decimal slip is tenfold',x)}}
 if(q.type==='pump'){ok(q.answer===Math.round(q.answer)&&q.answer>0&&q.answer<=q.max&&q.answer%5===0,k+':pump range',q.answer);ok(Math.abs(q.vol/q.answer-q.vol/q.answer)<1e-9&&gradeSet(q,q.answer).ok,k+':pump',q)}
 if(q.type==='mc'){ok(q.options.filter(o=>o.ok).length===1,k+':one right',q.prompt);ok(new Set(q.options.map(o=>o.t)).size===q.options.length,k+':dup',q.prompt);ok(q.options.filter(o=>!o.ok).every(o=>o.w),k+':wrong reason',q.prompt)}}
const R=Number(process.argv[2]||4000);
for(let i=0;i<R;i++){GEN_SETUP.forEach((g,j)=>checkQ(g(),'setup'+j));checkQ(syringeQ(),'syringe');for(const[o,l]of[[W,'W'],[IV,'IV'],[P,'P']])for(const k of Object.keys(o))checkQ(o[k](),l+'.'+k);QUIZ_PLAN.forEach((g,j)=>{const q=g();checkQ(q,'quiz'+j);checkQuizWords(q,'quiz'+j)});for(const c of CASES){const parts=c.build();ok(parts.length>=3,c.id+':parts',parts.length);ok(PATHS.some(x=>x[0]===c.path),c.id+':path',c.path);parts.forEach((q,j)=>{checkQ(q,c.id+j);if(q.panel)ok(!/undefined|NaN|null/.test(q.panel),c.id+':panel',q.panel)})}
 for(const k of CATCH_ALL){const q=catchQ([k]);checkQ(q,'catch.'+k);checkQuizWords(q,'catch.'+k);ok(Math.abs(q.meta.good-q.meta.bad)>Math.abs(q.meta.good)*.05,'catch.'+k+':error changes answer',q.meta);ok(q.options.find(o=>o.ok).t==='There is no mistake'?!q.meta.hasErr:q.meta.hasErr,'catch.'+k+':key',q.options);ok(!/undefined|NaN|null/.test(q.panel),'catch.'+k+':panel',q.panel)}
 for(const k of Object.keys(SENSE)){const q=SENSE[k]();checkQ(q,'sense.'+k);checkQuizWords(q,'sense.'+k)}
 for(const g of [labelQ,labelRead,noteQ]){const q=g();checkQ(q,'new.'+q.topic);checkQuizWords(q,'new.'+q.topic);if(q.panel)ok(/Made up for practice/.test(q.panel),'label:practice note',q.panel)}
 for(const k of Object.keys(FOCUS))for(const g of FOCUS[k])checkQ(g(),'focus.'+k);
 for(const m of Object.keys(MODE_GEN))checkQ(MODE_GEN[m](),'mode.'+m);
 for(const st of STOPS)st.items.forEach((g,j)=>{const q=g();checkQ(q,'trail.'+st.id+'.'+j);ok(q.topic===st.topic||['cwhich','cexact'].includes(q.topic),'trail topic '+st.id,q.topic)});
 CQUIZ_PLAN.forEach((g,j)=>{const q=g();checkQ(q,'cquiz'+j);checkQuizWords(q,'cquiz'+j)});
 for(const t of Object.keys(CSPEC)){const sp=CSPEC[t]();ok(sp.F.every(x=>x.n[2]&&x.d[2]&&x.n[0]>0&&x.d[0]>0),'spec factors '+t,sp)}
 for(const t of Object.keys(TOPICS)){ok(TOPIC_GEN[t],'topic gen:'+t,t);const q=TOPIC_GEN[t]();checkQ(q,'review.'+t);ok(q.topic===t,'review topic:'+t,q.topic)}}
/* Independent recomputation of the book's worked examples */
const near=(a,b,t=.005)=>Math.abs(a-b)<=Math.abs(b)*t;
ok(near(.2*1000*5/125,8),'book 1.4.4 ex3');{const c=fac('cm','in');ok(near(15*c.n[0]/c.d[0],5.906,.001),'book 1.4.1 ex1 15 cm to in');const d=fac('cm³','mL');ok(near(.0820*1e6*d.n[0]/d.d[0],8.2e4,.001),'book 1.4.3 m3 to mL');ok(near(230*.792,182.16,.001),'book 1.9.1 methanol');for(const e of CEQ)ok(e[3]===EX||CP.sfCount(e[2])===e[3],'CEQ sig figs '+e.join(' '),e);ok(near(2.54*12,30.48,1e-9)&&near(5280*12*2.54/1e5,1.6093,.001)&&near(453.59*2.205/1000,1,.001),'yellow sheet consistent');}ok(near(154/2.2046*4*3,838.2,.001),'book 1.4.4 ex5 part1');ok(near(15000/(154/2.2046*4*3),17.9),'book 1.4.4 ex5 part2');ok(near(.9*1000/100,9),'0.90% in 1 L');ok(near(bsaOf(100,25),.8333,.001),'Mosteller');ok(near(mcgRate(5,70,400,250),13.125,.001),'mcg/kg/min rate');ok(CASES.length===29,'case count',CASES.length);ok(near(1000/100000*1.7,.017,.001),'1:100,000 cartridge');ok(CASES.filter(x=>x.start).length===4,'start cases');for(const[id]of PATHS)ok(id==='core'||CASES.some(x=>x.path===id),'path has cases:'+id,id);ok(QUIZ_PLAN.length===10,'quiz length',QUIZ_PLAN.length);
const keys=Object.keys(bad);console.log(`${n.toLocaleString()} checks (${chains.toLocaleString()} worked chains recomputed), ${keys.length} failing kinds`);for(const k of keys.slice(0,25))console.log(' FAIL',k,bad[k].count,JSON.stringify(bad[k].x).slice(0,260));process.exit(keys.length?1:0);
