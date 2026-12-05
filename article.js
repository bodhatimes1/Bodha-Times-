function clean(v){return String(v||"").replace(/^["']|["']$/g,"").trim()}
function langName(v){const x=String(v||"en").toLowerCase();return x==="ml"||x==="malayalam"?"മലയാളം":x==="hi"||x==="hindi"?"हिन्दी":"English"}
function addInlineMarkdown(parent,text){
 const pattern=/\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;let last=0,match;
 while((match=pattern.exec(text))!==null){
  if(match.index>last)parent.append(document.createTextNode(text.slice(last,match.index)));
  if(match[3]){const a=document.createElement("a");a.href=match[4];a.target="_blank";a.rel="noopener noreferrer";a.textContent=match[3];parent.append(a)}
  else{const node=document.createElement(match[1]!==undefined?"strong":"em");node.textContent=match[1]!==undefined?match[1]:match[2];parent.append(node)}
  last=pattern.lastIndex;
 }
 if(last<text.length)parent.append(document.createTextNode(text.slice(last)));
}
function addShareTools(root,meta,minutes){
 const tools=document.createElement("div");tools.className="story-tools";
 const reading=document.createElement("span");reading.className="reading-time";reading.textContent=minutes+" min read";
 const share=document.createElement("button");share.type="button";share.className="share-story";share.textContent="Share story";
 share.addEventListener("click",async()=>{
  const data={title:meta.title||"BodhaTimes",text:meta.excerpt||meta.title||"Read on BodhaTimes",url:location.href};
  try{if(navigator.share)await navigator.share(data);else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(location.href);share.textContent="Link copied"}else{window.prompt("Copy this story link:",location.href)}}catch(error){}
 });
 tools.append(reading,share);root.append(tools);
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
   const info=JSON.parse(await fetchText(apiUrl));if(!info.content)throw firstError;
   raw=decodeURIComponent(escape(atob(info.content.replace(/\\s/g,""))));
  }
  const m=raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);if(!m)throw new Error("Invalid article");
  const meta={};m[1].split(/\r?\n/).forEach(line=>{const x=line.match(/^([\w-]+):\s*(.*)$/);if(x)meta[x[1]]=clean(x[2])});
  if(meta.published!=="true")throw new Error("Unpublished article");
  document.documentElement.lang=meta.language==="ml"?"ml":meta.language==="hi"?"hi":"en";
  document.title=(meta.title||"Story")+" | BodhaTimes";
  const category=document.createElement("div");category.className="story-meta";category.textContent=(meta.category||"News")+" • "+langName(meta.language);
  const title=document.createElement("h1");title.textContent=meta.title||"Untitled";
  const summary=document.createElement("p");summary.className="story-summary";summary.textContent=meta.excerpt||"";
  const date=document.createElement("div");date.className="article-date";date.textContent=[meta.author,meta.date].filter(Boolean).join(" • ");
  const body=document.createElement("div");body.className="story-body";
  const blocks=m[2].trim().split(/\n\s*\n/);
  const wordCount=m[2].replace(/!\[[^\]]*\]\([^)]*\)/g," ").trim().split(/\s+/).filter(Boolean).length;
  const minutes=Math.max(1,Math.ceil(wordCount/200));
  blocks.forEach(block=>{
   const line=block.trim();if(!line)return;
   const imageMatch=line.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/);
   if(imageMatch){const figure=document.createElement("figure");figure.className="story-figure";const img=document.createElement("img");img.src=imageMatch[2];img.alt=imageMatch[1]||"News image";img.loading="lazy";img.referrerPolicy="no-referrer";img.onerror=()=>{figure.remove()};figure.append(img);if(imageMatch[1]){const caption=document.createElement("figcaption");caption.textContent=imageMatch[1];figure.append(caption)}body.append(figure);return}
   if(line.startsWith("## ")){const h=document.createElement("h2");addInlineMarkdown(h,line.slice(3));body.append(h);return}
   if(line.startsWith("> ")){const q=document.createElement("blockquote");addInlineMarkdown(q,line.replace(/^>\s?/gm," "));body.append(q);return}
   if(/^[-*]\s+/m.test(line)){const ul=document.createElement("ul");line.split("\n").filter(x=>/^[-*]\s+/.test(x)).forEach(item=>{const li=document.createElement("li");addInlineMarkdown(li,item.replace(/^[-*]\s+/,""));ul.append(li)});body.append(ul);return}
   const p=document.createElement("p");addInlineMarkdown(p,line.replace(/\n/g," "));body.append(p);
  });
  root.replaceChildren(category,title,summary,date);addShareTools(root,meta,minutes);root.append(body);
  if(meta.source_url){const source=document.createElement("p");source.className="story-source";const a=document.createElement("a");a.href=meta.source_url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Reference source: "+(meta.source_name||"Official source");source.append(a);root.append(source)}
 }catch(e){root.textContent="വാർത്ത ഇപ്പോൾ ലോഡ് ചെയ്യാൻ കഴിയുന്നില്ല. ദയവായി പേജ് refresh ചെയ്ത് വീണ്ടും ശ്രമിക്കുക. (Story could not be loaded.)"}
}
showStory();