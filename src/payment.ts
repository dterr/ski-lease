export function venmoLink(name:string,week:string,amount:number){
 // Keep spaces out of the app handoff so they can't turn into literal plus signs.
 const guest = name.trim().replace(/[\s./]+/g,'-')
 const dates = week.replace(/\s*\(MLK weekend\)/,'').replace(/\s/g,'').replace('–','-')
 const note = guest+'-Ski-Lease-'+dates
 return 'https://venmo.com/dterrones?txn=pay&amount='+amount+'&note='+encodeURIComponent(note)
}
