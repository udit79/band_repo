export function upcoming(rows, now = new Date()) {
  return rows.filter(item => {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone:item.timeZone || 'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'
    }).formatToParts(now)
    const iso = ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-')
    return item.date >= iso
  }).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')))
}
export function validate(row) {
  if (!['title','city','venue'].every(k=>typeof row[k]==='string' && row[k].trim())) throw Error('Title, city and venue are required.')
  if(!/^\d{4}-\d\d-\d\d$/.test(row.date)||!Number.isFinite(Date.parse(row.date))||new Date(row.date).toISOString().slice(0,10)!==row.date)throw Error('Enter a valid YYYY-MM-DD date.')
  if(row.time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(row.time))throw Error('Use 24-hour time, for example 19:30.')
  if(row.url&&new URL(row.url).protocol!=='https:')throw Error('Use an HTTPS ticket link.')
  if(row.timeZone)new Intl.DateTimeFormat('en',{timeZone:row.timeZone})
  return row
}
