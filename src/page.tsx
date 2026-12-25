'use client'
import {useEffect,useState} from 'react'
const tabs=['House Details & Ground Rules','Occupancy & Signup']
import {venmoLink} from './payment'
const endpoint=typeof window!=='undefined' && window.location.hostname==='dterr.github.io'
 ? 'https://tahoe-ski-lease-2627.olivesalamander1024.chatgpt.site/stays' : '/stays'
import {weeks} from './weeks'
type Stay={name:string,arrival:number,departure:number,id?:string}
const rules=[
 ['favicon','Take extra care of the house','This is a ski lease at my manager’s house. We’re getting a below-market rate, so please treat the place with extra care and clean up after yourself.'],
 ['moon','Quiet after 9 PM','No noise after 9 PM, inside or outside. Please keep it quiet for the neighbors.'],
 ['wrench','Report anything that breaks','We’re responsible for anything we break. If something gets damaged, let me know right away.'],
 ['bulb','Keep utility use down','We pay for utilities. Turn off lights and appliances when you’re done using them.'],
 ['tub','Turn off the hot tub jets and lights','Always turn them off when you get out. Set the tub to Eco mode between uses or Sleep mode for longer breaks.']]
export default function Page(){
 const [tab,T]=useState(0),[rows,R]=useState<Stay[]>([]),[mine,M]=useState<Stay[]>([]),[msg,S]=useState(''),[busy,B]=useState(false),[loaded,L]=useState(false)
 async function refresh(){
 const res=await fetch(endpoint,{cache:'no-store'})
 if(!res.ok)throw Error()
 R(await res.json());L(true);M(JSON.parse(localStorage.tahoe27||'[]'))
 }
 useEffect(()=>{if(tab===1)refresh().catch(()=>S('Could not load signups. Please reload.'))},[tab])
 async function save(data:Partial<Stay>){
 B(true);S('')
 try{
 const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(res.status===409){S('The week is full or this name is already signed up. Check the list below.');await refresh();return}
 if(!res.ok)throw Error()
 const {id}=await res.json() as {id?:string}
 localStorage.tahoe27=JSON.stringify(data.id?mine.filter(x=>x.id!==data.id):[...mine,{...data,id}])
 if(!data.id&&data.name&&id){
 const week=weeks.find(w=>w.arrival===data.arrival)!
 const url=venmoLink(data.name,week.label,week.price)
 S('Signup saved. Review and confirm your payment in Venmo.')
 window.location.assign(url)
}
await refresh();S(data.id?'Stay removed.':'Signup saved. Confirm your payment in Venmo. You can reopen the link below.')
 }catch{S('Could not confirm the change. Reload to check the list.')}finally{B(false)}
 }
 const [day,setDay]=useState(0)
 const [hover,setHover]=useState<number|null>(null)
 const weekFor=(d:number)=>weeks.filter(w=>d>=w.arrival).length-1
 const selected=weekFor(day)
 const {arrival,departure,label,price}=weeks[selected]
 const guests=rows.filter(x=>x.arrival===arrival)
 if(arrival===7){
 const ethan=guests.findIndex(guest=>guest.name.toLowerCase()==='ethan')
 if(ethan>1)guests.splice(1,0,guests.splice(ethan,1)[0])
 }
 const dateLabel=(d:number)=>new Date(Date.UTC(2026,11,27+d)).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'})
 return <main><header><h1>Dominic Ski Lodge</h1><b>South Lake Tahoe, CA</b></header>
 <div className="dates"><img src="./snow.png" width="16" height="16" alt=""/>　Dec 27, 2026 – Jan 30, 2027　<img src="./snow.png" width="16" height="16" alt=""/></div>
 <nav>{tabs.map((x,i)=><button key={x} aria-pressed={tab===i} onClick={()=>T(i)}>{x}</button>)}</nav>
 <section><h2>{tab===0?'House Details':'Occupancy & Signup'}</h2>
 {tab===0?<><a className="snapshot" href="./house.jpg" target="_blank" rel="noopener" aria-label="View a larger photo of the house"><img src="./house.jpg" width="480" height="320" alt="The teal South Lake Tahoe A-frame among pine trees"/></a><h3>South Lake Tahoe A-frame</h3><p>The house backs onto a meadow near Bijou Community Park. Heavenly is about an 8-minute drive away and Kirkwood is about 40 minutes away in good conditions.</p>
 <p><b>Sleeping arrangements</b><br/>Up to 5 guests, 3 bedrooms and 2 bathrooms. The listing shows a king, a queen and a bunk bed. There’s also a crib.</p>
 <p><b>At the house</b><br/>Kitchen, Wi-Fi, standing desk, 120-inch projector, fenced yard and private hot tub. Parking is available on site. Garage EV charging is billed separately.</p><a href="https://www.airbnb.com/rooms/925486191639410528">See house photos and details on Airbnb</a><h2 className="details">Ground Rules</h2>{rules.map(([icon,title,info])=><article key={title}><img className="rule-icon" src={"./"+icon+".png"} width="32" height="32" alt=""/><div><strong>{title}</strong><br/>{info}</div></article>)}<aside><button onClick={()=>T(1)}>Sign up for a week</button></aside></>:
 <><div className="rate"><strong>$290 per person per week</strong> · <strong>$350 for MLK week</strong> · 5 spots each<br/><em>If you take the 5th spot, you’ll share a bed.</em></div>
 <p className="hint">Select a date to see who’s staying Sunday through Saturday. MLK week runs Jan 10–18, including Monday. The next stay runs Jan 19–23. Final checkout is Jan 30.</p>
 <div className="calendar" aria-label="December 2026 and January 2027" onPointerLeave={()=>setHover(null)}>
 {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><b key={d}>{d}</b>)}
 {Array.from({length:35},(_,d)=>{
 const week=weekFor(d)
 const active=week===selected
 return <button key={d} disabled={busy} aria-label={dateLabel(d)+', '+weeks[week].label} aria-pressed={day===d}
 className={(active?'chosen ':'')+(hover===week?'preview ':'')+(d===day?'picked':'')}
 onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(week)}}
 onClick={()=>{setDay(d);S('')}}>
 {d<5?'Dec '+(27+d):d===5?'Jan 1':d-4}</button>
 })}
 </div>
 <div role="status">{msg}</div>
 {loaded&&<div className="week" key={arrival}>
 <div className="selectedDate">Selected day · {dateLabel(day)}</div>
 <h3>{label} · ${price} per person · {guests.length===5?'Full':(5-guests.length)+' open'}</h3>
 <ol>{Array.from({length:5},(_,i)=>{
 const guest=guests[i]
 const own=guest&&mine.find(x=>x.arrival===arrival&&x.name===guest.name)
 return <li key={i}>{guest?.name||<em>Open</em>}{i===4&&<em> (shares a bed)</em>} {own&&<><a className="payment" href={venmoLink(own.name,label,price)}>Venmo ${price}</a><button disabled={busy} onClick={()=>confirm('Cancel this week?')&&save({id:own.id})}>Cancel stay</button></>}</li>
 })}</ol>
 {guests.length<5&&<form onSubmit={e=>{e.preventDefault();const form=e.currentTarget;const name=String(new FormData(form).get('guest')).trim();if(name){save({name,arrival,departure});form.reset()}}}>
 <input name="guest" aria-label={'Name for '+label} placeholder="Your name" required pattern=".*\S.*" maxLength={50}/>
 <button disabled={busy}>Sign up &amp; open Venmo</button><small>Review the ${price} payment to @dterrones in Venmo. Your name and week will be in the note.</small></form>}
 </div>
 }</>}
 </section></main>
}
