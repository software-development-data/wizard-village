import { BEASTS } from './pixelBeasts.js';
import { drawHDCreature } from './hdCreatures.js';
export function monsterLabelHeight(enemy) {
  const type = enemy.isBoss && enemy.name.includes('Cóc') ? 'frog' : enemy.fx;
  const heights = {slime: 40, 'flying-skull': 87, ghost: 62, wisp: 78, bat: 42,
    eyeball: 50, jellyfish: 65, snake: 34, butterfly: 45, frog: 48,
    'spirit-flame': 80, 'arcane-orb': 86};
  return (heights[type] || 62) * (enemy.isBoss ? 1.9 : 1.05);
}

export class MonsterRenderer {
 draw(ctx,enemy,time){
  const type=enemy.spriteId || (enemy.isBoss&&enemy.name.includes('Cóc')?'ha_mo':({bat:'huyet_doi',bird:'thanh_loan',butterfly:'thanh_loan','flying-skull':'loi_ung',wisp:'loi_ung',ghost:'u_ho',eyeball:'loi_ung',jellyfish:'huyet_doi','spirit-flame':'thanh_loan','arcane-orb':'loi_ung'}[enemy.fx] || ['dien_thu','da_lang','da_tru','thiet_hung','thach_te','kim_hat','hac_ngac','kiem_ho','huyet_lang','hoa_su','loi_long'][Math.abs(Math.floor(enemy.seed||0))%11]));
  drawHDCreature(ctx,enemy.x,enemy.y,type,time,enemy);
  if(enemy.slowTimer>0){ctx.save();ctx.strokeStyle='#b2f1ff99';ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(enemy.x,enemy.y-15,18,22,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
 }
}
