const role=/^(?:\d+(?:\.\d+)*\.?\s+)?(?:cargo\s*(?:n[º°.]?\s*)?)?(\d{1,3})\s*[:–—-]\s*((?:perito|analista|técnico|auditor|agente|assistente|delegado|engenheiro|professor|especialista|médico)\b.*)/i;
const common=/^(?:\d+(?:\.\d+)*\.?\s+)?conhecimentos (?:gerais|básicos)\b/i;
const specific=/^(?:\d+(?:\.\d+)*\.?\s+)?conhecimentos específicos\s*:?$/i;
const subject=/^(?:\d+(?:\.\d+)*\.?\s+)?([A-ZÀ-Ý][^.:：;!?]{2,90})[:：]\s*(.*)$/u;
const bare=/^(?:\d+(?:\.\d+)*\.?\s+)?(?:LÍNGUA PORTUGUESA|PORTUGUÊS|INFORMÁTICA|RACIOCÍNIO LÓGICO|DIREITO [A-ZÀ-Ý ]+|MATEMÁTICA|LEGISLAÇÃO [A-ZÀ-Ý ]+)$/;
export function readRoles(raw){
 let page=1, lines=[];
 for(let s of raw.split(/[\n\f]/)){
   s=s.replace(/\s+/g,' ').trim();
   if(/^\[INICIO PAGINA /.test(s)){page=Number(s.match(/\d+/)[0]);continue}
   if(/^\d{1,3}$/.test(s)){lines.push({s,page});continue}
   if(s&&!/^\d+$/.test(s))lines.push({s,page});
 }
 let start=lines.findIndex(x=>/^(?:\d+(?:\.\d+)*\.? )?(?:conteúdo programático|dos objetos de avaliação|programa das provas)$/i.test(x.s));
 if(start>=0)lines=lines.slice(start+1);
 let generals=[],roles=new Map(),active=null;
 for(let i=0;i<lines.length;i++){
   let {s,page}=lines[i];
   if(/^\d{1,3}$/.test(s)){
     if(!/^(perito|analista|técnico|auditor)\b/i.test(lines[i+1]?.s||''))continue;
     s+=' – '+lines[++i].s;
   }
   let m=s.match(role);
   if(/^ANEXO [IVX0-9]+\b/i.test(s)){active=null;continue}
   if(common.test(s)){
     active={ids:[],body:[],page};generals.push(active);
     let head=s;
     if(/para .*cargo/i.test(s)){
       while(i+1<lines.length&&!subject.test(lines[i+1].s)&&!bare.test(lines[i+1].s)&&!specific.test(lines[i+1].s)&&head.length<3000)head+=' '+lines[++i].s;
       active.ids=Array.from(head.matchAll(/\b(\d{1,3})\s*[–—-]/g),x=>+x[1]);
     }
     continue;
   }
   if(specific.test(s)){active=null;continue}
   if(m){
     let title=m[2];
     while(i+1<lines.length&&title.length<200&&!role.test(lines[i+1].s)&&
       (/(?:\b(?:de|da|do|em|especialidade|área|natureza)|[–—-])$/i.test(title)||/^(?:[–—-]|área\b|especialidade\b|criminalística\b|criminal\b)/i.test(lines[i+1].s))){
       title+=' '+lines[++i].s;
     }
     if(/\b(de|da|do|em)$/i.test(title)||title.length>220){active=null;continue}
     active={cargo:m[1]+' – '+title,body:[],page};
     roles.set(+m[1],active);continue;
   }
   if(active)active.body.push(s);
 }
 return Array.from(roles,([id,r])=>{
   let g=generals.filter(x=>!x.ids.length||x.ids.includes(id));
   return {...r,blocks:[...g.map(x=>({kind:'GERAIS',text:x.body.join('\n')})),{kind:'ESPECÍFICOS',text:r.body.join('\n')}],body:[...g.flatMap(x=>x.body),...r.body].join('\n')};
 });
}
export function outline(section){
 const out=[];
 for(const b of section.blocks||[{text:section.body,kind:'OBJETIVA'}]){
   let current;
   for(const line of b.text.split('\n')){
     let m=line.trim().match(subject);
     if((m&&!/^NBR\b/.test(m[1])&&(!current||/[.!?)]$/.test(current.content.trim())||m[1]===m[1].toUpperCase()))||bare.test(line)){
       current={area:m?m[1]:line,content:m?m[2]:'',kind:b.kind};out.push(current);
     }else if(line.trim()){
       if(!current){current={area:'Conhecimentos '+b.kind.toLowerCase(),content:'',kind:b.kind};out.push(current)}
       current.content+=' '+line.trim();
     }
   }
 }
 return out.filter(x=>x.content.trim()).map(x=>x.kind+' | '+x.area+' | '+x.content.trim()).join('\n');
}
export async function scan(doc,n){
 const page=await doc.getPage(n),viewport=page.getViewport({scale:2});
 const canvas=document.createElement('canvas');
 canvas.width=viewport.width;canvas.height=viewport.height;
 await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
 if(!window.Tesseract)await new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
   script.onload=resolve;script.onerror=()=>reject(Error('OCR indisponível'));document.head.append(script);
 });
 return (await window.Tesseract.recognize(canvas,'por')).data.text;
}
