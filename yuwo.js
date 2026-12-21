'use strict';
const $ = s => document.querySelector(s);
const dialog = $('dialog'), panel = $('#panel');
const stories = [
  {
    name:'职业发展', title:'要不要离开这份稳定的工作？',
    event:'我拿到了一份新工作邀请，周五前要回复。现在的工作能准时下班，可我已经一年没接触新项目了。',
    pull:'我想学新东西，也很在意每周能有几个晚上留给家人。新工作一定要经常加班吗？这点我还没问过。',
    paths:'留下来，争取轮岗，进度不确定。跳槽，能接触新项目，但要重新适应节奏。还有一个走法，先了解两边真实的安排。',
    decision:'我决定先补信息。周三前，问问未来的同事上个月有几次临时加班，也问主管轮岗最快能在什么时候开始。',
    look:'聊过才知道，忙的时候我能接受晚一点下班，最怕的是计划随时会变。下次看机会，我会多问一句，工作时间能提前多久确定？'
  },
  {
    name:'亲密关系', title:'我们准备好搬到一起住了吗？',
    event:'还有两个月租约到期，伴侣提议一起租房。我很期待一起吃晚饭，可想到每天回家都有人，又有些犹豫。',
    pull:'我想和对方分享日常，也需要独处来恢复精力。我担心对方会觉得我在疏远，但我们还没聊过。',
    paths:'分开住，独处容易，见面却要花时间通勤。直接合租能省房租，但分配空间可能会起摩擦。也可以先一起过两个完整的周末。',
    decision:'我想暂缓签约。这周告诉对方我需要安静的晚上，商量试住安排。两个周末后，再看看彼此的感受。',
    look:'第二个周末我们各自看书，后来一起做饭，感觉很舒服。我开始明白，独处对我来说可以是同一个房间里的互不打扰。'
  },
  {
    name:'生活节奏', title:'难得的周末，留给自己还是家人？',
    event:'连续出差三周，周日终于有了空。我想一个人去骑车，也很想和爸妈一起吃顿饭。往返他们家要两小时。',
    pull:'我需要一段不用看表的时间，也希望跟家人好好聊聊。我怕把两件事都排进去，一天下来还是在赶路。',
    paths:'全天骑车，能彻底放松，却要把见面推到下周。整天回家，能多陪陪爸妈。也可以把见面地点换到中间，留半天给自己。',
    decision:'我选第三种，接受少骑一段路。今晚问爸妈愿不愿意在河边吃午饭，下午不再安排别的事。',
    look:'午饭后我们沿河散步，比平时聊得还久。下次我想留住的是一段不用赶着去下一站的时间，未必需要空出整天。'
  }
];
const labels = ['眼前的事','内心的拉扯','可能的走法','我的判断','下一步'];
const modes = ['作出选择','先了解或试试','暂缓决定'];
const fields = {
  subject:['这次要决定什么？','比如，要不要搬到离公司更近的地方？'],
  event:['最近发生了什么？','写下触发这次选择的一件事。'],
  limit:['时间、预算或其他现实限制','比如，租约月底到期，房租最多多花五百元。'],
  need:['我想得到或保留的是…','比如，早晨不用赶路的从容。'],
  other:['同时，我也在意…','比如，和熟悉的邻居一起吃晚饭。'],
  unknown:['哪些担心还需要确认？','比如，搬走就一定会和朋友疏远吗？'],
  rule:['这次我最想守住的条件','比如，每周还能和朋友见一次面。'],
  decision:['我现在的想法','写下你的倾向、想试的事，或暂缓的条件。'],
  why:['这样考虑的理由','哪一点更重要？有什么代价是你愿意承担的？'],
  act:['可以先做的一件小事','比如，问问朋友能否固定一天一起吃饭。'],
  when:['什么时候做，或等什么条件出现？','比如，周五下班后，或等新房租金确定。'],
  revisit:['何时回看，想观察什么？','比如，一周后看看省下来的时间用在了哪里。'],
  actual:['实际发生了什么？','如果没能行动，也可以写下遇到的阻碍。'],
  lesson:['哪些想法变了，哪些还适用？','给下一次面临类似选择的自己留句话。']
};
const key = 'yuwo.single.v1';
function fresh(){
  return {step:1, data:Object.fromEntries(Object.keys(fields).map(k=>[k,''])), paths:[['',''],['','']], mode:-1};
}
function recover(){
  try {
    const x = JSON.parse(localStorage.getItem(key));
    const valid = s=>typeof s==='string' && s.length<=1200;
    if(x && Number.isInteger(x.step) && x.step>=1 && x.step<=7 &&
       [-1,0,1,2].includes(x.mode) && Object.keys(fields).every(k=>valid(x.data[k])) &&
       Array.isArray(x.paths) && x.paths.length>=2 && x.paths.length<=5 &&
       x.paths.every(p=>Array.isArray(p)&&p.length===2&&p.every(valid))) return x;
  } catch {}
  return null;
}
let saved = recover(), state = saved || fresh(), confirmation = '';
const hasContent = ()=>state.step!==1 || Object.values(state.data).some(Boolean) || state.paths.flat().some(Boolean) || state.mode!==-1;
function starts(){
  document.querySelectorAll('.start').forEach(el=>el.textContent=state.step>=6?'回看我的探索':hasContent()?'继续我的探索':'开始一次探索');
}
starts();
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const action = (name,label,style='text')=>'<button type="button" class="'+style+'" data-do="'+name+'">'+label+'</button>';
function menu(open){
  $('#navigation').classList.toggle('open',open);
  $('#toggle').setAttribute('aria-expanded',String(open));
}
function shell(label,content){
  panel.innerHTML='<div class="toolbar"><span>'+label+'</span>'+action('close','<svg class="ico" aria-hidden="true"><use href="#close"/></svg><span class="sr">关闭</span>','close')+'</div><div class="inside">'+content+'</div>';
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  $('#heading').focus({preventScroll:true});
}
function title(t){return '<h2 id="heading" tabindex="-1">'+esc(t)+'</h2>'}
function showStory(i){
  const s=stories[i];
  const items=[['两边都很重要',s.pull],['还有哪些走法？',s.paths],['我想先这样做',s.decision],['后来，我发现…',s.look]];
  shell('虚构示例 · '+s.name, '<div class="storyart '+['','peach','mint'][i]+'">'+title(s.title)+'</div><p class="intro">'+s.event+'</p>'+
    items.map(([h,p])=>'<section class="part"><h3>'+h+'</h3><p>'+p+'</p></section>').join('')+
    '<div class="row">'+action('close','返回页面')+action('own',hasContent()?'回到我的探索':'梳理我自己的事','btn primary')+'</div>');
}
function field(k, optional=false){
  let [name,hint]=fields[k];
  if(k==='act'&&state.mode===2){name='暂缓期间，先留意什么？';hint='可以先不行动，写下想等到的变化。'}
  if(k==='decision')name=['我决定怎样做？','我想先确认或尝试什么？','什么条件下再考虑？'][state.mode]||name;
  return '<label>'+name+(optional?' <small>选填</small>':'')+
    '<textarea rows="'+(k==='subject'?1:2)+'" data-field="'+k+'" maxlength="1200" placeholder="'+hint+'" '+(optional?'':'required')+'>'+esc(state.data[k])+'</textarea></label>';
}
function note(text){return '<div class="callout">'+esc(text)+'</div>'}
function paths(){
  return state.paths.map(([name,cost],i)=>'<fieldset><legend>走法 '+(i+1)+'</legend>'+
    '<label>可以怎么做？<input required data-path="'+i+'" data-part="0" maxlength="220" value="'+esc(name)+'" placeholder="'+['先维持现状','试试一个改变','有没有两全一点的做法？'][i%3]+'"></label>'+
    '<label>能保留什么，又要付出什么？<textarea required rows="2" maxlength="1200" data-path="'+i+'" data-part="1" placeholder="写下你在意的得失，也可以标记还不知道的部分。">'+esc(cost)+'</textarea></label>'+
    (state.paths.length>2?action('remove-'+i,'移除这个走法'):'')+'</fieldset>').join('')+
    (state.paths.length<5?action('add','＋ 再添一个走法'):'');
}
function body(){
  const d=state.data;
  switch(state.step){
    case 1:return title('最近，什么事让你拿不定主意？')+'<p class="intro">只讲一件事就好。内容在本页处理，不必写真实姓名。</p>'+field('subject')+field('event')+field('limit',true);
    case 2:return title('让你左右为难的是什么？')+note(d.subject)+field('need')+field('other')+field('unknown',true)+field('rule',true);
    case 3:return title('眼前有哪几种走法？')+note('我想保留的　'+d.need+'\n我也在意的　'+d.other+(d.rule?'\n我想守住的　'+d.rule:''))+
      '<p class="intro">回头看看这两件事。除了二选一，还能否缩小范围、分开做，或先试一次？</p>'+paths();
    case 4:return title('此刻，你想怎么选？')+
      note((d.rule?'我想守住的　'+d.rule+'\n':'')+state.paths.map(([n,c])=>n+' · '+c).join('\n')+(d.unknown?'\n待确认　'+d.unknown:''))+
      '<div class="modes">'+modes.map((m,i)=>'<label><input required type="radio" name="mode" value="'+i+'" '+(state.mode===i?'checked':'')+'>'+m+'</label>').join('')+'</div><div id="decision">'+field('decision')+'</div>'+field('why');
    case 5:return title('接下来，先做什么？')+note(modes[state.mode]+' · '+d.decision)+field('act')+field('when')+field('revisit',true)+'<p class="note">回看时间只用于记录，不会发送提醒。</p>';
    case 6:return title(d.subject)+'<p class="intro">这张选择卡按你的原话整理，你可以随时修改。</p>'+sections().map(([k,v])=>'<section class="part"><h3>'+k+'</h3><p>'+esc(v)+'</p></section>').join('')+
      '<div class="row">'+action('edit','重新编辑')+action('export','下载文本','btn soft')+action('review',d.actual?'修改回看':'写下回看','btn primary')+'</div>';
    case 7:return title('试过之后，感觉如何？')+note(d.decision+'\n'+d.act+(d.revisit?'\n'+d.revisit:''))+field('actual')+field('lesson',true);
  }
}
function sections(){
  const d=state.data;
  return [['发生的事',d.event],['现实限制',d.limit],['我在意的两件事',d.need+'\n'+d.other],['还需确认',d.unknown],['想守住的条件',d.rule],
    ['可能的走法',state.paths.map(([n,c],i)=>(i+1)+'. '+n+'\n'+c).join('\n\n')],[modes[state.mode],d.decision],['我的理由',d.why],
    ['下一步',d.act+'\n'+d.when],['想回看的事',d.revisit],['实际发生的事',d.actual],['留给下次的自己',d.lesson]].filter(([,v])=>v.trim());
}
function render(){
  starts();
  const n=state.step;
  if(confirmation){
    const saving=confirmation==='save';
    shell('我的探索',title(saving?'保存到当前浏览器？':'清空这次探索？')+
      '<p class="intro">'+(saving?'仅保留一份，覆盖之前在这里保存的记录。内容未加密，共用设备上的其他人可能看到。每次修改后需再次手动保存。':'将清除本页内容和当前浏览器里保存的这份记录，无法撤销。已下载的文本不受影响。')+'</p><div class="row">'+action('cancel','取消')+action('confirm',saving?'确认保存':'确认清空','btn primary')+'</div>');
    return;
  }
  let label=n<=5?'我的探索　'+n+' / 5　·　'+labels[n-1]:n===6?'我的选择卡':'我的回看';
  let form='<form autocomplete="off" novalidate>'+body()+'<p class="error" role="alert"></p>';
  if(n!==6)form+='<div class="row">'+action(n===1?'close':'prev',n===1?'暂时退出':n===7?'返回选择卡':'上一步')+'<button type="submit" class="btn primary">'+(n===5?'整理成选择卡':n===7?'更新选择卡':'下一步')+'</button></div>';
  shell(label,form+'</form><div class="local"><div>'+action('save','保存到本机')+action('reset','清空记录')+'</div><span role="status" id="status"></span></div>');
  statusText();
}
function statusText(){
  $('#status').textContent=saved?(JSON.stringify(state)===JSON.stringify(saved)?'已保存到当前浏览器。':'改动尚未保存，请手动更新本机记录。'):'未保存，刷新或关闭页面后内容可能丢失。';
}
panel.addEventListener('input',e=>{
  const t=e.target, a=t.dataset;
  if(a.field) state.data[a.field]=t.value;
  if(a.path!==undefined) state.paths[a.path][a.part]=t.value;
  if(t.name==='mode'){state.mode=Number(t.value);$('#decision').innerHTML=field('decision')}
  t.removeAttribute('aria-invalid');$('.error').textContent='';statusText();starts();
});
panel.addEventListener('submit',e=>{
  e.preventDefault();
  const invalid=[...panel.querySelectorAll('[required]')].find(t=>t.type==='radio'?state.mode===-1:!t.value.trim());
  if(invalid){
    $('.error').textContent=invalid.type==='radio'?'选择一种你目前倾向的方式。':'请先填写标出的内容，简短的一句话就好。';
    invalid.setAttribute('aria-invalid','true');invalid.focus();return;
  }
  state.step=state.step===7?6:state.step+1;render();
});
function download(){
  const output=['于我 · 我的选择卡',state.data.subject,...sections().map(pair=>pair.join('\n'))].join('\n\n');
  const a=document.createElement('a');
  a.download='于我-我的选择卡.txt';
  a.href=URL.createObjectURL(new Blob([output],{type:'text/plain;charset=utf-8'}));
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');
  if(b?.id==='toggle'){menu(!$('#navigation').classList.contains('open'));return;}
  menu(false);
  if(!b)return;
  if(b.dataset.story!==undefined){showStory(Number(b.dataset.story));return;}
  const op=b.dataset.do;
  if(!op)return;
  if(op==='close'){dialog.close();return;}
  if(op==='export'){download();return;}
  if(op==='own'||op==='cancel')confirmation='';
  if(op==='prev')state.step--;
  if(op==='edit')state.step=1;
  if(op==='review')state.step=7;
  if(op==='add')state.paths.push(['','']);
  if(op.startsWith('remove-'))state.paths.splice(Number(op.slice(7)),1);
  if(op==='reset'||op==='save')confirmation=op;
  if(op==='confirm'){
    let failed=false;
    try{
      if(confirmation==='save'){
        const copy=JSON.stringify(state);localStorage.setItem(key,copy);saved=JSON.parse(copy);
      }else{localStorage.removeItem(key);state=fresh();saved=null;}
    }catch{failed=true}
    confirmation='';render();
    if(failed)$('#status').textContent='浏览器无法操作本机存储。请检查权限或在完成后下载文本。';
    return;
  }
  render();
  if(op==='add')panel.querySelector('fieldset:last-of-type input').focus();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
dialog.addEventListener('close',()=>{confirmation='';starts();panel.replaceChildren()});
