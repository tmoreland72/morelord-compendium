const ID='morelord-compendium';
/** Personal content inspection, never registered as a Morelord Tool and never writes documents. */
export async function scanContentIntegrity({game=globalThis.game,resolveUuid=globalThis.fromUuid,inspect,assetExists,packIds,signal,onProgress=()=>{},maxDocuments=10000}={}){
 if(!game?.user?.isGM)throw Error('Only GMs can inspect personal compendium content.');
 const core=game.modules.get('morelord-core')?.api;
 if(typeof core?.sources?.isSourceAllowed!=='function'||typeof core.sources.isUuidAllowed!=='function')throw Error('Enable an updated Morelord Core to use its source filter and shared report UI. The personal content module remains independent.');
 inspect??=(await import('/modules/morelord-core/scripts/services/reference-inspection.js')).inspectReferences;
 assetExists??=async path=>{
   const url=new URL(path,document.baseURI);if(url.origin!==location.origin)return null;
   if(!/^https?:$/.test(url.protocol))return null;
   const response=await fetch(url,{method:'HEAD',credentials:'same-origin',signal});
   if(response.ok)return true;if(response.status===404)return false;return null;
 };
 const findings=[],resolved=new Map(),assets=new Map(),unverified=new Set();let documents=0,packs=0,remote=0,incomplete=false;
 const add=(group,severity,title,detail,remedy,ownerUuid)=>findings.push({group,severity,title,detail,remedy,ownerUuid});
 for(const pack of game.packs){
   if(!pack.collection.startsWith(ID+'.')||packIds&&!packIds.includes(pack.collection))continue;
   if(signal?.aborted)throw Error('Scan cancelled.');
   const group=pack.metadata?.label??pack.collection;
   if(!core.sources.isSourceAllowed(pack)){add(group,'info','Pack excluded by Configure Sources',pack.collection,'Review Configure Sources if you intend to inspect this pack. It was not loaded.');continue;}
   packs++;onProgress(`Reading ${group}…`);
   let index;try{index=await pack.getIndex({fields:['name','type']});}catch{incomplete=true;add(group,'error','Pack could not be read',pack.collection,'Restore the pack or its required content module, then scan again.');continue;}
   const entries=Array.from(index),duplicates=new Map();
   for(const entry of entries){const key=String(entry.name??'').trim().normalize('NFKC').toLocaleLowerCase()+'|'+(entry.type??'');if(!duplicates.has(key))duplicates.set(key,[]);duplicates.get(key).push(entry);}
   for(const entry of entries){
     if(signal?.aborted)throw Error('Scan cancelled.');
     if(documents>=maxDocuments){incomplete=true;break;}
     documents++;if(documents%20===0)await new Promise(resolve=>setTimeout(resolve,0));onProgress(`${group}: ${documents} documents inspected…`);
     const ownerUuid=pack.getUuid?.(entry._id)??`Compendium.${pack.collection}.${pack.documentName}.${entry._id}`;
     const matches=duplicates.get(String(entry.name??'').trim().normalize('NFKC').toLocaleLowerCase()+'|'+(entry.type??''));
     if(matches.length>1)add(group,'warning','Possible duplicate',`${entry.name}: ${matches.length} entries have this name and type in this pack.`,'Compare the entries before deciding whether any are redundant. No content is deleted.',ownerUuid);
     let data;try{const document=await pack.getDocument(entry._id);if(!document)throw Error();data=document.toObject();}catch{incomplete=true;add(group,'error','Document could not be read',entry.name,'Restore the source pack and scan again.',ownerUuid);continue;}
     const result=inspect(data);
     if(result.truncated){incomplete=true;add(group,'warning','Document inspection incomplete',entry.name,'This document exceeded the inspection limit; inspect it separately.',ownerUuid);}
     for(const {uuid,path}of result.references){
       const packId=uuid.startsWith('Compendium.')?uuid.split('.').slice(1,3).join('.'):null;
       if(packId&&!game.packs.get(packId)){add(group,'error','Missing referenced pack',`${entry.name}, ${path}: ${uuid}`,'Install or restore the referenced content, or repair this link.',ownerUuid);continue;}
       if(!core.sources.isUuidAllowed(uuid)){add(group,'info','Reference excluded by Configure Sources',`${entry.name}, ${path}: ${uuid}`,'Review Configure Sources. This reference was not loaded or treated as broken.',ownerUuid);continue;}
       if(!resolved.has(uuid)){try{resolved.set(uuid,packId&&uuid.split('.').length===3?true:Boolean(await resolveUuid(uuid)));}catch{resolved.set(uuid,null);}}
       if(resolved.get(uuid)!==true){const collection=uuid.startsWith('Compendium.')?uuid.split('.').slice(1,3).join('.'):null;
         add(group,resolved.get(uuid)===null?'warning':'error',collection&&!game.packs.get(collection)?'Missing referenced pack':resolved.get(uuid)===null?'Reference could not be checked':'Broken document reference',`${entry.name}, ${path}: ${uuid}`,'Install or restore the referenced content, or repair the link in this document.',ownerUuid);
       }
     }
     for(const {url,path}of result.assets){
       if(signal?.aborted)throw Error('Scan cancelled.');
       if(!assets.has(url)){try{assets.set(url,await assetExists(url));}catch{if(signal?.aborted)throw Error('Scan cancelled.');assets.set(url,null);}}
       const present=assets.get(url);if(present===null){remote++;if(!unverified.has(url)){unverified.add(url);add(group,'info','Asset not verified',`${entry.name}, ${path}: ${url}`,'This remote or inaccessible asset was not classified as missing. Open the source document to review it.',ownerUuid);}continue;}
       if(present===false)add(group,'error','Missing local asset',`${entry.name}, ${path}: ${url}`,'Restore the file or choose a replacement image, audio, or video asset.',ownerUuid);
     }
   }
   if(incomplete&&documents>=maxDocuments)break;
 }
 if(remote)add('Coverage','info','Assets not verified',`${remote} asset references were remote or could not be verified.`,'Check these assets in their source documents; network failures are not classified as missing files.');
 if(incomplete)add('Coverage','warning','Scan incomplete',`${documents} documents inspected; one or more limits or read errors prevented complete inspection.`,'Resolve reported read failures or inspect fewer packs with the scan API. Unchecked content is not certified.');
 return {findings,summary:`${packs} personal packs; ${documents} documents inspected. ${remote} asset references unverified.${incomplete?' Scan incomplete.':''} No documents or assets were changed.`};
}
