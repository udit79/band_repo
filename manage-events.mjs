import {createInterface} from 'node:readline/promises'
import {readFile,writeFile,rename} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {validate} from './src/dates.js'
const file=new URL('./events.json',import.meta.url)
const data=JSON.parse(await readFile(file,'utf8'))
const cli=createInterface({input:process.stdin,output:process.stdout})
const ask=async(label,prior='')=>{
 const answer=(await cli.question(label+(prior?' ['+prior+']':'')+' > ')).trim()
 return answer==='-'?'':answer||prior
}
try{
 console.log('Adiza Band • Public dates')
 data.forEach((item,i)=>console.log(i+1,item.date,item.title,item.city))
 const command=await ask('Add, edit or remove? (Enter to cancel)')
 const action=command.toLowerCase()
 if(!['add','edit','remove'].includes(action))process.exit(0)
 let index=data.length
 if(action!=='add'){
   index=Number(await ask('Show number'))-1
   if(!data[index])throw Error('No such show.')
 }
 if(action==='remove')data.splice(index,1)
 else{
   console.log('Press Enter to keep a value or type - to clear an optional field.')
   const old=data[index]||{}
   const row={}
   for(const [key,label] of Object.entries({title:'Show title',date:'Date YYYY-MM-DD',time:'Start HH:MM, optional',timeZone:'Venue time zone',venue:'Venue',city:'City',url:'Ticket URL, optional'})){
     row[key]=await ask(label,old[key]||(key==='timeZone'?'Asia/Kolkata':''))
   }
   data[index]=validate(row)
   console.log(row)
 }
 if((await ask('Save and rebuild the site? Type yes')).toLowerCase()==='yes'){
   const tmp=new URL('./events.json.tmp',import.meta.url)
   await writeFile(tmp,JSON.stringify(data,null,2)+'\n')
   await rename(tmp,file)
   console.log('Saved events.json')
   execFileSync(process.execPath,['node_modules/vite/bin/vite.js','build'],{stdio:'inherit'})
 }
}catch(e){console.error(e.message);process.exitCode=1}finally{cli.close()}
