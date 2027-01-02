import {defineConfig,loadEnv} from 'vite'
import {readFileSync} from 'node:fs'
import {validate} from './src/dates.js'

const dates = JSON.parse(readFileSync(new URL('./events.json', import.meta.url),'utf8'))
dates.forEach(validate)
// Inline the first paint on both entry pages, before the React bundle arrives.
const intro=readFileSync(new URL('./src/overture.html',import.meta.url),'utf8')
// RMS amplitudes sampled from each site's instrumental, without fetching audio on load.
const waves=JSON.parse(readFileSync(new URL('./src/waveforms.json',import.meta.url),'utf8'))
export default defineConfig(({mode})=>{
  const token=loadEnv(mode,process.cwd(),'GOOGLE_SITE_VERIFICATION').GOOGLE_SITE_VERIFICATION
  if(token&&!/^[a-zA-Z0-9_-]+$/.test(token))throw Error('Use only the Search Console verification token')
  const verification=token?'<meta name="google-site-verification" content="'+token+'">':''
  return {
  plugins:[{
    name:'adiza-overture',
    transformIndexHtml(html,ctx){
      const track=ctx.path.endsWith('events.html')?'night-sky':'courtyard'
      const [style,markup]=intro.replace('__WAVE__',JSON.stringify(waves[track])).split('<!--stage-->')
      return html.replace('</head>',verification+style+'</head>').replace('<body>','<body>'+markup)
    }
  }],
  build: {rollupOptions: {input: ['index.html', 'events.html']}}
  }
})
import {permalink} from './src/media.js'
const gallery=JSON.parse(readFileSync(new URL('./gallery.json',import.meta.url),'utf8'))
for(const entry of gallery){
 if(!entry.title || !(entry.portrait?['ph1-Photoroom','ph2','ph3','ph4'].includes(entry.portrait):/^ph[1-4]$/.test(entry.cover)))throw Error('Check gallery title and cover.')
 if(entry.instagram)permalink(entry.instagram)
}
