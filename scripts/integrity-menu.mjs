import {scanContentIntegrity} from './content-integrity.mjs';
const {ApplicationV2}=foundry.applications.api;
class PersonalIntegrityMenu extends ApplicationV2{
 async render(){
   if(!game.user?.isGM)throw Error('Only GMs can inspect this personal compendium.');
   const open=game.modules.get('morelord-core')?.api?.ui?.openFindingsReport;
   if(typeof open!=='function'){ui.notifications.warn('Enable an updated Morelord Core for the shared inspection UI.');return this;}
   return open({id:'graypes-compendium-integrity',title:'Graypes Compendium — Content Integrity',description:'Read-only inspection of this personal collection. Source restrictions are respected; remote assets may remain unverified.',scan:scanContentIntegrity});
 }
}
Hooks.once('init',()=>game.settings.registerMenu('morelord-compendium','contentIntegrity',{name:'Content Integrity',label:'Inspect Personal Content',hint:'Inspect this personal collection for broken links, missing local assets, and duplicate candidates. Uses Morelord Core’s shared report UI when available.',icon:'fa-solid fa-magnifying-glass',restricted:true,type:PersonalIntegrityMenu}));
export {scanContentIntegrity};
