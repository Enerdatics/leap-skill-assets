/* Leap Map criteria form v3 (form leap-map-v3). Loaded by the Leap Map skill from jsDelivr with a sha384 integrity hash: do not edit, any changed byte breaks the hash. */
(function(){
function lmInit(){var root=document.getElementById("lm-root");if(!root||root.getAttribute("data-lm"))return;root.setAttribute("data-lm","1");
try{
var css=document.createElement("style");css.textContent=__CSS__;(document.head||root.parentNode).appendChild(css);
var d=__DATA__;
var USA="United States of America";
var US_NAMES=["usa","us","u.s.","u.s.a.","united states","united states of america","america"];
var KEYS=["country","states","sectors","life_cycles","mw_min","mw_max","max_points","layers","data_center_statuses","data_centers_without_project_within_miles","overlays"];
var HAS=Object.prototype.hasOwnProperty;
function country(t){var c=String(t||"").replace(/\s+/g," ").trim();return US_NAMES.indexOf(c.toLowerCase())>=0?USA:c;}
function num(t){var s=String(t==null?"":t).trim();if(s==="")return null;var n=Number(s);return isFinite(n)?n:NaN;}
function whole(t){var s=String(t==null?"":t).replace(/,/g,"").trim();return /^\d+$/.test(s)?parseInt(s,10):NaN;}
function pick(list,picked){return list.filter(function(x){return picked.indexOf(x)>=0;});}
function vals(o){return o.map(function(x){return x.v;});}
function byV(o,v){for(var i=0;i<o.length;i++)if(o[i].v===v)return o[i];return null;}
function fmt(n){return Number(n).toLocaleString("en-US");}
function isArr(x){return Object.prototype.toString.call(x)==="[object Array]";}
function sectorsOf(picked){var p=pick(vals(d.sectors),picked);return p.indexOf("Solar")>=0?p.filter(function(s){return s!=="Solar+Battery";}):p;}
function area(st){var c=country(st.country),us=c===USA;return {c:c,us:us,states:us?pick(d.us_states,st.states):[]};}
function layerOk(o,a){return !!o.fixed||(a.us&&(!o.state||a.states.length>0));}
function overlayOk(o,a){return a.us&&(!o.state||a.states.length>0);}
function layersOn(st,a){return d.layers.filter(function(o){return o.fixed||(layerOk(o,a)&&st.layers.indexOf(o.v)>=0);}).map(function(o){return o.v;});}
function overlaysOn(st,a){return d.overlay_order.filter(function(v){return overlayOk(byV(d.overlays,v),a)&&st.overlays.indexOf(v)>=0;});}
function validate(st){var e=[],a=area(st);
if(st.bad)e.push("A number field holds something that is not a number.");
if(!a.c)e.push("Enter a country.");else if(!a.us&&st.states.length)e.push("US states need United States of America as the country.");
if(!st.sectors.length)e.push("Pick at least one sector.");
var mn=num(st.mw_min),mx=num(st.mw_max);
if((mn!==null&&!(mn>=0))||(mx!==null&&!(mx>=0)))e.push("MW values must be numbers of 0 or more.");
else if((mn!==null&&mn>d.mw_limit)||(mx!==null&&mx>d.mw_limit))e.push("MW values must be at most "+fmt(d.mw_limit)+".");
else if(mx===0)e.push("MW max must be above 0.");
else if(mn!==null&&mx!==null&&mn>mx)e.push("MW min must not be above MW max.");
if(!st.stages.length)e.push("Pick at least one lifecycle stage.");
var mp=whole(st.max_points);if(!(mp>=1&&mp<=d.max_points_limit))e.push("Max points must be a whole number from 1 to "+fmt(d.max_points_limit)+".");
if(layersOn(st,a).indexOf("data_centers")>=0){var mi=num(st.dc_miles);if(mi!==null&&!(mi>=1&&mi<=d.dc_miles_max))e.push("The distance to the nearest Leap project must be from 1 to "+d.dc_miles_max+" miles.");}
return e;}
function isList(x,lo,hi,allowed){if(!isArr(x)||x.length<lo||x.length>hi)return false;for(var i=0;i<x.length;i++){if(allowed.indexOf(x[i])<0||x.indexOf(x[i])!==i)return false;}return true;}
function isNum(x,lo,hi){return typeof x==="number"&&isFinite(x)&&x>=lo&&x<=hi;}
function check(p){try{
if(!p||p.form!==d.form)return false;var c=p.criteria;if(!c||typeof c!=="object"||isArr(c))return false;
for(var k in c){if(HAS.call(c,k)&&KEYS.indexOf(k)<0)return false;}
if(typeof c.country!=="string"||!c.country||c.country.length>200)return false;
var us=c.country===USA,sts=c.states||[];
if(c.states!==undefined&&!(us&&isList(c.states,1,60,d.us_states)))return false;
if(!isList(c.sectors,1,10,vals(d.sectors)))return false;
if(c.sectors.indexOf("Solar")>=0&&c.sectors.indexOf("Solar+Battery")>=0)return false;
if(!isList(c.life_cycles,1,10,d.stages))return false;
if(c.mw_min!==undefined&&!isNum(c.mw_min,0,d.mw_limit))return false;
if(c.mw_max!==undefined&&!(isNum(c.mw_max,0,d.mw_limit)&&c.mw_max>0))return false;
if(c.mw_min!==undefined&&c.mw_max!==undefined&&c.mw_min>c.mw_max)return false;
if(!(isNum(c.max_points,1,d.max_points_limit)&&Math.floor(c.max_points)===c.max_points))return false;
if(!isList(c.layers,1,d.layers.length,vals(d.layers))||c.layers[0]!=="projects")return false;
for(var i=0;i<c.layers.length;i++){var o=byV(d.layers,c.layers[i]);if(!o.fixed&&(!us||(o.state&&!sts.length)))return false;}
var dc=c.layers.indexOf("data_centers")>=0;
if(c.data_center_statuses!==undefined&&!(dc&&isList(c.data_center_statuses,1,d.dc_statuses.length,d.dc_statuses)))return false;
if(c.data_centers_without_project_within_miles!==undefined&&!(dc&&isNum(c.data_centers_without_project_within_miles,1,d.dc_miles_max)))return false;
if(!isList(c.overlays,0,d.overlays.length,vals(d.overlays)))return false;
for(var j=0;j<c.overlays.length;j++){var ov=byV(d.overlays,c.overlays[j]);if(!us||(ov.state&&!sts.length))return false;}
var s=JSON.stringify(p);return JSON.stringify(JSON.parse(s))===s;
}catch(err){return false;}}
function payload(st){var a=area(st),c={country:a.c},mn=num(st.mw_min),mx=num(st.mw_max);
if(a.states.length)c.states=a.states;
c.sectors=sectorsOf(st.sectors);c.life_cycles=pick(d.stages,st.stages);
if(mn!==null)c.mw_min=mn;if(mx!==null)c.mw_max=mx;
c.max_points=whole(st.max_points);
c.layers=layersOn(st,a);
if(c.layers.indexOf("data_centers")>=0){var ds=pick(d.dc_statuses,st.dc_statuses);if(ds.length)c.data_center_statuses=ds;var mi=num(st.dc_miles);if(mi!==null)c.data_centers_without_project_within_miles=mi;}
c.overlays=overlaysOn(st,a);
var p={form:d.form,integrity:"FAIL",criteria:c};p.integrity=check(p)?"OK":"FAIL";return p;}
function message(p,st){var c=p.criteria,parts=[],secs=c.sectors.slice();
if(secs.indexOf("Solar")>=0&&st.sectors.indexOf("Solar+Battery")>=0)secs[secs.indexOf("Solar")]="Solar (includes Solar+Battery)";
parts.push(secs.join(", "));
if(c.mw_min!==undefined&&c.mw_max!==undefined)parts.push(c.mw_min+"–"+c.mw_max+" MW");
else if(c.mw_min!==undefined)parts.push(c.mw_min+" MW and up");
else if(c.mw_max!==undefined)parts.push("up to "+c.mw_max+" MW");
else parts.push("any MW");
parts.push(c.country+(c.states?": "+c.states.join(", "):c.country===USA?" (all states)":""));
parts.push(c.life_cycles.join(", "));
var ll=c.layers.map(function(v){var o=byV(d.layers,v),q=[];
if(v==="data_centers"){if(c.data_center_statuses)q.push(c.data_center_statuses.join(", "));if(c.data_centers_without_project_within_miles!==undefined)q.push("no Leap project within "+c.data_centers_without_project_within_miles+" miles");}
return o.l+(q.length?" ("+q.join("; ")+")":"");});
parts.push("layers: "+ll.join(", ")+(c.country!==USA?" (the other layers and the overlays are US only)":""));
parts.push(c.overlays.length?"overlays: "+c.overlays.map(function(v){return byV(d.overlays,v).l;}).join(", "):"no overlays");
parts.push("up to "+fmt(c.max_points)+" points per layer");
parts.push("show the counts first, then the map and the download");
var F=String.fromCharCode(96,96,96);
return "Map projects: "+parts.join(" · ")+"\n"+F+"json\n"+JSON.stringify(p)+"\n"+F;}
function conn(attr){var m={};String(attr||"").split(";").forEach(function(p){var kv=p.split(":"),k=(kv[0]||"").trim().toLowerCase(),v=(kv[1]||"").trim().toLowerCase();if(k)m[k]=v==="on"?true:v==="off"?false:null;});
return [{k:"leap",l:"Leap",on:HAS.call(m,"leap")?m.leap:null}];}
function enterPick(items,text){var q=String(text||"").trim().toLowerCase(),hit=null;if(!q)return null;
items.forEach(function(v){if(hit===null&&v.toLowerCase()===q)hit=v;});
items.forEach(function(v){if(hit===null&&v.toLowerCase().indexOf(q)>=0)hit=v;});return hit;}
root.removeAttribute("style");root.className="lm";root.innerHTML=__HTML__;
function $(id){return document.getElementById(id);}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function key(e,f){e.onkeydown=function(ev){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();f(ev);}};}
var sel={states:[],sectors:[],stages:[],layers:d.layers_default.slice(),dc_statuses:[],overlays:d.overlays_default.slice()};
var NUMS=["lm-mw-min","lm-mw-max","lm-points","lm-dc-mi"];
function state(){return {country:$("lm-country").value,states:sel.states.slice(),sectors:sel.sectors.slice(),stages:sel.stages.slice(),mw_min:$("lm-mw-min").value,mw_max:$("lm-mw-max").value,max_points:$("lm-points").value,layers:sel.layers.slice(),dc_statuses:sel.dc_statuses.slice(),dc_miles:$("lm-dc-mi").value,overlays:sel.overlays.slice(),
bad:NUMS.some(function(id){var x=$(id);return !!(x.validity&&x.validity.badInput)&&!(id==="lm-dc-mi"&&$("lm-dc").hidden);})};}
var painters=[];
function changed(){painters.forEach(function(f){f();});var a=area(state()),ly=$("lm-lynote"),ov=$("lm-ovnote");
if(!a.us){ly.textContent="Outside the United States only Projects can be mapped: the other layers cover the US.";ov.textContent="Overlays cover the United States only.";}
else if(!a.states.length){ly.textContent="Substations need a US state: pick one to add them.";ov.textContent="Transmission lines, power plants and gas pipelines load per US state: pick a state to add them.";}
else{ly.textContent="";ov.textContent="";}
ly.hidden=!ly.textContent;ov.hidden=!ov.textContent;
$("lm-dc").hidden=layersOn(state(),a).indexOf("data_centers")<0;}
function ms(id,k,items){var box=$(id),inp=el("input","lm-msi"),pop=el("div","lm-pop"),act=-1;
inp.id=id+"-in";inp.placeholder=box.getAttribute("data-ph");inp.autocomplete="off";inp.setAttribute("role","combobox");inp.setAttribute("aria-autocomplete","list");inp.setAttribute("aria-expanded","false");inp.setAttribute("aria-controls",id+"-pop");
pop.id=id+"-pop";pop.setAttribute("role","listbox");pop.setAttribute("aria-multiselectable","true");pop.setAttribute("aria-label",box.getAttribute("data-lb"));
box.appendChild(inp);box.appendChild(pop);
function tog(v){var a=sel[k],i=a.indexOf(v);if(i<0)a.push(v);else a.splice(i,1);draw();changed();}
function choose(v){inp.value="";tog(v);open(true);if(document.activeElement!==inp)inp.focus();}
function draw(){[].slice.call(box.querySelectorAll(".lm-tag")).forEach(function(t){box.removeChild(t);});
sel[k].forEach(function(v){var t=el("span","lm-tag",v+" ×");t.setAttribute("role","button");t.setAttribute("aria-label","Remove "+v);t.tabIndex=0;t.onclick=function(ev){ev.stopPropagation();tog(v);};key(t,t.onclick);box.insertBefore(t,inp);});list();}
function rows(){return [].slice.call(pop.children);}
function mark(){var rs=rows();rs.forEach(function(r,i){r.className=i===act?"lm-opt lm-act":"lm-opt";});
if(act>=0&&rs[act]){inp.setAttribute("aria-activedescendant",rs[act].id);if(rs[act].scrollIntoView)rs[act].scrollIntoView({block:"nearest"});}else inp.removeAttribute("aria-activedescendant");}
function list(){pop.textContent="";var q=inp.value.trim().toLowerCase();
items.forEach(function(v,i){if(q&&v.toLowerCase().indexOf(q)<0)return;var r=el("div","lm-opt",v);r.id=id+"-o"+i;r.setAttribute("data-v",v);r.setAttribute("role","option");r.setAttribute("aria-selected",sel[k].indexOf(v)>=0?"true":"false");r.onmousedown=function(ev){ev.preventDefault();choose(v);};pop.appendChild(r);});act=-1;mark();}
function open(o){box.className=o?"lm-ms lm-open":"lm-ms";inp.setAttribute("aria-expanded",o?"true":"false");}
inp.onfocus=function(){open(true);list();};inp.onblur=function(){open(false);};inp.oninput=list;
inp.onkeydown=function(ev){var rs=rows();
if(ev.key==="ArrowDown"){ev.preventDefault();open(true);if(rs.length){act=(act+1)%rs.length;mark();}}
else if(ev.key==="ArrowUp"){ev.preventDefault();if(rs.length){act=act<=0?rs.length-1:act-1;mark();}}
else if(ev.key==="Enter"){ev.preventDefault();var v=act>=0&&rs[act]?rs[act].getAttribute("data-v"):enterPick(items,inp.value);if(v===null)return;choose(v);}
else if(ev.key==="Escape")inp.blur();
else if(ev.key==="Backspace"&&!inp.value&&sel[k].length)tog(sel[k][sel[k].length-1]);};
box.onmousedown=function(ev){if(ev.target===box){ev.preventDefault();inp.focus();}};draw();}
function chips(id,k,list){var box=$(id);function paint(){[].forEach.call(box.children,function(c){c.setAttribute("aria-pressed",sel[k].indexOf(c.getAttribute("data-v"))>=0?"true":"false");});}
list.forEach(function(o){var b=el("div","lm-chip",o.l);b.setAttribute("role","button");b.tabIndex=0;b.setAttribute("data-v",o.v);if(o.t){b.title=o.t;b.setAttribute("aria-label",o.l+": "+o.t);}
b.onclick=function(){var a=sel[k],i=a.indexOf(o.v);if(i<0)a.push(o.v);else a.splice(i,1);paint();changed();};key(b,b.onclick);box.appendChild(b);});paint();}
function boxes(id,k,list,ok){var box=$(id),items=[];
function paint(){var a=area(state());items.forEach(function(it){var o=it.o,can=ok(o,a);
it.e.setAttribute("aria-checked",o.fixed||(can&&sel[k].indexOf(o.v)>=0)?"true":"false");it.e.setAttribute("aria-disabled",o.fixed||!can?"true":"false");});}
list.forEach(function(o){var e=el("div","lm-ly"),tx=el("span","lm-lyx"),bx=el("span","lm-box");bx.setAttribute("aria-hidden","true");e.setAttribute("role","checkbox");e.tabIndex=0;e.setAttribute("data-v",o.v);
e.appendChild(bx);tx.appendChild(el("span","lm-lyt",o.l));tx.appendChild(el("span","lm-lyd",o.src+(o.fixed?" · always included":"")));e.appendChild(tx);
e.onclick=function(){if(e.getAttribute("aria-disabled")==="true")return;var a=sel[k],i=a.indexOf(o.v);if(i<0)a.push(o.v);else a.splice(i,1);changed();};key(e,e.onclick);box.appendChild(e);items.push({o:o,e:e});});
painters.push(paint);}
$("lm-country").value=d.country_default;
ms("lm-states","states",d.us_states);
chips("lm-sectors","sectors",d.sectors);
ms("lm-stages","stages",d.stages);
boxes("lm-layers","layers",d.layers,layerOk);
chips("lm-dc-st","dc_statuses",d.dc_statuses.map(function(v){return {v:v,l:v};}));
boxes("lm-overlays","overlays",d.overlays,overlayOk);
$("lm-points").value=String(d.max_points_default);$("lm-points").max=String(d.max_points_limit);$("lm-dc-mi").max=String(d.dc_miles_max);
$("lm-country").addEventListener("input",changed);
changed();
var conns=conn(root.getAttribute("data-connectors")),cb=$("lm-conn");cb.appendChild(el("span","lm-lb","Connector"));
conns.forEach(function(c){cb.appendChild(el("span",c.on===true?"lm-pill lm-on":"lm-pill",c.l+(c.on===true?" ✓":c.on===false?" off":" ?")));});
conns.forEach(function(c){if(c.on===false)cb.appendChild(el("div","lm-warn",c.l+" is off: turn on the "+c.l+" connector before you submit."));});
$("lm-int").textContent="form "+d.form;
var sent=false;
key($("lm-go"),function(){$("lm-go").click();});
$("lm-go").onclick=function(){if(sent)return;var st=state(),errs=validate(st),box=$("lm-errs");box.textContent="";
if(errs.length){box.textContent=errs.join(" ");return;}
var msg=message(payload(st),st);
if(typeof sendPrompt!=="function"){copy(msg);return;}
try{sendPrompt(msg);sent=true;$("lm-go").setAttribute("aria-disabled","true");$("lm-st").textContent="Sent. Claude counts the mappable points next.";}catch(err){copy(msg);}};
function copy(msg){$("lm-st").textContent="Copy this message and send it:";var pre=$("lm-copy");pre.textContent=msg;pre.hidden=false;}
}catch(err){root.removeAttribute("class");root.textContent="The Leap Map form could not start. Type your criteria in the chat.";}}
if(!document.getElementById("lm-root")&&document.readyState==="loading")document.addEventListener("DOMContentLoaded",lmInit);else lmInit();
})();
