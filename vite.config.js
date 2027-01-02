import {defineConfig} from 'vite'
import {readFileSync} from 'node:fs'
import {validate} from './src/dates.js'

const dates = JSON.parse(readFileSync(new URL('./events.json', import.meta.url),'utf8'))
dates.forEach(validate)
export default defineConfig({
  build: {rollupOptions: {input: ['index.html', 'events.html']}}
})
import {permalink} from './src/media.js'
const gallery=JSON.parse(readFileSync(new URL('./gallery.json',import.meta.url),'utf8'))
for(const entry of gallery){
 if(!entry.title || !(entry.portrait?['ph1-Photoroom','ph2','ph3','ph4'].includes(entry.portrait):/^ph[1-4]$/.test(entry.cover)))throw Error('Check gallery title and cover.')
 if(entry.instagram)permalink(entry.instagram)
}
