function clean(v){return String(v||"").replace(/^["']|["']$/g,"").trim()}
function langName(v){const x=String(v||"en").toLowerCase();return x==="ml"||x==="malayalam"?"മലയാളം":x==="hi"||x==="hindi"?"हिन्दी":"English"}
function addInlineMarkdown(parent,text){
 const pattern=/\*\*(.+?)\*\*|\*(.+?)\*/g;let last=0,match;
 while((match=pattern.exec(text))!==null){
  if(match.index>last)parent.append(document.createTextNode(text.slice(last,match.index)));
  const tag=match[1]!==undefined?"strong":"em";
  const node=document.createElement(tag);node.textContent=match[1]!==undefined?match[1]:match[2];parent.append(node);last=pattern.lastIndex;
 }
 if(last<text.length)parent.append(document.createTextNode(text.slice(last)));
}
async function showStory(){
 const root=document.getElementById("story");document.getElementById("year").textContent=new Date().getFullYear();
 const file=new URLSearchParams(location.search).get("file");
 if(!file||file.includes("..")||file.includes("/")){root.textContent="Story not found.";return}
 try{
  const rawUrl="https://raw.githubusercontent.com/bodhatimes1/Bodha-Times-/main/content/articles/"+encodeURIComponent(file);
  async function fetchText(url,timeoutMs=12000){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),timeoutMs);try{const res=await fetch(url,{signal:controller.signal,cache:"no-store"});if(!res.ok)throw new Error("HTTP "+res.status);return await res.text()}finally{clearTimeout(timer)}}
  let raw;
  try{raw=await fetchText(rawUrl)}catch(firstError){
   const apiUrl="https://api.github.com/repos/bodhatimes1/Bodha-Times-/contents/content/articles/"+encodeURIComponent(file)+"?ref=main";
   const apiText=await fetchText(apiUrl);const info=JSON.parse(apiText);
   if(!info.content)throw firstError;
   raw=decodeURIComponent(escape(atob(info.content.replace(/\\s/g,""))));
  }const m=raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);if(!m)throw new Error();
  const meta={};m[1].split(/\r?\n/).forEach(line=>{const x=line.match(/^([\w-]+):\s*(.*)$/);if(x)meta[x[1]]=clean(x[2])});
  if(meta.published!=="true")throw new Error();
  document.documentElement.lang=meta.language==="ml"?"ml":meta.language==="hi"?"hi":"en";
  document.title=(meta.title||"Story")+" | BodhaTimes";
  const category=document.createElement("div");category.className="story-meta";category.textContent=(meta.category||"News")+" • "+langName(meta.language);
  const title=document.createElement("h1");title.textContent=meta.title||"Untitled";
  const summary=document.createElement("p");summary.className="story-summary";summary.textContent=meta.excerpt||"";
  const date=document.createElement("div");date.className="article-date";date.textContent=[meta.author,meta.date].filter(Boolean).join(" • ");
  const body=document.createElement("div");body.className="story-body";
  m[2].trim().split(/\n\s*\n/).forEach(block=>{
   const line=block.trim();if(!line)return;
   const imageMatch=line.match(/^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/);
   if(imageMatch){const figure=document.createElement("figure");figure.className="story-figure";const img=document.createElement("img");img.src=imageMatch[2];img.alt=imageMatch[1]||"News image";img.loading="lazy";img.referrerPolicy="no-referrer";img.style.width="100%";img.style.height="auto";img.style.borderRadius="10px";figure.append(img);if(imageMatch[1]){const caption=document.createElement("figcaption");caption.textContent=imageMatch[1];figure.append(caption)}body.append(figure);return;}
   const isHeading=line.startsWith("## ");
   const isBullet=/^[-*]\s+/m.test(line);
   const el=document.createElement(isHeading?"h2":"p");
   let text=line.replace(/^##\s+/,"").replace(/^[-*]\s+/gm,"").replace(/\n/g," ");
   addInlineMarkdown(el,text);body.append(el);
  });
  root.replaceChildren(category,title,summary,date,body);
  if(meta.source_url){const source=document.createElement("p");source.className="story-source";const a=document.createElement("a");a.href=meta.source_url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Reference source: "+(meta.source_name||"Official source");source.append(a);root.append(source)}
 }catch(e){root.textContent="വാർത്ത ഇപ്പോൾ ലോഡ് ചെയ്യാൻ കഴിയുന്നില്ല. ദയവായി പേജ് refresh ചെയ്ത് വീണ്ടും ശ്രമിക്കുക. (Story could not be loaded.)"}
}
showStory();