import {validate} from './dates.js'
export const defaultSheet='https://docs.google.com/spreadsheets/d/1MsrOw1g3MO7t_UXSmWWqwnGzVX0Qft-bx5WYdo2LZ2w/gviz/tq?tqx=out:json&gid=0'
const cellText = cell => String(cell?.f ?? cell?.v ?? '').trim()
const parts = cell => String(cell?.v ?? '').match(/^Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+),(\d+))?\)$/)
const pad = n => String(n).padStart(2, '0')
const dateValue = cell => { const p = parts(cell); return p ? `${p[1]}-${pad(Number(p[2])+1)}-${pad(p[3])}` : cellText(cell) }
const timeValue = cell => { const p = parts(cell); return p && p[4] !== undefined ? `${pad(p[4])}:${pad(p[5])}` : cellText(cell) }
const ticket = value => { try { const u = new URL(value); return u.protocol === 'https:' && !/(^|\.)geeksforgeeks\.org$/i.test(u.hostname) ? u.href : '' } catch { return '' } }
export function parseSheet(body) {
    const match = body.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);?\s*$/)
    if (!match) throw new Error('Invalid sheet response')
        const data = JSON.parse(match[1])
    if (data.status !== 'ok' || !data.table) { throw new Error('Sheet unavailable') }
    const cols = data.table.cols.map(c => String(c.label || '').trim().toLowerCase())
    const required = ['title','date','time','venue','city','status','ticket url','details']
    if (!required.every(name => cols.includes(name))) { throw new Error('Missing sheet columns') }
    const at = (row, name) => row.c[cols.indexOf(name)]
    return data.table.rows.filter(row => row.c.some(c => c && String(c.v ?? '').trim())).map(row => {
        const status = cellText(at(row, 'status'))
        return validate({
            title: cellText(at(row, 'title')),
            date: dateValue(at(row, 'date')),
            time: timeValue(at(row, 'time')),
            venue: cellText(at(row, 'venue')),
            city: cellText(at(row, 'city')),
            status,
            details: cellText(at(row, 'details')),
            url: ticket(cellText(at(row, 'ticket url')))
        })
    }).filter(row => !['cancelled','canceled'].includes(row.status.toLowerCase()))
}
let cached, cachedURL, until = 0
export async function sheetEvents(url) {
    if (cached && cachedURL === url && Date.now() < until) { return cached }
    // Otherwise Google can interpret the header as data when there are no shows.
    const source = new URL(url)
    source.searchParams.set('headers', '1')
    const response = await fetch(source, {signal:AbortSignal.timeout(8000)})
    if (!response.ok) { throw new Error('Sheet request failed') }
    const body = await response.text()
    if (body.length > 1000000) { throw new Error('Sheet too large') }
    const rows = parseSheet(body)
    cached = rows; cachedURL = url; until = Date.now() + 60000
    return rows
}
