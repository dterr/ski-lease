export function venmoLink(name:string,week:string,amount:number){
 const note = name.trim()+' - Papa Pear Ski Lease - '+week
 return 'https://venmo.com/dterrones?txn=pay&amount='+amount+'&note='+encodeURIComponent(note)
}
