(()=>{
'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const ease='cubic-bezier(.22,.75,.22,1)'
function reveal(el){
 if(!reduce.matches)el.animate([{opacity:0,transform:'translateY(13px)'},{opacity:1,transform:'none'}],{duration:470,easing:ease})
}
const menu=$('.mobile')
function toggleMenu(on){
 $('#nav').classList.toggle('open',on)
 menu.setAttribute('aria-expanded',String(on))
}
menu.onclick=()=>toggleMenu(!$('#nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('.mobile'))toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)})
const prices=[
 ['Плановое ТО',3200,'filter',90,'Заменим моторное масло и масляный фильтр. Проверим ремни, уровни жидкостей и износ тормозных колодок.'],
 ['Подвеска',2800,'spring',90,'Цена за замену одной передней стойки. Перед разборкой проверим опору, пыльник и отбойник.'],
 ['Диагностика двигателя',2500,'hero',60,'Считаем ошибки, проверим показания датчиков и измерим компрессию. Если нужна эндоскопия, согласуем её отдельно.'],
 ['Тормозная система',2100,'brake',60,'Заменим колодки на одной оси, измерим толщину дисков и проверим, свободно ли двигаются направляющие суппорта.'],
 ['Замена свечей',1800,'plug',45,'Снимем и осмотрим катушки, заменим четыре свечи зажигания и проверим работу двигателя.'],
 ['Ремонт двигателя',5500,'hero',180,'Цена за замену прокладки клапанной крышки. При других неисправностях составим смету после диагностики.']
]
const money=n=>n.toLocaleString('ru-RU')+' ₽'
const cost=i=>'от '+money(prices[i][1])
const duration=i=>({45:'45 мин',60:'1 час',90:'1 ч 30 мин',180:'3 часа'})[prices[i][3]]
function expand(button,on){
 button.setAttribute('aria-expanded',String(on))
 button.nextElementSibling.inert=!on
}
const model=$('.model')
let showing='filter'
function showModel(i){
 let name=prices[i][2]
 if(showing===name||!model.offsetWidth)return
 showing=name
 const img=new Image()
 img.src='img/'+name+'.webp';img.alt=''
 img.decode().then(()=>{
  if(showing!==name)return
  const old=model.firstElementChild
  model.replaceChildren(img)
  if(reduce.matches)return
  model.append(old)
  old.animate([{opacity:1},{opacity:0,transform:'translateY(-8%) rotate(9deg) scale(.86)'}],{duration:300,easing:ease,fill:'forwards'}).finished.then(()=>old.remove())
  img.animate([{opacity:0,transform:'translateY(12%) rotate(-12deg) scale(.8)'},{opacity:1,transform:'none'}],{duration:560,easing:ease})
 }).catch(()=>{})
}
prices.forEach(([title,price,image,minutes,description],i)=>{
 const row=document.createElement('div')
 row.className='price'
 row.innerHTML=`<button aria-controls="service-${i}">${title}<span>${cost(i)}</span><i></i></button>
 <div id="service-${i}" class="panel"><div><div class="info">
 <img src="img/${image}.webp" loading="lazy" alt=""><p>${description}</p>
 <div class="info-line"><button class="btn" data-book="${i}">Записаться</button>
 <span><svg><use href="#clock"/></svg>≈ ${duration(i)}</span></div>
 </div></div></div>`
 const btn=row.firstElementChild
 expand(btn,i===0)
 btn.onclick=()=>{
  const closed=btn.getAttribute('aria-expanded')!=='true'
  $$('.price>button').forEach(item=>expand(item,item===btn&&closed))
  if(closed)showModel(i)
 }
 $('.list').append(row)
 $('#service').add(new Option(title,String(i)))
})
const modal=$('dialog')
const dateFormat=new Intl.DateTimeFormat('ru-RU',{weekday:'long',month:'long',day:'numeric',timeZone:'Europe/Moscow'})
function updateDates(){
 const now=new Date()
 $('#date').replaceChildren()
 for(let i=1;i<=7;i++)$('#date').add(new Option(dateFormat.format(new Date(now.getTime()+i*86400000))))
}
function timeOptions(){
 const day=$('#date').selectedIndex,i=$('#service').selectedIndex
 const times=['09:00','10:30','12:00','14:00','16:30','18:00']
 $('#times').innerHTML=times.filter((t,j)=>(j+day)%3!==2).map((t,j)=>`<label><input type="radio" name="slot" value="${t}" ${!j?'checked':''}>${t}</label>`).join('')
 $('#estimate').textContent=cost(i)+' за работу · около '+({45:'45 минут',60:'часа',90:'полутора часов',180:'трёх часов'})[prices[i][3]]
}
$('#date').onchange=$('#service').onchange=timeOptions
function edit(){
 $('form').hidden=false;$('#result').hidden=true;$('#title').textContent='Запись на сервис'
}
$$('[data-book]').forEach(btn=>btn.onclick=()=>{
 edit();updateDates();$('#service').selectedIndex=Number(btn.dataset.book||0)
 timeOptions();modal.showModal();reveal(modal)
})
$('.close').onclick=()=>modal.close()
$('.edit').onclick=edit
modal.onclick=e=>{
 if(e.target!==modal)return
 const rect=modal.getBoundingClientRect()
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)modal.close()
}
function terms(items){return items.map(([title,value])=>`<div><dt>${title}</dt><dd>${value}</dd></div>`).join('')}
$('form').onsubmit=e=>{
 e.preventDefault()
 let i=$('#service').selectedIndex
 $('#title').textContent='Ваша заявка'
 $('#result dl').innerHTML=terms([['Работа',prices[i][0]],['Дата',$('#date').value],['Начало',$('#times input:checked').value],['Время в сервисе','≈ '+duration(i)],['Без запчастей',cost(i)]])
 $('form').hidden=true;$('#result').hidden=false;reveal($('#result'));$('.edit').focus()
}
const cases=[
 ['Škoda Octavia','1.6 MPI','belt','Свист при запуске','На холодном моторе свистел ремень. Сняли его и проверили ролики. Один вращался с заеданием. Заменили ролик и ремень, на следующее утро проверили запуск.',3700,5400,'2 часа','Ремень привода навесных агрегатов'],
 ['Kia Ceed','1.6','ignition','Рывки при разгоне','Сканер показал пропуски зажигания во втором цилиндре. Переставили катушку в третий, и ошибка перешла за ней. Заменили только неисправную катушку.',2900,4600,'1 час','Мастер проверяет двигатель под капотом'],
 ['Volkswagen Tiguan','2.0 TSI','maintenance','ТО перед поездкой','Заменили масло и три фильтра. Владелец просил проверить тормоза. Измерили остаток колодок и толщину дисков. Оба показателя в допуске, поэтому оставили комплект.',4800,11900,'2 ч 30 мин','Осмотр автомобиля в мастерской']
]
let selected=-1
function selectCase(index){
 const i=(index+cases.length)%cases.length
 if(selected===i)return
 selected=i
 const [car,motor,photo,title,text,labor,parts,time,alt]=cases[i]
 $('.car').textContent=car+' '+motor
 $('.case-info h3').textContent=title
 $('.case-info p').textContent=text
 $('.case-info dl').innerHTML=terms([['Работа',money(labor)],['Запчасти',money(parts)],['Срок',time]])
 $$('#case-nav button').forEach((b,j)=>b.setAttribute('aria-current',String(i===j)))
 reveal($('.case-info'))
 const img=new Image()
 img.src='img/'+photo+'.jpg';img.alt=alt
 img.decode().then(()=>{
  if(i!==selected)return
  $('.photo').replaceChildren(img)
  if(!reduce.matches)img.animate([{opacity:.5,transform:'scale(1.07)'},{opacity:1,transform:'none'}],{duration:640,easing:ease})
 }).catch(()=>{})
}
cases.forEach(([car],i)=>{
 const b=document.createElement('button')
 b.textContent=car;b.onclick=()=>selectCase(i);$('#case-nav').append(b)
})
$('#prev').onclick=()=>selectCase(selected-1);$('#next').onclick=()=>selectCase(selected+1)
selectCase(0)
let swipe
$('.case').ontouchstart=e=>swipe=e.touches[0]
$('.case').ontouchend=e=>{
 if(!swipe)return
 const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY
 if(Math.abs(dx)>55&&Math.abs(dy)<Math.abs(dx))selectCase(selected-Math.sign(dx))
 swipe=null
}
let copyTimer
$('#copy-address').onclick=async()=>{
 const text=$('.street h3').textContent
 try{
  await navigator.clipboard.writeText(text)
  $('#copied').textContent='Адрес скопирован'
 }catch{
  const range=document.createRange()
  range.selectNodeContents($('.street h3'))
  const selection=getSelection()
  selection.removeAllRanges();selection.addRange(range)
  $('#copied').textContent='Адрес выделен для копирования'
 }
 clearTimeout(copyTimer)
 copyTimer=setTimeout(()=>$('#copied').textContent='',2600)
}
const assets={parts:[],engine:[],spin:[],turn:0,running:false}
let dirty=true,readyAt=null
function load(name,priority='auto'){
 return new Promise(resolve=>{
  let im=new Image()
  im.fetchPriority=priority;im.decoding='async'
  im.onload=()=>{dirty=true;resolve(im)}
  im.onerror=()=>resolve(null)
  im.src='img/'+name+'.webp'
 })
}
// Load static poses first. Fetch contiguous sheets in playback order. Stop when motion is disabled.
let loading=false
async function motionSheets(){
 if(loading||reduce.matches||assets.running)return
 loading=true
 const queue=[]
 const queueSeries=(target,name,count)=>{
  for(let i=0;i<count;i++){
   if(!target[i])queue.push(async()=>target[i]=await load(name+i,'low'))
  }
 }
 queueSeries(assets.spin,'spin',12)
 queueSeries(assets.engine,'engine',5)
 async function worker(){while(queue.length&&!reduce.matches)await queue.shift()()}
 await Promise.all([worker(),worker(),worker()])
 assets.running=assets.engine.filter(Boolean).length===5
 loading=false
 dirty=true
}
async function preload(){
 await Promise.all(['hero','links','nut0','bolt0','washer0','bolt1','nut1','washer1'].map(async name=>assets[name]=await load(name,'high')))
 readyAt=performance.now();dirty=true
 await Promise.all(Array.from({length:5},async(_,i)=>assets.parts[i]=await load('part'+i)))
 if(reduce.matches){
  assets.spin[6]=await load('spin6')
 }else motionSheets()
}
preload()
const steps=[
 ['Приём автомобиля','Вместе с мастером осмотрите машину. Если стук или вибрация появляются только на ходу, начнём с короткой поездки.'],
 ['Диагностика и смета','Мастер покажет, что изношено. В смете отдельно укажет стоимость деталей, работ и срок готовности.'],
 ['Ремонт','Приступим после вашего согласия. Если при разборке обнаружится ещё одна неисправность, сначала позвоним.'],
 ['Выдача и гарантия','Проверим машину, покажем снятые детали и выдадим заказ-наряд. В нём указан срок гарантии по каждой работе.']
]
let step=-1,oldStep=-1,start=0,clock=0
function updateStep(i){
 if(step===i)return
 oldStep=step;step=i;start=clock
 $$('#steps button').forEach((b,j)=>expand(b,i===j))
 dirty=true
}
let requestedStep=-1
steps.forEach(([title,info],i)=>{
 const row=document.createElement('div')
 row.innerHTML=`<button aria-controls="step-${i}"><small>0${i+1}</small>${title}</button>
 <div class="panel" id="step-${i}"><div><p>${info}</p></div></div>`
 row.firstElementChild.onclick=()=>{
  requestedStep=i
  updateStep(i)
  const y=startVisit+visitLen*(i+.5)/4
  scrollTo({top:y,behavior:reduce.matches?'instant':'smooth'})
 }
 $('#steps').append(row)
})
updateStep(0)
function interrupt(){requestedStep=-1}
for(const name of ['wheel','touchstart','keydown'])addEventListener(name,interrupt,{passive:true})
const patterns=[
 ['00100','01100','10100','00100','00100','00100','11111'],
 ['01110','10001','00001','00010','00100','01000','11111'],
 ['11110','00001','00001','01110','00001','00001','11110'],
 ['10010','10010','10010','11111','00010','00010','00010'],
]
function tileBoard(ctx,size,n,prev,u,t){
 let g=ctx.canvas,cell=size/15
 ctx.clearRect(0,0,g.width,g.height)
 ctx.save();ctx.translate(g.width/2,g.height/2)
 const filled=(i,x,y)=>patterns[i]?.[y+3]?.[x+2]==='1'
 for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
  const r=Math.hypot(i,j)
  if(r>6.58)continue
  const wave=smooth((i+j+12)*.018,(i+j+12)*.018+.54,u)
  const a=sin(PI*wave),b=cos(PI*wave)
  const s=cell*.96,h=s*(.03+.97*Math.abs(b))
  const depth=cell*(.08+.29*a)
  ctx.save()
  ctx.translate(cell*(i+.15*a*i)+.034*cell*sin(t+i),cell*(j+.15*a*j)+.044*cell*cos(t+j))
  ctx.rotate(a*.18)
  let lit=filled(b>0?prev:n,i,j)
  function face(d,color){
   ctx.fillStyle=color;ctx.beginPath()
   ctx.roundRect(-s/2,-h/2+d,s,h,Math.min(s*.107,h/2));ctx.fill()
  }
  face(depth,lit?'#012397':'#b0b9cd')
  let shade=ctx.createLinearGradient(-s*.5,-h*.5,s*.4,h*.5)
  shade.addColorStop(0,lit?'#5188ff':'#ffffff');shade.addColorStop(1,lit?'#123bec':'#dfe5f2')
  face(0,shade);ctx.restore()
 }
 ctx.restore()
}
let w,h,ratio,heroLen,startVisit,visitLen,contactTop,pricesTop,workTop
const art=$('#art').getContext('2d'),poster=$('.poster'),counter=$('#counter').getContext('2d')
const sign=$('#sign').getContext('2d')
const head=$('header'),hero=$('#intro')
const navLinks=$$('#nav a')
const blocks=['lead','side','explain','note','assemble'].map(n=>$('.'+n))
function measure(){
 const stage=$('.stage')
 w=stage.offsetWidth;h=stage.offsetHeight
 ratio=Math.min(2,devicePixelRatio,2120/w,2150/h)
 for(let c of $$('canvas')){
  const cw=Math.round(c.offsetWidth*ratio),ch=Math.round(c.offsetHeight*ratio)
  if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}
 }
 heroLen=hero.offsetHeight-h
 pricesTop=$('#prices').offsetTop
 workTop=$('#work').offsetTop
 contactTop=$('#contact').offsetTop
 startVisit=$('#visit').offsetTop
 visitLen=$('#visit').offsetHeight-$('.visit-pin').offsetHeight
 const {width,height}=sign.canvas
 sign.clearRect(0,0,width,height)
 word(sign,0,0,width*.965,height*.985)
 dirty=true
}
function position(node,k,offset=-50,x=0){
 const visible=k>.01
 node.style.visibility=visible?'visible':'hidden'
 node.style.opacity=k
 node.style.transform='translate3d('+x+'px,'+offset+'%,0)'
 node.inert=!visible
}
function copy(p){
 let a=1-smooth(.06,.37,p)
 let b=smooth(.51,.89,p)*(1-smooth(1.28,1.78,p))
 let c=smooth(2.42,2.88,p)
 position(blocks[0],a,-50-(1-a)*40,-(1-a)*w*.024)
 position(blocks[1],a,-50-(1-a)*39,(1-a)*w*.023)
 position(blocks[2],b,-50+(1-b)*31)
 position(blocks[3],b,-50+(1-b)*36)
 position(blocks[4],c,-50+(1-c)*21)
}
let px=0,py=0,mx=0,my=0,progress=-1,previous=-1,previousY=-1
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){px=e.clientX/w*2-1;py=e.clientY/h*2-1}})
addEventListener('scroll',()=>dirty=true,{passive:true})
addEventListener('resize',measure)
reduce.addEventListener('change',()=>{dirty=true;motionSheets()})
new ResizeObserver(measure).observe(document.body)
new ResizeObserver(measure).observe($('#prices'))
measure()
function tick(time){
 requestAnimationFrame(tick)
 const still=reduce.matches
 const elapsed=previous===-1?.016:Math.min(.064,(time-previous)/1000)
 previous=time
 if(!dirty&&still)return
 if(!still)clock+=elapsed
 const y=Math.max(0,scrollY)
 if(previousY!==y||dirty){
  head.classList.toggle('scrolled',y>15)
  const sections=[pricesTop,workTop,startVisit,contactTop]
  let active=-1
  for(let i=0;i<4;i++)if(y+h*.34>=sections[i])active=i
  navLinks.forEach((a,j)=>a.classList.toggle('active',j===active))
  previousY=y
 }
 if(y<pricesTop){
  const target=3.05*clamp(y/heroLen)
  const old=progress
  if(progress<0)progress=target
  if(still)progress=target<.51?0:target<1.96?1:3.05
  else {
   const decay=1-Math.exp(-elapsed*(11+Math.min(12,Math.abs(target-progress)*12)))
   progress=mix(progress,target,decay)
   if(Math.abs(progress-target)<.0002)progress=target
  }
  const follow=1-Math.exp(-elapsed*5)
  mx=still?0:mix(mx,px,follow);my=still?0:mix(my,py,follow)
  if(old!==progress||dirty)copy(progress)
  if(progress<=2.62||!assets.running)assets.turn=0
  else if(!still)assets.turn=(assets.turn+elapsed*42*smooth(2.62,2.86,progress))%60
  if(readyAt!==null&&assets.hero){
   art.setTransform(ratio,0,0,ratio,0,0)
   drawArt(art,assets,w,h,clock,progress,still?1:.83+.17*smooth(0,900,time-readyAt),mx,my,still)
   poster.hidden=true
  }
 }else progress=3.05
 if(y+h>=startVisit&&y<=startVisit+visitLen+h){
  const index=Math.min(3,Math.floor(4*clamp((y-startVisit)/visitLen)))
  if(requestedStep===index)requestedStep=-1
  if(requestedStep===-1)updateStep(index)
  const u=still?1:Math.min(1,(clock-start)/.92)
  if(dirty||u<1||clock-start<=1)tileBoard(counter,Math.min(counter.canvas.width,counter.canvas.height),step,oldStep,u,clock)
 }
 dirty=false
}
requestAnimationFrame(tick)
})()
