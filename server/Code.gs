const range=n=>Array.from({length:n},(_,i)=>i),roles=['Judge 1','Judge 2','Judge 3','Basics','Desk','Admin','Parent'],skills=['Passing','Hitting','Serving','Setting'],lens=[5,3,10,1],judges=[1,2,3],key='twistersPractice3',fields=["Player's First Name", "Player's Last Name", "Player's Birthdate", "Player's Current School", "Dominant Hand", "Height in Inches", "What previous volleyball experience does the player have?", "If the player has previously played, what positions have they played?", "Parent 1's First and Last Name", "Parent 1's Phone Number", "Parent 2's First and Last Name", "Parent 2's Phone Number", "Which phone should be contacted with texts or calls about Twisters?", "Parent Email", "Is there anything else that the club should be aware of?", "Player's Gender","Grade","Emergency Contact","Relationship to Player","Emergency Contact's Phone"]
const empty=(season=2028)=>({players:[],season,msg:'Thank you for cheering on our athletes!'})

const keys=(n,r)=>range(lens[n]).map(i=>['p'+r,'h'+r,'s','t'][n]+i),misses=['Short','Out Side','Out Back'],vals=(p,n,r)=>keys(n,r).map(x=>n===2&&misses.includes(p[x])?0:p[x]??null),count=a=>a.filter(x=>x!=null).length,sum=a=>a.reduce((s,x)=>s+(x||0),0),all=(p,r)=>skills.flatMap((_,n)=>vals(p,n,r)),score=(p,r)=>count(all(p,r))===19?sum(all(p,r)):null,avg=p=>judges.every(r=>score(p,r)!=null)?+(sum(judges.map(r=>score(p,r)))/3).toFixed(2):null
function hasJump(p){return String(p.jump??'').trim()!==''}
const divisionOf=p=>Number(p.division??Math.floor(Number(p.id)/100))
function gymDay(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function metrics(d){const filter=d.monitorFilter||'all',day=gymDay(),ages=Array.isArray(filter)?filter:filter.ages,players=d.players.filter(p=>(!(filter==='today'||filter.today)||p.day===day)&&(!ages||ages.includes(divisionOf(p))));let n=players.length,a=[0,0,0,0],c=[0,0,0,0];for(let p of players)for(let k of range(4)){let z=(k<2?judges:[1]).flatMap(r=>vals(p,k,r));a[k]+=count(z);c[k]+=count(z)===z.length}return {n,a,c,filter}}
const options={4:['Left','Right','Other'],6:['None','At home/park','At elementary school','At middle school','At high school','Twisters Local League','Other Local League','Twisters Travel Team','Other Travel Team'],7:['Setter','Hitter','Back Row','Middle Blocker','Other'],12:['Parent 1','Parent 2','Both','Other'],15:['Female','Male','Other']}
function add(d,v){if(!Array.isArray(v)||v.length!==20||v.some((x,i)=>typeof x!=='string'||x.length>([6,7,14].includes(i)?3000:500)||!x.trim()&&![7,10,11,14].includes(i))||!/^\S+@\S+\.\S+$/.test(v[13])||!/^\d{4}-\d\d-\d\d$/.test(v[2])||!/^\d{1,2}(\.\d{1,2})?$/.test(v[5])||Number(v[5])<1||!/^(Right|Left|Other — .+)$/.test(v[4])||!/^(Parent 1|Parent 2|Both|Other — .+)$/.test(v[12])||new Date(v[2]).toISOString().slice(0,10)!==v[2])throw Error('Check the registration fields.')
if(!v[6].split(', ').every(x=>options[6].includes(x))||v[7]&&!v[7].split(', ').every(x=>options[7].includes(x))||!options[15].includes(v[15])||v[6].includes('None')&&(v[6]!=='None'||v[7]))throw Error('Check the player and volleyball selections.')
if(['Both','Parent 2'].includes(v[12])&&!v[11])throw Error('Enter a Parent 2 phone number for this contact preference.')
for(let i of [9,11,19])if(v[i]&&!/^1?\d{10}$/.test(v[i].replace(/[ ().+-]/g,'')))throw Error('Please enter a 10-digit phone number for '+fields[i]+'.')
if([8,10].some(i=>v[i].toLowerCase()===v[17].toLowerCase()))throw Error('Please enter an emergency contact different from the parents.')
let div=d.season-Number(v[2].slice(0,4))-(v[2].slice(5)>='07-01'?1:0)
if(div<0)throw Error('This birthdate is after the selected season. Please check the date or ask the desk.')
let name=v[0]+' '+v[1];if(d.players.some(p=>p.name.toLowerCase()===name.toLowerCase()&&p.v?.[2]===v[2]))throw Error('Please check with the desk before registering again.')
let id=Number(div+String(1+d.players.filter(p=>(p.division??Math.floor(p.id/100))===div).length).padStart(2,'0'));while(d.players.some(p=>p.id===id))id++;d.players.push({day:gymDay(),id,name,v,height:v[5],paid:false,division:div});return id}
function rows(d){return [['Number','Name','Paid','Judge 1','Judge 2','Judge 3','Average','Height','Jump',...judges.flatMap(r=>[...keys(0,r),...keys(1,r),r+'flag0',r+'flag1',r+'flag2',r+'note']),...keys(2,1),'t0','Overhand','Underhand','Basics technique','Basics coachability','Basics effort','Basics notes',...range(10).map(i=>'Serve '+(i+1)+' type'),...range(10).map(i=>'Serve '+(i+1)+' miss')],...d.players.map(p=>[p.id,p.name,!!p.paid,...judges.map(r=>score(p,r)),avg(p),p.height,hasJump(p)&&Number.isFinite(Number(p.jump))?Number(p.jump):p.jump,...judges.flatMap(r=>[...vals(p,0,r),...vals(p,1,r),...range(3).map(i=>!!p[r+'flag'+i]),p[r+'note']]),...vals(p,2,1),p.t0,...range(3).map(i=>!!p['bflag'+i]||(i<2&&range(10).some(t=>p['style'+t]===['Overhand','Underhand'][i]))),!!p.bCoach,!!p.bEffort,p.bnote,...range(10).map(i=>p['style'+i]||''),...keys(2,1).map(x=>misses.includes(p[x])?p[x]:'')])]}
const years=range(26).map(i=>2027+i),yearLabel=y=>(y-1)+'–'+y
function chooseYear(state,y){
 if(!years.includes(y))throw Error('Invalid season')
 if(y===state.season)return state
 const {archive={},...current}=state
 const next=archive[y]||empty(y)
 archive[current.season]=current
 delete archive[y]
 return {...next,players:next.players||[],archive}
}

function view(d,r){
if(r==='Admin'){const {archive,...active}=d;return {...active,metrics:metrics(d)}}
let players=d.players.map(({id,v,name,paid,height,day,...p})=>r==='Desk'?{id,name,paid}:r==='Basics'?{id,height,division:p.division,...Object.fromEntries(Object.entries(p).filter(([x])=>/^(s\d|style\d|bflag[012]|bCoach|bEffort|bnote|jump)$/.test(x)))}:{id,height,...p})
return r==='Parent'?{open:!!d.open,players:[],metrics:metrics(d),msg:d.msg,season:d.season}:{players,season:d.season}
}
function edit(d,r,{msg,i,x,v,hand,monitorFilter}){
if(monitorFilter!==undefined){
 if(r!=='Admin')throw Error('Access denied')
 if(['all','today'].includes(monitorFilter)){d.monitorFilter=monitorFilter;return}
 const ages=Array.isArray(monitorFilter)?monitorFilter:monitorFilter?.today===true?monitorFilter.ages:null
 if(!Array.isArray(ages)||!ages.length||ages.length>150||!ages.every(n=>Number.isInteger(n)&&n>=0&&n<=2052))throw Error('Invalid monitor filter')
 const unique=[...new Set(ages)].sort((a,b)=>a-b)
 d.monitorFilter=Array.isArray(monitorFilter)?unique:{today:true,ages:unique};return
}
if(r==='Admin'&&typeof msg==='string'&&msg.length<=120){d.msg=msg;return}
let p=d.players.find(p=>p.id===i),n=roles.indexOf(r)+1
let allowed=(r==='Desk'||r==='Admin')&&x==='paid'&&typeof v==='boolean'
if(r==='Basics'||n>=1&&n<=3){
let b=r==='Basics',prefix=b?'b':n,ks=b?[2]:n===3?[0,1,3]:[0,1]
allowed=ks.some(k=>keys(k,n).includes(x))&&(v===null||b&&misses.includes(v)||Number.isInteger(v)&&v>=(b?0:1)&&v<=(b?2:10))||(b?['bflag2','bCoach','bEffort'].includes(x):range(3).some(a=>x===prefix+'flag'+a))&&typeof v==='boolean'||x===prefix+'note'&&typeof v==='string'&&v.length<2000||b&&x==='jump'&&typeof v==='string'&&/^(?:[0-9]|[12][0-9]|30)?$/.test(v)}
if(!allowed||!p)throw Error('Access denied or invalid entry')
if(hand!==undefined){
 if(r!=='Basics'||!keys(2,1).includes(x)||![null,'Overhand','Underhand'].includes(hand))throw Error('Invalid serve type')
 p['style'+x.slice(1)]=v===null?null:hand
}
p[x]=v}
const props=()=>PropertiesService.getScriptProperties()
const project='twisters-tryout-central'
const key_='FIREBASE_WEB_KEY'
function db_(path,value){
 const options={method:value===undefined?'get':'put',headers:{Authorization:'Bearer '+ScriptApp.getOAuthToken()},muteHttpExceptions:true}
 if(value!==undefined){options.contentType='application/json';options.payload=JSON.stringify(value)}
 const res=UrlFetchApp.fetch('https://twisters-tryout-central-default-rtdb.firebaseio.com/'+path+'.json',options)
 if(res.getResponseCode()!==200)throw Error('Database unavailable')
 return JSON.parse(res.getContentText())
}
function initialize(){
 if(!props().getProperty('SETUP'))props().setProperty('SETUP',Utilities.getUuid()+Utilities.getUuid())
 db_('config')
}
function account_(token){
 if(!token)return {role:'Parent'}
 const r=UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+key_,{method:'post',contentType:'application/json',payload:JSON.stringify({idToken:token}),muteHttpExceptions:true})
 if(r.getResponseCode()!==200)throw Error('Session expired')
 const u=JSON.parse(r.getContentText()).users[0]
 const claims=JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(token.split('.')[1])).getDataAsString())
 if(u.disabled||claims.aud!==project||claims.iss!=='https://securetoken.google.com/'+project||claims.sub!==u.localId||claims.exp<=Date.now()/1000||!/^[A-Za-z0-9_-]{1,128}$/.test(u.localId))throw Error('Session expired')
 const entry=db_('users/'+u.localId)
 return {role:entry?.role||'Parent',uid:u.localId,user:u.email?.split('@')[0]}
}
function saveReport_(d){
 const name='SHEET_'+d.season
 let id=props().getProperty(name)
 if(!id){let book=SpreadsheetApp.create('Twisters '+yearLabel(d.season));book.getSheets()[0].setName('Scores');book.insertSheet('Registration');id=book.getId();props().setProperty(name,id)}
 const book=SpreadsheetApp.openById(id)
 function tab(title,list){
 const sh=book.getSheetByName(title),cols=list[0].length
 if(sh.getMaxColumns()<cols)sh.insertColumnsAfter(sh.getMaxColumns(),cols-sh.getMaxColumns())
 sh.clearContents()
 sh.getRange(1,1,list.length,cols).setValues(list.map(row=>row.map(x=>typeof x==='string'&&/^\s*[=+@-]/.test(x)?"'"+x:x??'')))
 sh.setFrozenRows(1);sh.getRange(1,1,1,cols).setBackground('#08212b').setFontColor('#22e4dc')
 }
 tab('Scores',rows(d));tab('Registration',[['Number',...fields],...d.players.map(p=>[p.id,...p.v])])
 return {url:book.getUrl()}
}
function reply_(x){return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON)}
function doPost(e){
 let lock
 try{
 if(e.contentLength>40000)throw Error('Too large')
 const b=JSON.parse(e.postData.contents),a=b.action
 if(a==='config')return reply_({apiKey:key_,projectId:project})
 if(a==='read'&&!b.token){
 const cached=CacheService.getScriptCache().get('public')
 if(cached)return reply_(JSON.parse(cached))
 }
 if(!['read','export'].includes(a)){lock=LockService.getScriptLock();lock.waitLock(18000)}
 const actor=account_(b.token),r=actor.role
 if(a==='provision'){
 const target=account_(b.target)
 if(!target.uid||target.role!=='Parent'||!target.user||!/^[-a-z0-9_]{3,32}$/.test(target.user))throw Error('Invalid account')
 if(b.role==='Admin'){
 if(!b.setup||props().getProperty('SETUP')!==b.setup||db_('users'))throw Error('Denied')
 }else if(r!=='Admin'||!roles.slice(0,5).includes(b.role))throw Error('Denied')
 db_('users/'+target.uid,{role:b.role,user:target.user})
 if(b.role==='Admin')props().deleteProperty('SETUP')
 return reply_({ok:true})
 }
 if(a==='disable'&&r==='Admin'&&/^[A-Za-z0-9_-]{1,128}$/.test(b.uid)&&b.uid!==actor.uid){
 if(db_('users/'+b.uid)?.role==='Admin')throw Error('Denied')
 db_('users/'+b.uid,{role:'Disabled'});return reply_({ok:true})
 }
 if(b.token&&(!roles.includes(r)||r==='Parent'))return reply_({error:'Staff access required',denied:true})
 const season=db_('config/season')||2028
 if(a==='season'&&r==='Admin'&&years.includes(b.year)&&b.season===season){
 db_('config/season',b.year);CacheService.getScriptCache().remove('public');return reply_({ok:true})
 }
 const root='seasons/'+season
 const d=db_(root)||empty(season)
 d.season=season;d.players=d.players||[]
 if(a==='read'){
 const response={role:r,d:view(d,r)}
 if(r==='Admin')response.d.staff=db_('users')||{}
 if(r==='Parent')CacheService.getScriptCache().put('public',JSON.stringify(response),6)
 return reply_(response)
 }
 if(b.season!==season)throw Error('Season changed')
 if(a==='export'&&r==='Admin')return reply_(saveReport_(d))
 if(a==='register'){
 if(!d.open)return reply_({error:'Registration is closed.'})
 let id
 try{id=add(d,b.v)}catch(err){return reply_({error:'Please check the form or ask the desk about a possible duplicate.'})}
 db_(root+'/players/'+(d.players.length-1),d.players[d.players.length-1]);CacheService.getScriptCache().remove('public')
 return reply_({id})
 }
 if(a==='open'&&r==='Admin'&&typeof b.open==='boolean'){d.open=b.open}
 else if(a==='edit'&&r!=='Parent'){edit(d,r,b)}
 else throw Error('Denied')
 if(a==='open'||b.monitorFilter!==undefined||typeof b.msg==='string'){
 const field=a==='open'?'open':b.monitorFilter!==undefined?'monitorFilter':'msg'
 db_(root+'/'+field,d[field])
 }else{
 const index=d.players.findIndex(p=>p.id===b.i)
 if(index<0)throw Error('Invalid player')
 db_(root+'/players/'+index,d.players[index])
 }
 CacheService.getScriptCache().remove('public')
 return reply_({ok:true})
 }catch(err){return reply_({error:'Request unsuccessful. Check access and connection.'})}
 finally{if(lock&&lock.hasLock())lock.releaseLock()}
}
