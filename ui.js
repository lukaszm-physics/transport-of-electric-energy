import {calculateTransmission, lineResistance} from './physics.js?v=calc1';

const $ = selector => document.querySelector(selector);
const c = await fetch('./content.json?v=calc1').then(response => response.json());
const {ui:t, quantities:q, experiment:e} = c;
const state = {...e.initial};
let constant = false;
let reference = state.receivingVoltageV;
const voltage = 'receivingVoltageV';
const format = n => n.toLocaleString('sv-SE',{maximumFractionDigits:3});
function value(key,n) {
  const {unit,displayFactor=1,undefinedText} = q[key];
  return n === null ? undefinedText : format(n*displayFactor)+' '+unit;
}

// Landskapet är schematiskt. Färgen på ledningen följer förlusteffekten.
function landscape() {
  const use = (id,x,y,s=1) => `<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
  const forest = (x,y,n) => Array.from({length:n},(_,i)=>use('pine',x+i*13,y+Math.sin(i)*6,.45+(i*17%11)/17)).join('');
  return `<svg viewBox="0 0 1100 260" role="img" aria-label="${t.description}">
  <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#bde3ef"/><stop offset="1" stop-color="#fff5d9"/></linearGradient>
    <g id="pine"><path fill="#20595a" d="M-2 0v-12h-14l9-15h-6l9-16h-5l9-21 10 21H5l9 16H8l9 15H2V0"/><path fill="#33786b" d="M0-64v52h-16l9-15h-6l9-16h-5Z"/></g>
    <g id="tower" stroke="#264955" stroke-width="3" fill="none" stroke-linejoin="round">
      <path d="M-25 0L-7-100V-135L0-153 7-135V-100L25 0M-20-26L15-56 -10-85 8-104 -7-126M20-26L-15-56 10-85 -8-104 7-126M-25 0L20-26H-20L25 0M-37-100H37L8-112H-8ZM-31-126H31L6-136H-6Z"/>
      <path stroke-width="6" d="M-37-99v9M37-99v9M-31-126v9M31-126v9"/>
    </g>
    <g id="house"><path fill="#fff6d8" d="M0 0v-38l24-23 23 23V0"/><path fill="#e1c59e" d="M47 0v-38h34V0"/><path fill="#b14e36" d="M-6-36l30-30h36l27 30H45L24-57 3-36Z"/><path fill="#244553" d="M9-20h10v10H9zm18 20v-24h12V0zm30-24h13v13H57z"/><path fill="#ffcc57" d="M10-19h8v8h-8zm48-4h11v11H58z"/></g>
  </defs>
  <path fill="url(#sky)" d="M0 0h1100v260H0z"/>
  <circle cx="973" cy="72" r="37" fill="#ffe698"/>
  <path fill="#fff" opacity=".8" d="M45 60q3-13 22-12q18-36 46-5q25-4 30 17ZM560 74q0-12 21-12q18-29 40-3q18-5 25 15Z"/>
  <path fill="#93bfc2" d="M0 114L129 73 202 142 359 47 514 153 676 76 790 152 920 110 1100 155V260H0"/>
  <path fill="#e6f4ef" d="M294 87l65-40 68 47-49-16-14 9-17-16-26 16 6-10Z"/>
  <path fill="#659f94" d="M0 147Q160 81 347 166Q540 87 742 161Q926 174 1100 83V260H0"/>
  <path fill="#88b979" d="M0 182Q225 134 490 189T1100 151V260H0"/>
  ${forest(12,178,16)}${forest(381,202,15)}${forest(836,189,21)}
  <path fill="#539574" d="M0 203Q232 178 487 218T1100 187V260H0"/>
  <path fill="#65c1d0" d="M0 160H106L149 213Q151 226 263 232T310 260H0"/>
  <path stroke="#d8ffff" stroke-width="3" fill="none" d="M4 175h45m-26 8h36m8 48h81m-15 13h68"/>
  <path fill="#c6d6cf" d="M32 147h69l37 72H67Z"/><path fill="#3195b5" d="M40 151h39l37 70H75Z"/>
  <path stroke="white" opacity=".8" stroke-width="4" d="M50 154l33 65m-17-65 35 65"/>
  <path fill="#fff5dc" d="M110 135h90v81h-90z"/><path fill="#c7c7ae" d="M200 135h30v81h-30z"/>
  <path fill="#254655" d="M104 126h131v12H104zm16 25h13v46h-13zm22 0h13v46h-13zm22 0h13v46h-13zm22 0h7v46h-7z"/>
  <path id="wires" fill="none" stroke="#364d53" stroke-width="3" d="M196 126Q244 149 289 93Q480 177 649 93Q710 139 778 151M215 126Q280 155 357 120Q524 192 717 120L800 151"/>
  ${use('tower',320,210)}${use('tower',680,210)}
  <path stroke="#284853" stroke-width="3" fill="none" d="M820 159Q865 185 905 153T1020 164"/>
  <path stroke="#284853" stroke-width="10" d="M778 145v28m22-28v28m21-19v19"/>
  <rect x="757" y="168" width="87" height="52" rx="4" fill="#45606b"/>
  <path stroke="#acc7c5" stroke-width="6" d="M768 176v36m11-36v36m11-36v36m11-36v36m11-36v36m11-36v36m11-36v36"/>
  <path fill="#ffcd56" d="M800 172l-13 25h11l-4 17 20-26h-13l8-16"/>
  ${use('house',947,184,.87)}${use('house',879,217,1.08)}${use('house',992,221)}
  ${forest(1058,239,4)}${use('pine',866,232,.88)}${use('pine',246,225,.85)}
  <g id="heat" stroke="#cf542e" stroke-width="4" stroke-linecap="round" fill="none">
  ${[460,480,500].map(x=>`<path d="M${x} 122q-7-7 0-14t0-14"/>`).join('')}</g>
  </svg>`;
}
function voltageIndices(text, svg = false) {
  return text.replace(/([UR])(fram|retur)/g, svg
    ? '$1<tspan baseline-shift="sub" font-size="75%">$2</tspan>'
    : '$1<sub>$2</sub>');
}

function calculations() {
  const a = c.calculations;
  return `<details class="calculations"><summary>${a.title}</summary>
    <p>${a.intro}</p><p id="method"></p>
    <details id="quadratic"><summary>${a.deep}</summary>
      <p>${a.derive}</p><b>U₁² − Uₖ · U₁ + R · P = 0</b>
      <p>${a.root}</p><b>U₁ = (Uₖ + √(Uₖ² − 4 · R · P)) / 2</b>
      <div id="solution"></div>
    </details>
    <div id="steps"></div><p>${a.turns}</p>
  </details>`;
}

function renderCalculations(r) {
  const a = c.calculations;
  const {sourceVoltageV:k, receivingVoltageV:u, householdVoltageV:v,
    lineCurrentA:i, secondaryCurrentA:j, conductorDropV:d, villagePowerW:p,
    conductorResistanceOhm:h, resistanceOhm:R, turnsRatio:n} = r;
  const f = format;
  const eq = (...numbers) => numbers.some(x=>Math.abs(x-Number(x.toFixed(3)))>1e-8) ? '≈' : '=';
  const step = (title,formula,numbers) => `<div class="step"><b>${title}</b>
    <span>${voltageIndices(formula)}</span><div>${numbers}</div></div>`;
  $('#method').textContent = constant ? a.fixed : a.regulated;
  $('#quadratic').hidden = !constant;
  $('#solution').textContent = `(${f(k)} V + √((${f(k)} V)² − 4 · ${f(R)} Ω · ${f(p)} W)) / 2 ${eq(k,R,u)} ${f(u)} V`;
  const drop = `${f(i)} A · ${f(h)} Ω ${eq(i,h,d)} ${f(d)} V`;
  const [nominal,low] = [state.receivingVoltageV,state.householdVoltageV].map(f);
  $('#steps').innerHTML = [
    step(a.current,'I₁ = P / U₁',`${f(p)} W / ${f(u)} V ${eq(u,i)} ${f(i)} A`),
    step(a.resistance,'Rfram = Rretur = R / 2',`${f(R)} Ω / 2 ${eq(R,h)} ${f(h)} Ω`),
    step(a.out,'Ufram = I₁ · Rfram',drop),
    step(a.back,'Uretur = I₁ · Rretur',drop),
    constant
      ? step(a.primary,'U₁ = Uₖ − Ufram − Uretur',`${f(k)} V − ${f(d)} V − ${f(d)} V ${eq(k,d,u)} ${f(u)} V`)
      : step(a.source,c.circuit.formula,$('#balance').textContent),
    step(a.ratio,'N₁ / N₂ = U₁<sub>märk</sub> / U₂<sub>märk</sub>',`${nominal} V / ${low} V ${eq(n)} ${f(n)}`),
    step(a.secondary,'U₂ = U₁ · N₂ / N₁',`${f(u)} V · (${low} V / ${nominal} V) ${eq(u,v)} ${f(v)} V`),
    step(a.load,'I₂ = P / U₂',`${f(p)} W / ${f(v)} V ${eq(v,j)} ${f(j)} A`),
    step(a.power,'U₁ · I₁ = U₂ · I₂ = P',`${f(u)} V · ${f(i)} A ${eq(u,i)} ${f(p)} W ${eq(v,j)} ${f(v)} V · ${f(j)} A`)
  ].join('');
}

function circuit() {
  const d = c.circuit;
  const reading = (x,y,label,symbol,key,color) =>
    `<g transform="translate(${x} ${y})">
      <text>${label}</text>
      <text y="25" fill="${color}" font-weight="700">${voltageIndices(symbol, true)} = <tspan data-key="${key}"></tspan></text>
    </g>`;
  return `<section class="circuit">
    <h2>${d.title}</h2>
    <div class="diagram" tabindex="0" role="region" aria-label="${d.title}">
    <svg viewBox="0 0 960 306" role="img" aria-label="${d.description}">
      <g fill="none" stroke="#264955" stroke-width="3" stroke-linejoin="round">
        <path d="M66 124V74H264M348 74H542V105M542 201V232H348M264 232H66V182"/>
        <circle cx="66" cy="153" r="29" fill="white"/>
        <path d="M47 153q9-22 19 0t19 0"/>
        <g fill="#fff1df" stroke="#b94b1c">
          <rect x="264" y="63" width="84" height="22"/>
          <rect x="264" y="221" width="84" height="22"/>
        </g>
        <path stroke="#087469" d="M542 105 ${'a12 12 0 0 1 0 24 '.repeat(4)}"/>
        <path d="M565 97V209M573 97V209"/>
        <path stroke="#455aaa" d="M596 105 ${'a16 16 0 0 0 0 32 '.repeat(3)}"/>
        <path d="M596 105V74H892V117M892 189V232H596V201"/>
        <rect x="881" y="117" width="22" height="72" fill="white"/>
      </g>
      <g font-weight="600">
        <text x="458" y="52">I₁ = <tspan data-key="lineCurrentA"></tspan></text>
        <text x="727" y="52">I₂ = <tspan data-key="secondaryCurrentA"></tspan></text>
        <text x="306" y="110">${voltageIndices('Rfram',true)} = <tspan data-key="conductorResistanceOhm"></tspan></text>
        <text x="306" y="204">${voltageIndices('Rretur',true)} = <tspan data-key="conductorResistanceOhm"></tspan></text>
        <text x="512" y="110" fill="#087469">N₁</text>
        <text x="622" y="110" fill="#455aaa">N₂</text>
      </g>
      ${reading(196,145,d.source,'Uₖ','sourceVoltageV','#173740')}
      ${reading(306,21,d.out,'Ufram','conductorDropV','#ae4118')}
      ${reading(306,266,d.back,'Uretur','conductorDropV','#ae4118')}
      ${reading(436,145,d.primary,'U₁',voltage,'#087469')}
      ${reading(704,145,d.secondary,'U₂','householdVoltageV','#455aaa')}
      <text x="892" y="51">${d.load}</text>
    </svg></div>
    <div class="hint">${d.scroll}</div>
    <div class="sum">${voltageIndices(d.formula)}<strong id="balance"></strong><small id="rounding">${d.rounding}</small></div>
    ${calculations()}
    <p>${d.note}</p><p>${d.secondaryNote}</p>
  </section>`;
}

function slider(key,min,max,step) {
  return `<label for="${key}">${q[key].label}<output data-key="${key}"></output></label>
    <input type="range" id="${key}" min="${min}" max="${max}" step="${step}">
    <div class="ends"><span>${value(key,min)}</span>${value(key,max)}</div>`;
}
const panel = (title,html)=>`<details><summary>${title}</summary>${html}</details>`;
const bar = id=>`<div id="${id}"><div class="row"><span></span><b></b></div><div class="track"><div></div></div></div>`;
$('main').innerHTML = `
<header><small>ϟ &nbsp; ${t.topic}</small><button id="reset">↺ &nbsp;${t.reset}</button></header>
<h1>${c.title}</h1><p class="lead">${c.question}</p>
<section class="scene">${landscape()}
<div class="stats">${['sourcePowerW','lineCurrentA','lossPowerW','householdVoltageV','villagePowerW'].map((key,i)=>`<div>${[c.stations.source,t.current,t.heat,c.stations.transformer,c.stations.village][i]}<strong data-key="${key}"></strong></div>`).join('')}</div></section>
${circuit()}
<section class="mode">
<div><h2>${t.mode}</h2>
<div class="choices" role="group" aria-label="${t.mode}">
<button id="regulated">${t.regulated}</button><button id="constant">${t.constant}</button>
</div><p id="modeText"></p></div>
<div>${slider('villagePowerW',0,200000,10000)}
<div class="voltages" aria-live="polite">
<div>${t.sourceV} Uₖ<strong data-key="sourceVoltageV"></strong></div>
<div>${c.circuit.primary} U₁<strong data-key="receivingVoltageV"></strong></div>
<div>${t.homeV} U₂<strong data-key="householdVoltageV"></strong></div>
</div></div></section>
<div class="grid">
<section><h2>${t.controls}</h2>${slider(voltage,5000,40000,1000)}
<div class="actions"><button id="double">${t.double} ×2</button><button id="save">${t.save}</button></div>
</section>
<section aria-live="polite"><h2>${t.compare}</h2>${bar('base')}${bar('now')}<p class="note">${t.fixed}</p></section>
</div>
<section class="lineSettings">
<h2>${t.lineTitle}</h2>
<div class="lineColumns"><div>
<label for="material">${t.material}<select id="material">${Object.entries(t.materials).map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}</select></label>
${slider('distanceM',1000,14000,500)}
${slider('areaM2',0.000025,0.00015,0.000005)}
<p class="note">${t.lengthNote}</p>
</div><div>
<div class="row">${t.total}<b data-key="resistanceOhm"></b></div>
<div class="row">${t.compare}<b data-key="lossPowerW"></b></div>
${slider('durationS',10,600,10)}
<div class="sum">${t.thermal}<strong data-key="lossEnergyJ"></strong></div>
</div></div></section>
<section class="read">
${panel(e.title,`<p>${e.predict}</p><p>${e.compare}</p><button id="start">${t.experiment}</button>${panel(t.answer,`<p>${e.answer}</p><p>${e.followUp}</p>`)}`)}
${panel(t.details,Object.keys(q).map(key=>`<div class="row">${q[key].label}<b data-key="${key}"></b></div>`).join(''))}
${panel(t.theory,c.explanations.map(item=>`<h3>${item.title}</h3><b>${voltageIndices(item.formula)}</b><p>${item.text}</p>${item.answer ? panel(t.answer,item.answer.map(text=>`<p>${text}</p>`).join('')) : ''}`).join(''))}
${panel(t.model,'<ul>'+c.assumptions.map(a=>`<li>${a}</li>`).join('')+'</ul>')}
</section>`;

function operatingPoint(nominal) {
  // Samma referenslast för båda staplarna, oberoende av när läget väljs.
  const fixedSourceV = constant
    ? calculateTransmission({...e.initial, resistanceOhm:lineResistance(e.initial), receivingVoltageV:nominal}).sourceVoltageV
    : null;
  return calculateTransmission({...state, resistanceOhm:lineResistance(state), receivingVoltageV:nominal, fixedSourceV});
}

function render() {
  $('#material').value = state.material;
  const result = {...state, ...operatingPoint(state[voltage])};
  $('#regulated').setAttribute('aria-pressed',String(!constant));
  $('#constant').setAttribute('aria-pressed',String(constant));
  $('#modeText').textContent = constant ? t.constantText : t.regulatedText;
  $('.grid .note').textContent = constant ? t.fixedNote : t.fixed;
  const voltageLabel = $('label[for="receivingVoltageV"]');
  voltageLabel.firstChild.textContent = constant ? t.nominal : q[voltage].label;
  const terms = [result.sourceVoltageV,result.conductorDropV,result.receivingVoltageV,result.conductorDropV];
  const [source,out,primary,back] = terms.map(n=>value('sourceVoltageV',n));
  const rounded = terms.some(n=>Math.abs(n-Number(n.toFixed(3)))>1e-8);
  $('#balance').textContent = [source, rounded ? '≈' : '=', out, '+', primary, '+', back].join(' ');
  renderCalculations(result);
  $('#rounding').hidden = !rounded;
  const base = operatingPoint(reference);
  document.querySelectorAll('[data-key]').forEach(el=>{
    const key = el.dataset.key;
    el.textContent = value(key,result[key]);
  });
  voltageLabel.querySelector('output').textContent = value(voltage,state[voltage]);
  document.querySelectorAll('input').forEach(input=>{
    input.value = state[input.id];
    input.setAttribute('aria-valuetext',value(input.id,input.valueAsNumber));
  });
  $('#double').disabled = state[voltage]*2 > Number($('#'+voltage).max);
  const scale = Math.max(1,base.lossPowerW,result.lossPowerW);
  for (const [id,label,model] of [['base',reference===e.initial[voltage]?t.base:t.saved,base],['now',t.now,result]]) {
    const box = $('#'+id);
    box.querySelector('span').textContent = label+' · '+value(voltage,model[voltage]);
    box.querySelector('b').textContent = value('lossPowerW',model.lossPowerW);
    box.querySelector('.track div').style.width = model.lossPowerW/scale*100+'%';
  }
  const heat = Math.min(1,Math.sqrt(result.lossPowerW/4000));
  $('#heat').style.opacity = heat;
  $('#wires').style.stroke = `rgb(${48+heat*170},75,65)`;
}
$('#material').onchange=event=>{state.material=event.target.value;render();};
document.querySelectorAll('input').forEach(input=>input.oninput=()=>{
  state[input.id]=input.valueAsNumber;
  render();
});
$('#double').onclick=()=>{state[voltage]*=2;render();};
$('#save').onclick=()=>{reference=state[voltage];render();};
$('#constant').onclick=()=>{constant=true;render();};
$('#regulated').onclick=()=>{constant=false;render();};
function reset(){
  constant=false;
  Object.assign(state,e.initial);
  reference=state[voltage];
  render();
}
$('#reset').onclick=reset;
$('#start').onclick=()=>{reset();$('.grid').scrollIntoView({block:'center'});$('#'+voltage).focus({preventScroll:true});};
render();
