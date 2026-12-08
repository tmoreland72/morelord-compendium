import {assert} from '/modules/morelord-core/scripts/testing/in-game.js';
import {captureFindingsReport} from '/modules/morelord-core/scripts/testing/integration-health.js';
export async function verifyContentIntegrity({onRendered=async()=>{}}={}){
 assert(game.world.id==='dev1'&&game.user.isGM,'Dev1 GM required.');
 const core=game.modules.get('morelord-core').api;
 const wait=async(read,label)=>{for(let i=0;i<1800;i++){if(read())return;await new Promise(resolve=>setTimeout(resolve,40));}throw Error('Timed out: '+label);};
 let personal;
 try{
   const module=game.modules.get('morelord-compendium');assert(module?.active&&module.api.integrity?.scan,'Personal Compendium API is available separately.');
   assert(game.settings.menus.get('morelord-compendium.contentIntegrity')?.restricted,'Personal scan has its own GM-only menu.');
   const packs=[...game.packs].filter(pack=>pack.collection.startsWith('morelord-compendium.')&&core.sources.isSourceAllowed(pack));
   let pack;for(const candidate of packs.sort((a,b)=>Number(!a.collection.endsWith('macros-1'))-Number(!b.collection.endsWith('macros-1')))){const index=await candidate.getIndex();if(index.size){pack=candidate;break;}}
   assert(pack,'An allowed personal pack with content is available.');
   const index=await pack.getIndex();const first=index.contents?.[0]??[...index][0];const before=JSON.stringify((await pack.getDocument(first._id)).toObject());
   personal=await core.ui.openFindingsReport({id:'graypes-compendium-integrity',title:'Graypes Compendium — Content Integrity',description:'Representative Dev1 content inspection; limited to two actual personal documents.',scan:options=>module.api.integrity.scan({...options,packIds:[pack.collection],maxDocuments:2})});
   await wait(()=>personal.started&&!personal.busy,'personal content scan');
   assert(personal.summary.includes('personal packs')&&!personal.summary.includes('inspection did not complete'),'The personal scanner reads actual pack documents.');
   assert(JSON.stringify((await pack.getDocument(first._id)).toObject())===before,'Personal content inspection changes no document data.');
   const affected=personal.findings.findIndex(f=>f.ownerUuid);
   if(affected>=0){const owner=await fromUuid(personal.findings[affected].ownerUuid);personal.element.querySelector(`[data-action="open"][data-index="${affected}"]`).click();await wait(()=>owner.sheet.rendered,'affected entry sheet opens');await owner.sheet.close();}
   await captureFindingsReport(personal,'personal-content-integrity',onRendered);
   await personal.close();personal=null;

 }finally{await personal?.close();}
}
