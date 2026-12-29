import {localDateKey} from './daily-message.mjs';
export function newYearMode(date = new Date()) {
 const day=localDateKey(date);
 return day==='2026-12-30'||day==='2026-12-31'?'soon':day==='2027-01-01'?'letter':null;
}

