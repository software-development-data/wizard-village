import {installSkillArtwork} from './skillArtwork.js';
const paths={
 basic:'M7 14V8h3V5h3v1h3v2h3v3h2v6l-5 5H9l-4-5v-5h2m3-4v6m3-7v7m3-5v5',
 fireball:'M13 2c2 5 7 7 7 12a8 8 0 0 1-16 0c0-4 3-7 5-9-1 5 2 6 3 7 2-3 0-6 1-10Z',
 icelance:'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M8 4l4 4 4-4M8 20l4-4 4 4',
 lightning:'m14 2-9 12h7l-2 8 10-13h-7l1-7Z',
 clones:'M5 5h10v14H5V5Zm4-3h10v14M8 9h4M8 13h4',
 dash:'M3 9h8M2 14h6M7 19h5m2-16 5 4-6 6 4 5-4 5m-2-13 3 3-4 5',
 meteor:'M20 2 9 13m5-11L5 11m17-4-7 7M12 17a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
 blackhole:'M20 12a8 8 0 1 1-8-8m6 6a5 5 0 1 1-6-3m3 5a3 3 0 1 1-3-2',
 awaken:'m12 2 3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1 3-6Z',
 stats:'M4 20V10h4v10m4 0V4h4v16m4 0V7h3v13',
 farm:'M12 22V10M12 15C2 15 2 4 2 4c10 0 10 11 10 11Zm0-5S12 2 22 2c0 0 0 10-10 10',
 map:'m2 5 6-3 8 3 6-3v17l-6 3-8-3-6 3V5Zm6-3v17m8-14v17',
 pets:'M7 13c0-3 3-5 5-5s5 2 5 5c5 5 2 10-2 8l-3-1-3 1c-4 2-7-3-2-8ZM3 4v4m5-6v4m8-4v4m5-2v4',
 market:'M3 9h18l-2-6H5L3 9Zm1 0v12h16V9M8 21v-7h8v7',
 forge:'m3 21 13-13m-4-5 5-2 6 6-2 5-9-9Z',
 jewels:'m3 8 4-5h10l4 5-9 14L3 8Zm0 0h18M7 3l5 19 5-19',
 disciple:'M7 7a5 5 0 1 0 10 0 5 5 0 0 0-10 0ZM3 22v-3a9 9 0 0 1 18 0v3',
 reset:'M4 8a9 9 0 1 1-1 9M4 2v6h6',
 jump:'M12 22V3m-7 7 7-7 7 7',
 potion:'M9 2h6m-5 0v7L5 18c-1 3 2 4 7 4s8-1 7-4l-5-9V2M7 16h10',
 interact:'M4 2h12v20H4V2Zm7 10h1m6-4 4 4-4 4m-3-4h7',
 mount:'M3 18c-2-6 2-9 7-9l2-6 7 2 3 7-6 2-3-2-5 4v6m9-9v9',
 auto:'M4 5h16v14H4V5Zm4 4h1m6 0h1m-8 6h8M12 1v4',
 fusion:'m5 4 7 7 7-7M5 20l7-7 7 7M2 12h20',
 gold:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-3 5h6m-6 10h6m-3-10v10',
 diamond:'m2 7 5-5h10l5 5-10 15L2 7Zm0 0h20M7 2l5 20 5-20',
 lotus:'M12 20C1 17 3 8 3 8c6 1 9 8 9 12Zm0 0C23 17 21 8 21 8c-6 1-9 8-9 12Zm0-2C4 10 12 2 12 2s8 8 0 16Z',
 hat:'m2 19 10-3 10 3-10 3-10-3Zm4-2 4-13 4 5 4 8',
 none:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM5 5l14 14',
};
export function icon(name,cls='ui-icon'){return `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]||paths.lotus}"/></svg>`;}
export function installIcons(){
 document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon)+`<span>${el.textContent.trim()}</span>`;});
 for(const key of ['basic','fireball','icelance','lightning','clones','dash','meteor','blackhole','awaken']){const b=document.getElementById('skill-btn-'+key);if(b){const old=b.querySelector('.sk-ico');if(old)old.outerHTML=icon(key,'sk-ico');}}
 installSkillArtwork();
}