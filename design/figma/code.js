// Figma Design document generator. All coordinates are in design pixels.
const colors = {
  ink:'142E34', body:'476067', teal:'006957', hover:'005645', down:'003E34',
  mint:'DDF6EA', lime:'CBF680', line:'DAE4E1', paper:'FFFFFF', canvas:'F3F7F5',
  amber:'894700', sand:'FFF0D4', red:'AF303F', rose:'FDE9EA', blue:'234CB0', sky:'E7EEFF',
  dim:'C8DAD7', muted:'52696E', focus:'3463CE'
}
const icons = {
  logo:'M3 21V9L12 3L21 9V21H15V12L9 16V21Z',
  menu:'M3 6H21M3 12H17M3 18H21', close:'M5 5L19 19M19 5L5 19',
  next:'M4 12H20M13 5L20 12L13 19', back:'M20 12H4M11 5L4 12L11 19',
  search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',
  eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
  check:'M4 12L10 18L20 6',plus:'M4 12H20M12 4V20',
  building:'M2 21H22M5 21V3H15V21M15 9H20V21M9 7H11M9 11H11M9 15H11',
  file:'M5 3H14L19 8V21H5ZM14 3V8H19M9 12H15M9 16H13',
  people:'M14 7A4 4 0 1 1 6 7A4 4 0 1 1 14 7M2 21Q2 14 10 14Q18 14 18 21M17 4Q23 7 17 10M19 14Q22 15 22 20',
  wallet:'M3 7L17 3V7M3 7H21V21H3ZM21 12H15V16H21',
  bell:'M3 17Q6 15 6 9A6 6 0 0 1 18 9Q18 15 21 17ZM10 20Q12 23 14 20',
  calendar:'M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M8 15H12',
  grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',
  swoosh:'M2 12Q76 0 197 7Q139 5 44 16'
}
const box=(name,w,h,bg,r=0)=>({name,w,h,bg,r,kids:[]})
function add(p,n,x,y,to) {
  Object.assign(n,{x,y})
  if(to)n.to=to
  p.kids.push(n)
  return n
}
function group(p,name,x,y,w,h,bg,r,to){return add(p,box(name,w,h,bg,r),x,y,to)}
function label(p,str,x,y,w,size=14,weight=500,color='ink',align='LEFT'){
  const h=Math.ceil(size*1.32)*str.split('\n').length
  return add(p,{name:str.split('\n')[0],str,w,h,size,weight,color,align},x,y)
}
function icon(p,key,x,y,color='teal',s=20){
  return add(p,{name:key,path:icons[key],color,w:s,h:s},x,y)
}
function auto(p,gap=0,pad=0,axis='HORIZONTAL'){
  p.auto={gap,pad,axis}
  return p
}
function action(p,title,x,y,w,to,style='Primary',state='Default'){
  const light=style==='Outline', off=state==='Disabled'
  const bg=off?'line':light?'paper':({Hover:'hover',Pressed:'down',Error:'red'})[state]||'teal'
  const b=group(p,'Button',x,y,w,48,bg,12,to)
  b.variant=style+'/'+state
  b.stroke=state==='Focus'?'focus':light?'dim':null
  label(b,state==='Loading'?'Working…':title,0,14,w,15,600,off?'body':light?'teal':'paper','CENTER')
  return auto(b)
}
function tool(p,key,x,y,to,bg='paper'){
  const b=group(p,key+' control',x,y,44,44,bg,12,to)
  icon(b,key,12,12)
  return auto(b,0,12)
}
function brand(p,x,y,to='Home',dark=false){
  const a=group(p,'Brand',x,y,150,44,null,0,to)
  const mark=group(a,'Mark',0,4,36,36,dark?'lime':'teal',11)
  icon(mark,'logo',6,6,dark?'ink':'paper',24)
  label(a,'AMLAKI',46,7,104,22,800,dark?'paper':'ink')
  return auto(a,10)
}
function chip(p,title,x,y,fg='teal',bg='mint',w=86){
  const a=group(p,'Status',x,y,w,26,bg,13)
  label(a,title,0,5,w,12,600,fg,'CENTER')
  return auto(a)
}
function card(p,name,x,y,w,h){
  const a=group(p,name,x,y,w,h,'paper',18)
  a.stroke='line'
  return a
}
function chart(p,x,y,w,dark=false){
  const a=group(p,'Collections',x,y,w,250,dark?'ink':'paper',18)
  const fg=dark?'paper':'ink', sub=dark?'dim':'body'
  label(a,'Payments collected',20,18,w-40,16,600,fg)
  label(a,'JOD 28,450',20,46,w-40,26,700,fg)
  const bw=(w-40)/8
  for(let i=0;i<8;i++){
    const h=[42,63,48,84,65,98,83,116][i]
    const b=group(a,'Month '+i,20+bw*i,84,bw,152)
    group(b,'Volume',bw*.17,120-h,bw*.66,h,i===7?(dark?'lime':'teal'):(dark?'muted':'mint'),6)
    label(b,'Jan Feb Mar Apr May Jun Jul Aug'.split(' ')[i],0,128,bw,12,500,sub,'CENTER')
    b.delay=i*.045
  }
  return a
}
const features=[
  ['building','Properties & units','See which homes and offices are vacant.'],
  ['people','Owners & clients','Keep contact details close to each lease.'],
  ['file','Contracts','Check rental terms and important dates.'],
  ['calendar','Installments','See the next due date for each tenant.'],
  ['wallet','Payments','Review receipts and record cash payments.'],
  ['lock','Private workspaces','Give each person access to their records.']
]
function home(w){
  const m=w<1000, s=w<600, x=s?20:m?48:Math.round(w*.08), full=w-2*x
  const p=box('Home',w,2500,'paper')
  const header=group(p,'Header',0,0,w,80,'paper')
  brand(header,x,18)
  if(!m)['Features','How it works','Contact'].forEach((t,i)=>{
    const n=group(header,t,w/2-184+i*130,18,124,44,null,0,'#'+t)
    label(n,t,0,12,124,14,600,'body','CENTER')
  })
  action(header,'Sign in',w-x-(m?150:110),16,m?96:110,'Login')
  if(m)tool(header,'menu',w-x-44,18,'Explore','canvas')
  const hero=group(p,'Hero',x,m?110:158,m?full:full*.51,370)
  chip(hero,'PROPERTY MANAGEMENT',0,0,'teal','mint',190)
  const fs=s?39:m?58:64
  label(hero,'Your portfolio,',0,44,hero.w,fs,800)
  label(hero,'in one place.',0,44+fs*1.14,hero.w,fs,800,'teal')
  add(hero,{name:'Underline',path:icons.swoosh,w:fs*5.4,h:19,color:'teal'},fs*.55,46+fs*2.34)
  const y=80+fs*2.34
  label(hero,'Track rent, manage leases and see what\nneeds attention across your properties.',0,y,hero.w,s?15:19,500,'body')
  action(hero,'Get started',0,y+74,s?138:164,'Login')
  action(hero,'View dashboard',s?148:176,y+74,s?hero.w-148:186,'Dashboard','Outline')
  hero.h=y+122
  const cy=m?hero.y+hero.h+32:148
  const panel=group(p,'Sample portfolio',m?x:x+full*.55,cy,m?full:full*.45,332,'canvas',26)
  chart(panel,14,14,panel.w-28,true)
  icon(panel,'file',24,287)
  label(panel,'Lease #3507',54,287,148,14,600)
  chip(panel,'Active',panel.w-108,284)
  const sy=cy+(m?360:418)
  const stats=group(p,'Sample figures',x,sy,full,94,'mint',18)
  ;[['5,021','Properties'],['1,893','Active leases'],['3,381','Clients']].forEach(([n,t],i)=>{
    label(stats,n,i*full/3,16,full/3,s?22:28,700,'teal','CENTER')
    label(stats,t,i*full/3,56,full/3,s?12:14,500,'body','CENTER')
  })
  label(p,'Sample portfolio data',x,sy+102,full,12,500,'body','CENTER')
  let yy=sy+176
  const cols=s?1:m?2:3, cw=(full-16*(cols-1))/cols
  for(const [title,items] of [['Features',features],['How it works',[['building','01   Add your properties','Register buildings and available units.'],['file','02   Create a lease','Choose a tenant, rent and payment dates.'],['wallet','03   Track rent','Confirm payments and follow up on dues.']]]]){
    const a=group(p,title,x,yy,full,68+Math.ceil(items.length/cols)*186)
    label(a,title,0,0,full,s?28:36,700)
    items.forEach(([key,t,d],i)=>{
      const c=card(a,t,(i%cols)*(cw+16),68+Math.floor(i/cols)*186,cw,170)
      icon(c,key,20,20,'teal',26)
      label(c,t,20,58,cw-40,18,700)
      const words=d.split(' ');let lines=['']
      for(const word of words){if((lines[lines.length-1]+word).length>(cw-40)/7.6)lines.push('');lines[lines.length-1]+=word+' '}
      label(c,lines.join('\n'),20,94,cw-40,14,500,'body')
    })
    yy+=a.h+44
  }
  const end=group(p,'Contact',x,yy,full,172,'ink',20)
  label(end,'Ready to get started?',0,28,full,s?23:30,700,'paper','CENTER')
  action(end,'Sign in to your account',full/2-110,92,220,'Login','Outline')
  brand(p,x,yy+202)
  label(p,'© 2026 AMLAKI',w-x-126,yy+215,126,13,500,'body','RIGHT')
  p.h=yy+278
  return p
}
function field(p,title,value,x,y,w,key,to,state='Default'){
  const a=group(p,title,x,y,w,80)
  label(a,title,0,0,w,14,600)
  const b=group(a,'Input',0,28,w,52,'paper',12,to)
  b.stroke=({Error:'red',Focus:'focus',Hover:'teal'})[state]||'dim'
  label(b,value,14,16,w-64,15,500,'body')
  if(key)tool(b,key,w-48,4,to)
  return a
}
function login(w,name){
  const p=box(name,w,w<600?844:960,'paper'), wide=w>=1000
  if(wide){
    const a=group(p,'Welcome',0,0,w*.46,p.h,'ink')
    brand(a,64,44,'Home',true)
    label(a,'Know what’s due.\nPlan what’s next.',64,212,a.w-100,50,700,'paper')
    label(a,'127 installments due in the next 7 days',64,382,a.w-100,18,500,'lime')
    chart(a,64,468,a.w-128)
  }
  const fw=Math.min(w-40,396), a=group(p,'Sign-in form',(wide?w*.73:w/2)-fw/2,w<600?40:142,fw,640)
  const err=name==='Required', show=name==='Visible', filled=show||name==='Filled'||name==='Unchecked'
  brand(a,0,0)
  label(a,'Welcome back',0,82,fw,32,700)
  label(a,'Sign in to your property dashboard.',0,134,fw,16,500,'body')
  if(err)label(a,'Enter your username and password.',0,178,fw,14,600,'red')
  field(a,'Username',filled?'rana':'Enter your username',0,214,fw,null,'Filled',err?'Error':'Default')
  field(a,'Password',show?'DemoOnly':filled?'••••••••':'Enter your password',0,314,fw,'eye',show?'Filled':'Visible',err?'Error':'Default')
  const c=group(a,'Remember me',0,406,154,44,null,0,name==='Unchecked'?'Filled':'Unchecked')
  const mark=group(c,'Checked',0,12,20,20,name==='Unchecked'?'paper':'teal',5)
  mark.stroke='teal'
  if(name!=='Unchecked')icon(mark,'check',2,2,'paper',16)
  label(c,'Remember me',28,12,122,14,500)
  const help=group(a,'Help',fw-146,406,146,44,null,0,'Help')
  label(help,'Forgot password?',0,12,146,14,600,'teal','RIGHT')
  action(a,'Sign in',0,478,fw,filled?'Dashboard':'Required')
  label(a,'Demo only · Tap a field to use sample details.',0,552,fw,13,500,'body','CENTER')
  return p
}
const rents=[
  ['3507','Noura Ali','Jabal Amman · 3B','01 Sep 26','31 Aug 27','Active'],
  ['3506','Faisal Nasser','Dabouq · 4A','01 Oct 26','30 Sep 27','Upcoming'],
  ['3505','Sarah Salman','Shmeisani · 2A','01 Sep 26','31 Aug 27','Active'],
  ['3504','Dana Saleh','Abdoun · 5C','01 May 26','30 Apr 27','Active'],
  ['3503','Majed Omar','Khalda · 1B','01 Sep 25','31 Aug 26','Completed']
]
const nav=['Dashboard','Properties','Owners','Clients','Sale Contracts','Rental Contracts','Rental Payments','Users','About']
function sidebar(p,w){
  brand(p,22,22)
  nav.forEach((t,i)=>{
    const n=group(p,t,12,108+i*52,w-24,46,i===0?'mint':null,10,(['Dashboard','Info','Info','Info','Info','Contracts','Dues','Info','Info'])[i])
    icon(n,['grid','building','people','people','file','file','wallet','lock','logo'][i],16,13,i?'body':'teal')
    label(n,t,50,13,w-80,15,600,i?'body':'teal')
  })
  label(p,'Rana · Property owner',24,626,w-36,14,600)
  action(p,'Sign out',20,674,w-40,'Login','Outline')
}
function dashboard(w,name){
  const s=w<600, wide=w>=1000, sx=wide?244:0, pad=s?18:36, x=sx+pad, full=w-sx-2*pad
  const p=box(name,w,2000,'canvas')
  const top=group(p,'Top bar',sx,0,w-sx,80,'paper')
  if(wide)label(top,'Home    /    Dashboard',pad,30,320,15,600,'body')
  else {tool(top,'menu',pad,18,'Menu','canvas');brand(top,pad+56,18)}
  tool(top,'search',top.w-pad-96,18,'Search','canvas')
  tool(top,'bell',top.w-pad-44,18,'Alerts','canvas')
  group(top,'Unread',top.w-pad-15,27,8,8,'red',4)
  const head=group(p,'Overview',x,108,full,72)
  label(head,'04 SEP 2026    /    OWNER',0,0,full,12,700,'teal')
  label(head,'Welcome back, Rana',0,24,full,s?25:34,700)
  if(s)tool(head,'plus',full-44,18,'New','mint')
  else action(head,'+  New contract',full-178,6,178,'New')
  const cols=wide?4:2, gap=s?12:18, cw=(full-gap*(cols-1))/cols
  ;[['Properties','5,021','+3.2% this month','building'],['Active rentals','1,893','+48 this month','file'],['Active clients','3,381','+2.1% this month','people'],['Due soon','127','Next 7 days','calendar']].forEach(([t,n,trend,key],i)=>{
    const a=card(p,t,x+(i%cols)*(cw+gap),198+Math.floor(i/cols)*(126+gap),cw,126)
    if(i===3){a.bg='ink';a.to='Dues'}
    label(a,t,16,16,cw-40,s?13:15,600,i===3?'paper':'body')
    icon(a,key,cw-34,16,i===3?'lime':'teal',18)
    label(a,n,16,42,cw-24,30,700,i===3?'paper':'ink')
    label(a,trend,16,90,cw-20,12,600,i===3?'lime':'teal')
  })
  let y=198+Math.ceil(4/cols)*(126+gap)+6
  const dw=wide?full*.38:full
  const due=card(p,'Dues',wide?x+full-dw:x,y,dw,422)
  function title(a,t,to){
    label(a,t,18,20,a.w-110,17,700)
    const link=group(a,'View all',a.w-92,10,82,44,null,0,to)
    label(link,'View all',0,12,82,14,600,'teal','CENTER')
  }
  title(due,'Installments','Dues')
  ;[['Dana Saleh','01 Sep','425'],['Noura Ali','05 Sep','550'],['Sarah Salman','06 Sep','380'],['Majed Omar','08 Sep','610'],['Faisal Nasser','10 Sep','470']].forEach(([t,d,n],i)=>{
    const a=group(due,'Payment '+i,16,60+70*i,dw-32,68)
    const av=group(a,'Avatar',0,13,38,38,i?'mint':'rose',19)
    label(av,t.split(' ').map(k=>k[0]).join(''),0,10,38,13,700,i?'teal':'red','CENTER')
    label(a,t,48,10,a.w-148,14,600)
    label(a,'Due '+d,48,34,a.w-148,13,500,'body')
    label(a,n+' JOD',a.w-104,7,100,14,700,'ink','RIGHT')
    chip(a,i?'Due soon':'Overdue',a.w-84,31,i?'amber':'red',i?'sand':'rose',84)
  })
  const chartW=wide?full-dw-gap:full
  chart(p,x,wide?y:y+444,chartW)
  const occ=card(p,'Occupancy',x,y+(wide?268:716),chartW,s?232:154)
  label(occ,'Occupancy by type',18,16,chartW-36,17,700)
  ;['Residential','Commercial','Villas','Land'].forEach((t,i)=>{
    const bw=s?chartW-40:(chartW-64)/2, v=[86,71,64,38][i]
    const a=group(occ,t,20+(s?0:(i%2)*(bw+24)),54+(s?i:Math.floor(i/2))*43,bw,36)
    label(a,t,0,0,bw-42,13,500,'body')
    label(a,v+'%',bw-48,0,48,13,600,'ink','RIGHT')
    group(a,'Track',0,23,bw,6,'line',3)
    group(a,'Occupied',0,23,bw*v/100,6,'teal',3)
  })
  y+=wide?444:s?970:892
  const filtered=name==='Search', empty=name==='Empty'
  const table=card(p,'Contracts',x,y,full,empty?260:filtered?240:s?650:444)
  title(table,'Recent rental contracts','Contracts')
  const search=group(table,'Search contracts',16,62,full-32,48,'canvas',10,filtered?'Empty':empty?'Contracts':'Search')
  icon(search,'search',14,14)
  label(search,filtered?'Noura':empty?'Noor Z':'Search contracts, clients…',44,14,full-130,14,500,'body')
  if(filtered||empty)tool(search,'close',search.w-46,2,'Contracts')
  if(empty){label(table,'No matching contracts',0,138,full,16,600,'ink','CENTER');action(table,'Clear search',full/2-82,184,164,'Contracts','Outline')}
  else {
    const widths=[.11,.18,.24,.15,.15,.17]
    if(!s){
      let xx=16
      ;['Contract','Client','Property','Start date','End date','Status'].forEach((t,i)=>{
        label(table,t,xx,132,widths[i]*(full-32),12,600,'body');xx+=widths[i]*(full-32)
      })
    }
    rents.slice(0,filtered?1:5).forEach((row,i)=>{
      const a=group(table,'Lease '+row[0],16,s?122+i*104:162+i*54,full-32,s?104:54)
      group(a,'Divider',0,0,a.w,1,'line')
      if(s){
        label(a,row[1]+'  ·  #'+row[0],0,12,a.w-92,14,600)
        label(a,row[2],0,39,a.w,14,500,'body')
        label(a,row[3]+'  →  '+row[4],0,65,a.w,13,500,'body')
      } else {
        let xx=0
        row.slice(0,5).forEach((t,j)=>{label(a,j?t:'#'+t,xx,18,widths[j]*a.w,13,500);xx+=widths[j]*a.w})
      }
      const t=row[5]
      chip(a,t,s?a.w-90:a.w*.83,11,t==='Active'?'teal':t==='Upcoming'?'amber':'blue',t==='Active'?'mint':t==='Upcoming'?'sand':'sky',90)
    })
  }
  p.h=y+table.h+40
  if(wide)sidebar(group(p,'Sidebar',0,0,sx,p.h,'paper'),sx)
  if(['Search','Contracts','Empty','Dues'].includes(name)){
    const panel=name==='Dues'?due:table
    p.kids=p.kids.filter(k=>[panel,top].includes(k)||k.name==='Sidebar')
    panel.x=x;panel.y=168
    action(p,'Back to dashboard',x,98,190,'Dashboard','Outline')
    p.h=Math.max(844,panel.y+panel.h+40)
    if(wide)p.kids.find(k=>k.name==='Sidebar').h=p.h
  }
  return p
}
function extra(w,name){
  if(name==='Menu'||name==='Explore'){
    const a=box(name,w,844,'paper'),back=name==='Menu'?'Dashboard':'Home'
    if(name==='Menu')sidebar(a,w)
    else{
      brand(a,20,20)
      ;['Features','How it works','Contact','Login','Dashboard'].forEach((t,i)=>action(a,t,20,118+i*64,w-40,t,'Outline'))
    }
    tool(a,'close',w-64,20,back,'canvas')
    return a
  }
  if(['Features','How it works','Contact'].includes(name)){
    const p=home(w), part=p.kids.find(k=>k.name===name)
    p.name=name;p.kids=[part];part.y=102;p.h=Math.max(844,part.h+152)
    action(p,'Back to home',part.x,24,160,'Home','Outline')
    return p
  }
  const p=box(name,w,844,'ink'),sw=Math.min(420,w-32)
  const a=group(p,'Dialog',(w-sw)/2,w<600?436:240,sw,382,'paper',22)
  const back=name==='Help'?'Login':'Dashboard'
  tool(a,'close',sw-60,16,back,'canvas')
  icon(a,name==='Alerts'?'bell':name==='New'?'file':'lock',24,24,'teal',28)
  label(a,({Help:'Password help',New:'New contract',Alerts:'Notifications',Info:'Preview only'})[name],24,84,sw-44,24,700)
  if(name==='New'){
    field(a,'Available unit','Jabal Amman · 4C',24,136,sw-48)
    label(a,'Draft preview · No records will be saved.',24,236,sw-42,13,500,'body')
  } else label(a,({Help:'Use sample credentials in this demo.\nNo reset email will be sent.',Alerts:'Dana Saleh · Rent overdue\n425 JOD due on 01 Sep 2026\n\nNoura Ali · Rent due tomorrow\n550 JOD due on 05 Sep 2026',Info:'This destination has no screen in\nthe original preview.'})[name],24,146,sw-42,15,500,'body')
  action(a,'Close',24,306,sw-48,back)
  return p
}
const screens=['Home','Login','Required','Filled','Visible','Unchecked','Dashboard','Contracts','Search','Empty','Dues','Menu','Explore','Features','How it works','Contact','Help','New','Alerts','Info']
function screen(w,name){
  if(name==='Home')return home(w)
  if(['Login','Required','Filled','Visible','Unchecked'].includes(name))return login(w,name)
  if(['Dashboard','Contracts','Search','Empty','Dues'].includes(name))return dashboard(w,name)
  return extra(w,name)
}
const states=['Default','Hover','Pressed','Focus','Disabled','Loading','Error','Empty']
function library(){
  const p=box('Component states',2920,3120,'canvas')
  label(p,'AMLAKI  /  Components',40,32,1000,36,700)
  states.forEach((state,i)=>{
    const x=40+i*356
    label(p,state,x,112,330,18,700)
    ;['Primary','Outline'].forEach((style,j)=>action(p,'Continue',x,162+j*72,206,null,style,state))
    const text=state==='Empty'?'No records':state==='Error'?'Could not load':state==='Loading'?'Loading…':state==='Disabled'?'Unavailable':'Jabal Amman'
    field(p,'Property',text,x,328,320,'search',null,state)
    const stroke=({Hover:'teal',Pressed:'down',Focus:'focus',Error:'red'})[state]||'line'
    ;['Card','Table','Dialog','Navigation','Alert'].forEach((t,j)=>{
      const a=card(p,t,x,448+j*174,320,150)
      a.stroke=stroke
      if(state==='Disabled')a.opacity=.55
      if(state==='Pressed')a.bg='mint'
      if(t==='Navigation'){
        icon(a,'grid',18,24);label(a,'Dashboard',56,24,240,15,600)
        label(a,text,18,82,280,14,500,'body')
      }else if(t==='Table'){
        label(a,'Property',18,20,174,14,600)
        label(a,'Unit',222,20,64,14,600)
        group(a,'Divider',16,56,288,1,'line')
        label(a,text,18,78,184,14,500)
        label(a,i<4?'3B':'–',222,78,68,14,500)
      }else{
        label(a,t==='Dialog'?'Review changes':t==='Card'?'Property':'Portfolio update',18,14,280,16,600)
        label(a,text,18,46,282,14,500,state==='Error'?'red':'body')
        if(t==='Dialog')action(a,'Confirm',16,86,144,null,'Primary',state)
        else chip(a,state,18,92,state==='Error'?'red':'teal',state==='Error'?'rose':'mint')
      }
    })
  })
  p.h=1340
  return p
}
function foundations(){
  const p=box('Foundations',1200,1180,'paper')
  label(p,'AMLAKI  /  Foundations',48,42,1000,38,800)
  Object.keys(colors).forEach((key,i)=>{
    const x=48+i%5*220,y=138+Math.floor(i/5)*98
    const c=group(p,key,x,y,200,48,key,10);c.stroke='line'
    label(p,key+'  #'+colors[key],x,y+54,202,14,600)
  })
  label(p,'Inter   /   Portfolio overview',48,652,1050,48,700)
  label(p,'Display 64  ·  Title 34  ·  Section 24  ·  Body 16  ·  Label 14  ·  Caption 12',48,748,1100,20,500)
  label(p,'Space   4 / 8 / 12 / 16 / 20 / 24 / 32 / 48      Radius   6 / 12 / 18 / 26      Touch   44 minimum',48,806,1100,18,500)
  label(p,'Motion',48,898,520,30,700)
  label(p,'Tap 120 ms    /    Focus 160 ms    /    Screen 240 ms    /    Entrance 320 ms    /    Chart stagger 45 ms',48,956,1110,18,500)
  label(p,'Reduced motion   ·   Use the still frames, skip entrances and replace movement with instant state changes.',48,1018,1100,17,500,'body')
  return p
}
// Figma adapter. No browser, network access or external assets required.
const rgb=k=>{const v=parseInt(colors[k],16);return {r:(v>>16)/255,g:((v>>8)&255)/255,b:(v&255)/255}}
const font=w=>({family:'Inter',style:({500:'Medium',600:'Semi Bold',700:'Bold',800:'Extra Bold'})[w]})
const vars={},links=[],styles={},masters={}
function fill(key){
  if(!key)return []
  const paint={type:'SOLID',color:rgb(key)}
  return [figma.variables.setBoundVariableForPaint(paint,'color',vars[key])]
}
function vector(d){
  const vb=d.name==='Underline'?'200 20':'24 24'
  return figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" width="'+d.w+'" height="'+d.h+'" viewBox="0 0 '+vb+'" preserveAspectRatio="none"><path d="'+d.path+'" fill="none" stroke="#'+colors[d.color]+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(d.name==='Underline'?3:1.8)+'"/></svg>')
}
async function draw(d,parent,ctx,component=false){
  let n
  if(d.str){
    n=figma.createText()
    const id=d.size+' / '+d.weight
    if(!styles[id]){
      const s=figma.createTextStyle()
      s.name='AMLAKI/'+id;s.fontName=font(d.weight);s.fontSize=d.size;s.lineHeight={unit:'PIXELS',value:Math.ceil(d.size*1.32)}
      styles[id]=s
    }
    await n.setTextStyleIdAsync(styles[id].id)
    n.characters=d.str;n.fills=fill(d.color);n.textAutoResize='NONE'
    n.resize(d.w,d.h);n.textAlignHorizontal=d.align
  }else if(d.path)n=vector(d)
  else if(!component&&d.variant&&masters[d.variant]){
    n=masters[d.variant].createInstance()
    n.resize(d.w,d.h)
    const t=n.findOne(k=>k.type==='TEXT')
    t.characters=d.kids[0].str
  }else{
    n=component?figma.createComponent():figma.createFrame()
    n.resize(d.w,d.h);n.fills=fill(d.bg);n.cornerRadius=d.r;n.clipsContent=false
    if(d.stroke){n.strokes=fill(d.stroke);n.strokeWeight=d.stroke==='focus'?2:1;n.strokeAlign='INSIDE'}
    if(d.r>=18&&d.bg==='paper')n.effects=[{type:'DROP_SHADOW',color:{r:.05,g:.18,b:.16,a:.055},offset:{x:0,y:4},radius:16,visible:true,blendMode:'NORMAL'}]
    for(const child of d.kids)await draw(child,n,ctx)
    // Use flow layout whenever the children form a uniform stack.
    if(!d.auto && d.kids.length>=2){
      const first=d.kids[0], second=d.kids[1]
      const gap=second.y-first.y-first.h
      if(gap>=0 && d.kids.every((k,i)=>k.x===first.x && (!i || Math.abs(k.y-d.kids[i-1].y-d.kids[i-1].h-gap)<.01))){
        n.layoutMode='VERTICAL';n.primaryAxisSizingMode='FIXED';n.counterAxisSizingMode='FIXED'
        n.paddingLeft=first.x;n.paddingTop=first.y;n.itemSpacing=gap;n.resize(d.w,d.h)
      }
    }
    if(d.auto){
      n.layoutMode=d.auto.axis;n.primaryAxisSizingMode='FIXED';n.counterAxisSizingMode='FIXED'
      n.itemSpacing=d.auto.gap;n.counterAxisAlignItems='CENTER'
      n.paddingLeft=d.auto.pad;n.paddingRight=d.auto.pad
      if(d.variant)n.children[0].layoutGrow=1
    }else if(d.kids.length && n.layoutMode==='NONE'){
      n.layoutMode='VERTICAL';n.primaryAxisSizingMode='FIXED';n.counterAxisSizingMode='FIXED'
      n.children.forEach((k,i)=>{k.layoutPositioning='ABSOLUTE';k.x=d.kids[i].x;k.y=d.kids[i].y})
      n.resize(d.w,d.h)
    }
  }
  parent.appendChild(n);n.name=d.name;n.x=d.x||0;n.y=d.y||0
  if(d.opacity!==undefined)n.opacity=d.opacity
  if(ctx&&d.to)links.push([n,d.to,ctx])
  return n
}
async function connect(n,dest,trigger='ON_CLICK',kind='NAVIGATE',duration=.24){
  const trans=kind==='SCROLL_TO'?{type:'SCROLL_ANIMATE',easing:{type:'EASE_OUT'},duration:.32}:{type:'SMART_ANIMATE',easing:{type:'EASE_OUT'},duration}
  const a={type:'NODE',destinationId:dest.id,navigation:kind,transition:trans}
  await n.setReactionsAsync([{trigger:trigger==='AFTER_TIMEOUT'?{type:trigger,timeout:.08}:{type:trigger},actions:[a]}])
}
async function build(){
  await Promise.all([500,600,700,800].map(w=>figma.loadFontAsync(font(w))))
  const page=figma.currentPage.children.length?figma.createPage():figma.currentPage
  page.name='AMLAKI · Design review'
  await figma.setCurrentPageAsync(page)
  const tokens=figma.variables.createVariableCollection('AMLAKI')
  for(const key of Object.keys(colors)){
    const v=figma.variables.createVariable('Color/'+key,tokens,'COLOR')
    v.setValueForMode(tokens.defaultModeId,rgb(key));vars[key]=v
  }
  for(const [name,sizes] of [['Space',[4,8,12,16,20,24,32,48]],['Radius',[6,12,18,26]],['Motion ms',[120,160,240,320,45]]]){
    for(const size of sizes)figma.variables.createVariable(name+'/'+size,tokens,'FLOAT').setValueForMode(tokens.defaultModeId,size)
  }
  await draw(foundations(),page)
  const lib=library()
  const sets={}
  for(const d of lib.kids){
    d.x+=1360
    const n=await draw(d,page,null,!d.str)
    if(d.str)continue
    const type=d.variant?d.variant.split('/')[0]:d.name==='Property'?'Input':d.name
    if(!sets[type])sets[type]=[]
    n.name='State='+states[sets[type].length]
    sets[type].push(n)
    if(d.variant)masters[d.variant]=n
  }
  for(const type of Object.keys(sets)){
    const nodes=sets[type], set=figma.combineAsVariants(nodes,page)
    set.name='AMLAKI / '+type
    await connect(nodes[0],nodes[1],'ON_HOVER','CHANGE_TO',.16)
    await connect(nodes[1],nodes[2],'ON_PRESS','CHANGE_TO',.12)
  }
  let start
  const flows=[]
  for(const w of [390,820,1440]){
    const ctx={},base=[390,820,1440].indexOf(w)*6300+1560
    for(const [i,name] of screens.entries()){
      const d=screen(w,name),height=w===390?844:w===820?1180:960
      const viewport=figma.createFrame()
      page.appendChild(viewport);viewport.name=w+' / '+name
      viewport.resize(w,height);viewport.x=i*(w+120);viewport.y=base
      viewport.fills=fill(d.bg);viewport.clipsContent=true
      const body=await draw(d,viewport,ctx)
      if(d.h>height)viewport.overflowDirection='VERTICAL'
      ctx[name]=viewport
      if(name==='Home'){
        for(const k of body.children)ctx['#'+k.name]=k
      }
    }
    for(const [i,name] of ['Home','Login','Dashboard'].entries()){
      const target=ctx[name],entry=target.clone()
      entry.name=w+' / '+name+' entrance';entry.y=base+1500;entry.x=i*(w+120)
      const body=entry.children[0]
      // Keep identical layer names so Smart Animate can match text, rows and bars.
      function prepare(el,depth){
        if(el.name==='Volume'){
          const bottom=el.y+el.height
          el.resize(el.width,1);el.y=bottom-1
        }else if(el.name==='Occupied'||el.name==='Underline'){
          el.resize(1,el.height)
        }else if(depth===0 || el.type==='TEXT'||el.type==='INSTANCE'||el.name==='Status'){
          el.opacity=depth===0 ? .26 : .01
          if(el.layoutPositioning==='ABSOLUTE')el.y+=depth===0?12:5
        }
        if(el.type==='FRAME' && el.name!=='Underline')for(const child of el.children)prepare(child,depth+1)
      }
      for(const el of body.children)prepare(el,0)
      await connect(entry,target,'AFTER_TIMEOUT','NAVIGATE',.32)
      if(name==='Home'){
        flows.push({nodeId:entry.id,name:w+' · Start'})
        if(!start)start=entry
      }
      ctx[name]=entry
    }
  }
  for(const [n,to,ctx] of links)await connect(n,ctx[to],'ON_CLICK',to.startsWith('#')?'SCROLL_TO':'NAVIGATE')
  page.flowStartingPoints=flows
  figma.viewport.scrollAndZoomIntoView([start])
  figma.closePlugin('AMLAKI · Start the 390, 820 or 1440 prototype.')
}
if(typeof figma!=='undefined')build().catch(e=>{console.error(e);figma.closePlugin(String(e))})
