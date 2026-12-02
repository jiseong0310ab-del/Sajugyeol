import {elementBalance} from '/v2/saju-core.mjs';
const form=document.getElementById('zh-chart'), result=document.getElementById('zh-result'), error=document.getElementById('zh-error');
const fields=form.elements, stems='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
const $=id=>document.getElementById(id);
function clear(){result.hidden=true;error.textContent='';}
function sync(){fields.hour.disabled=fields.minute.disabled=fields.unknown.checked;$('zh-zone-custom').hidden=fields.zone.value!=='other';fields.customZone.required=fields.zone.value==='other';}
form.addEventListener('input',e=>{clear();if(e.target!==fields.fold){$('zh-fold').hidden=true;fields.fold.value='0';}sync();});
function tile(label,value){const box=document.createElement('div'),name=document.createElement('span'),data=document.createElement('strong');name.textContent=label;data.textContent=value;box.append(name,data);return box;}
form.addEventListener('submit',event=>{event.preventDefault();clear();try{
 const n=k=>Number(fields[k].value),zone=fields.zone.value==='other'?fields.customZone.value.trim():fields.zone.value;
 const chart=window.SajuGlobal.calculate({y:n('year'),m:n('month'),d:n('day'),h:n('hour'),mi:n('minute'),unknownHour:fields.unknown.checked,zone,longitude:null,fold:n('fold'),method:'clock'});
 if(chart.civilAmbiguous&&$('zh-fold').hidden&&!fields.unknown.checked){$('zh-fold').hidden=false;error.textContent='出生时刻在夏令时切换时出现两次，请选择对应时刻后重新排盘。';return;}
 $('zh-pillars').replaceChildren(...[['year','年柱'],['month','月柱'],['day','日柱'],['hour','时柱']].map(([key,label])=>tile(label,chart[key]?stems[chart[key].s]+branches[chart[key].b]:'未知')));
 const balance=elementBalance(chart);$('zh-elements').replaceChildren(...['木','火','土','金','水'].map((label,i)=>tile(label,String(balance.counts[i]))));
 $('zh-note').textContent='日主：'+stems[chart.day.s]+'。'+(fields.unknown.checked?'未提供出生时刻，故不计算时柱。':'')+(chart.nearBoundary?'出生时间接近节气或日期交界，不同流派的排盘可能有所不同。':'');
 result.hidden=false;
 }catch(e){error.textContent='无法计算，请检查出生日期、时刻与时区。不存在的当地时间无法使用。';}});sync();
