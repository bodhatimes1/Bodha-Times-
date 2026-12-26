const copy={en:{latest:"Latest",india:"India",world:"World",kerala:"Kerala",technology:"Technology",business:"Business",explainer:"Explainers",independent:"INDEPENDENT • INFORMATIVE • MULTILINGUAL",heroTitle:"Understand the world beyond the headlines.",heroText:"News, context and ideas that help you make sense of what matters.",explore:"Explore stories",latestStories:"Latest stories",curated:"Curious minds. Clear perspectives.",all:"All",newsletterTitle:"A little more understanding, every day.",newsletterText:"Thoughtful updates from BodhaTimes. No noise, just perspective.",contactUs:"Contact us"},ml:{latest:"പുതിയ വാർത്തകൾ",india:"ഇന്ത്യ",world:"ലോകം",kerala:"കേരളം",technology:"സാങ്കേതികവിദ്യ",business:"ബിസിനസ്",explainer:"വിശദീകരണങ്ങൾ",independent:"സ്വതന്ത്രം • വിജ്ഞാനപ്രദം • ബഹുഭാഷ",heroTitle:"വാർത്തകൾക്കപ്പുറം ലോകത്തെ മനസ്സിലാക്കാം.",heroText:"പ്രധാനപ്പെട്ട കാര്യങ്ങൾ വ്യക്തമായി മനസ്സിലാക്കാൻ വാർത്തകളും അറിവും കാഴ്ചപ്പാടുകളും.",explore:"വാർത്തകൾ കാണുക",latestStories:"പുതിയ വാർത്തകൾ",curated:"അറിയാനുള്ള ആകാംക്ഷ. വ്യക്തമായ കാഴ്ചപ്പാട്.",all:"എല്ലാം",newsletterTitle:"ഓരോ ദിവസവും കുറച്ചുകൂടി അറിവ്.",newsletterText:"BodhaTimes-ൽ നിന്നുള്ള പ്രസക്തമായ വിവരങ്ങൾ.",contactUs:"ബന്ധപ്പെടുക"},hi:{latest:"ताज़ा खबरें",india:"भारत",world:"दुनिया",kerala:"केरल",technology:"तकनीक",business:"व्यापार",explainer:"व्याख्या",independent:"स्वतंत्र • जानकारीपूर्ण • बहुभाषी",heroTitle:"सुर्खियों से आगे की दुनिया को समझें।",heroText:"खबरें, संदर्भ और विचार जो महत्वपूर्ण बातों को समझने में मदद करें।",explore:"खबरें देखें",latestStories:"ताज़ा खबरें",curated:"जिज्ञासु सोच। स्पष्ट दृष्टिकोण।",all:"सभी",newsletterTitle:"हर दिन थोड़ी और समझ।",newsletterText:"BodhaTimes से उपयोगी अपडेट। बिना शोर, सिर्फ दृष्टिकोण।",contactUs:"संपर्क करें"}};
let activeCategory="all",articles=[];const language=document.getElementById("language");
function categoryKey(value){return String(value||"").trim().toLowerCase()}
function normalizeLanguage(value){const v=String(value||"en").toLowerCase();if(v==="malayalam"||v==="മലയാളം")return"ml";if(v==="hindi"||v==="हिन्दी"||v==="हिंदी")return"hi";return v==="ml"||v==="hi"?v:"en"}
function parseArticle(markdown,file){const match=markdown.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);if(!match)return null;const meta={};match[1].split(/\r?\n/).forEach(line=>{const m=line.match(/^([\w-]+):\s*(.*)$/);if(m)meta[m[1]]=m[2].replace(/^["']|["']$/g,"").trim()});if(meta.published!=="true")return null;return{...meta,language:normalizeLanguage(meta.language),body:match[2].trim(),file,title:meta.title||"Untitled"}}
async function fetchWithTimeout(url,options={},timeoutMs=10000){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeoutMs);
 try{return await fetch(url,{...options,signal:controller.signal})}
 finally{clearTimeout(timer)}
}
async function fetchArticleText(item){
 const rawUrl=item.download_url||("https://raw.githubusercontent.com/bodhatimes1/Bodha-Times-/main/content/articles/"+encodeURIComponent(item.name));
 try{const response=await fetchWithTimeout(rawUrl,{cache:"default"},5000);if(response.ok)return await response.text()}catch(error){}
 const apiUrl="https://api.github.com/repos/bodhatimes1/Bodha-Times-/contents/content/articles/"+encodeURIComponent(item.name)+"?ref=main";
 const response=await fetchWithTimeout(apiUrl,{headers:{"Accept":"application/vnd.github+json"},cache:"default"},8000);
 if(!response.ok)throw new Error("Could not fetch "+item.name+" (HTTP "+response.status+")");
 const data=await response.json();if(!data.content)throw new Error("No content for "+item.name);
 return decodeURIComponent(escape(atob(data.content.replace(/\s/g,""))));
}
const articleFiles=[
 "sabarimala-virtual-queue-only-dec-25-2026-en.md",
 "sabarimala-virtual-queue-only-dec-25-2026-ml.md",
 "sabarimala-virtual-queue-only-dec-25-2026-hi.md",
 "parent-care-leave-bill-45-days-rajya-sabha-dec-25-2026-en.md",
 "parent-care-leave-bill-45-days-rajya-sabha-dec-25-2026-ml.md",
 "parent-care-leave-bill-45-days-rajya-sabha-dec-25-2026-hi.md",
 "delhi-christmas-fog-trains-delayed-dec-25-2026-en.md",
 "delhi-christmas-fog-trains-delayed-dec-25-2026-ml.md",
 "delhi-christmas-fog-trains-delayed-dec-25-2026-hi.md",

 "thiruvananthapuram-boating-safety-review-dec-20-2026-en.md",
 "thiruvananthapuram-boating-safety-review-dec-20-2026-ml.md",
 "thiruvananthapuram-boating-safety-review-dec-20-2026-hi.md",
 "chinakuri-coal-mine-rescue-dec-20-2026-en.md",
 "chinakuri-coal-mine-rescue-dec-20-2026-ml.md",
 "chinakuri-coal-mine-rescue-dec-20-2026-hi.md",
 "parliament-winter-session-all-party-meet-dec-20-2026-en.md",
 "parliament-winter-session-all-party-meet-dec-20-2026-ml.md",
 "parliament-winter-session-all-party-meet-dec-20-2026-hi.md",

 "kseb-236-ev-charging-stations-kerala-dec-18-2026-en.md",
 "kseb-236-ev-charging-stations-kerala-dec-18-2026-ml.md",
 "kseb-236-ev-charging-stations-kerala-dec-18-2026-hi.md",
 "kerala-hc-blind-student-cs-exam-computer-dec-18-2026-en.md",
 "kerala-hc-blind-student-cs-exam-computer-dec-18-2026-ml.md",
 "kerala-hc-blind-student-cs-exam-computer-dec-18-2026-hi.md",
 "isro-gaganyaan-two-stage-parachute-test-dec-18-2026-en.md",
 "isro-gaganyaan-two-stage-parachute-test-dec-18-2026-ml.md",
 "isro-gaganyaan-two-stage-parachute-test-dec-18-2026-hi.md",
 "iffk-2026-delegate-feedback-screening-issues-dec-18-2026-en.md",
 "iffk-2026-delegate-feedback-screening-issues-dec-18-2026-ml.md",
 "iffk-2026-delegate-feedback-screening-issues-dec-18-2026-hi.md",
 "india-eu-fta-signed-dec-17-2026-en.md",
 "india-eu-fta-signed-dec-17-2026-ml.md",
 "india-eu-fta-signed-dec-17-2026-hi.md",
 "thiruvananthapuram-airport-expansion-clearance-dec-17-2026-en.md",
 "thiruvananthapuram-airport-expansion-clearance-dec-17-2026-ml.md",
 "thiruvananthapuram-airport-expansion-clearance-dec-17-2026-hi.md",
 "kerala-hc-anali-series-release-dec-17-2026-en.md",
 "kerala-hc-anali-series-release-dec-17-2026-ml.md",
 "kerala-hc-anali-series-release-dec-17-2026-hi.md",
 "cyclone-kaani-imd-dec-2026-en.md",
 "cyclone-kaani-imd-dec-2026-hi.md",
 "cyclone-kaani-imd-dec-2026-ml.md",
 "education-loan-access-india-2026-en.md",
 "education-loan-access-india-2026-hi.md",
 "education-loan-access-india-2026-ml.md",
 "exam-prep-karo-portal-en.md",
 "exam-prep-karo-portal-hi.md",
 "exam-prep-karo-portal-ml.md",
 "iffk-31-opens-dec-2026-en.md",
 "iffk-31-opens-dec-2026-hi.md",
 "iffk-31-opens-dec-2026-ml.md",
 "imd-low-pressure-south-india-dec-2026-en.md",
 "imd-low-pressure-south-india-dec-2026-hi.md",
 "imd-low-pressure-south-india-dec-2026-ml.md",
 "israel-eisenkot-government-dec-2026-en.md",
 "israel-eisenkot-government-dec-2026-hi.md",
 "israel-eisenkot-government-dec-2026-ml.md",
 "kerala-private-universities-bill-dec-2026-en.md",
 "kerala-private-universities-bill-dec-2026-hi.md",
 "kerala-private-universities-bill-dec-2026-ml.md",
 "khelo-india-youth-games-2026-en.md",
 "khelo-india-youth-games-2026-hi.md",
 "khelo-india-youth-games-2026-ml.md",
 "kuno-cheetah-cubs-en.md",
 "kuno-cheetah-cubs-hi.md",
 "kuno-cheetah-cubs-ml.md",
 "ladakh-council-polls-turnout-en.md",
 "ladakh-council-polls-turnout-hi.md",
 "ladakh-council-polls-turnout-ml.md",
 "maharashtra-delimitation-resolution-dec-2026-en.md",
 "maharashtra-delimitation-resolution-dec-2026-hi.md",
 "maharashtra-delimitation-resolution-dec-2026-ml.md",
 "milma-packet-quantity-dec-2026-en.md",
 "milma-packet-quantity-dec-2026-hi.md",
 "milma-packet-quantity-dec-2026-ml.md",
 "mizoram-delimitation-bill-ratification-dec-2026-en.md",
 "mizoram-delimitation-bill-ratification-dec-2026-hi.md",
 "mizoram-delimitation-bill-ratification-dec-2026-ml.md",
 "nasa-roman-first-images-dec-2026-en.md",
 "nasa-roman-first-images-dec-2026-hi.md",
 "nasa-roman-first-images-dec-2026-ml.md",
 "quantum-labs-46-india-en.md",
 "quantum-labs-46-india-hi.md",
 "quantum-labs-46-india-ml.md",
 "railways-freight-november-2026-en.md",
 "railways-freight-november-2026-hi.md",
 "railways-freight-november-2026-ml.md",
 "rbi-repo-rate-december-2026-en.md",
 "rbi-repo-rate-december-2026-hi.md",
 "rbi-repo-rate-december-2026-ml.md",
 "ro-ro-freight-trial-northeast-2026-en.md",
 "ro-ro-freight-trial-northeast-2026-hi.md",
 "ro-ro-freight-trial-northeast-2026-ml.md",
 "semiconductor-chips-explained-en.md",
 "semiconductor-chips-explained-hi.md",
 "semiconductor-chips-explained-ml.md",
 "soil-health-entrepreneurs-initiative-en.md",
 "soil-health-entrepreneurs-initiative-hi.md",
 "soil-health-entrepreneurs-initiative-ml.md",
 "technology-dialogue-2026-en.md",
 "technology-dialogue-2026-hi.md",
 "technology-dialogue-2026-ml.md",
 "upi-explained-en.md",
 "upi-explained-hi.md",
 "upi-explained-ml.md",
 "women-quota-bill-state-ratification-2026-en.md",
 "women-quota-bill-state-ratification-2026-hi.md",
 "women-quota-bill-state-ratification-2026-ml.md",
 "india-high-seas-treaty-ratification-dec-2026-en.md",
 "india-high-seas-treaty-ratification-dec-2026-ml.md",
 "india-high-seas-treaty-ratification-dec-2026-hi.md",
 "sindarov-world-chess-champion-dec-2026-en.md",
 "sindarov-world-chess-champion-dec-2026-ml.md",
 "sindarov-world-chess-champion-dec-2026-hi.md",
 "velliyamkallu-tourism-circuit-dec-2026-en.md",
 "velliyamkallu-tourism-circuit-dec-2026-ml.md",
 "velliyamkallu-tourism-circuit-dec-2026-hi.md",
 "kerala-rejects-delimitation-bill-dec-2026-en.md",
 "kerala-rejects-delimitation-bill-dec-2026-ml.md",
 "kerala-rejects-delimitation-bill-dec-2026-hi.md",
 "rbi-responsible-ai-finance-guidance-2026-en.md",
 "rbi-responsible-ai-finance-guidance-2026-ml.md",
 "rbi-responsible-ai-finance-guidance-2026-hi.md",
 "air-india-first-a350-1000-arrives-dec-2026-en.md",
 "air-india-first-a350-1000-arrives-dec-2026-ml.md",
 "air-india-first-a350-1000-arrives-dec-2026-hi.md",
 "india-five-gold-fazza-para-archery-dec-2026-en.md",
 "india-five-gold-fazza-para-archery-dec-2026-ml.md",
 "india-five-gold-fazza-para-archery-dec-2026-hi.md",
 "new-coral-species-lakshadweep-dec-2026-en.md",
 "new-coral-species-lakshadweep-dec-2026-ml.md",
 "new-coral-species-lakshadweep-dec-2026-hi.md",
 "imd-kaani-depression-dec-2026-en.md",
 "imd-kaani-depression-dec-2026-ml.md",
 "imd-kaani-depression-dec-2026-hi.md",
 "cybercrime-fake-app-crackdown-dec-2026-en.md",
 "cybercrime-fake-app-crackdown-dec-2026-ml.md",
 "cybercrime-fake-app-crackdown-dec-2026-hi.md",
 "sagarmala-2-0-cabinet-dec-2026-en.md",
 "sagarmala-2-0-cabinet-dec-2026-ml.md",
 "sagarmala-2-0-cabinet-dec-2026-hi.md",
 "india-canada-cepa-talks-conclude-dec-2026-en.md",
 "india-canada-cepa-talks-conclude-dec-2026-ml.md",
 "india-canada-cepa-talks-conclude-dec-2026-hi.md",
 "india-youth-hockey-world-cup-double-dec-2026-en.md",
 "india-youth-hockey-world-cup-double-dec-2026-ml.md",
 "india-youth-hockey-world-cup-double-dec-2026-hi.md",
 "imd-fog-warning-north-india-dec-2026-en.md",
 "imd-fog-warning-north-india-dec-2026-ml.md",
 "imd-fog-warning-north-india-dec-2026-hi.md",
 "india-parliament-attack-25th-anniversary-tributes-dec-2026-en.md",
 "india-parliament-attack-25th-anniversary-tributes-dec-2026-ml.md",
 "india-parliament-attack-25th-anniversary-tributes-dec-2026-hi.md",
 "viral-claim-internet-shutdown-42-hours-dec-2026-en.md",
 "viral-claim-internet-shutdown-42-hours-dec-2026-ml.md",
 "viral-claim-internet-shutdown-42-hours-dec-2026-hi.md",
 "g20-miami-modi-tech-leaders-meeting-dec-2026-en.md",
 "g20-miami-modi-tech-leaders-meeting-dec-2026-ml.md",
 "g20-miami-modi-tech-leaders-meeting-dec-2026-hi.md",
 "sabarimala-virtual-queue-booking-fraud-dec-2026-en.md",
 "sabarimala-virtual-queue-booking-fraud-dec-2026-ml.md",
 "sabarimala-virtual-queue-booking-fraud-dec-2026-hi.md",
 "microsoft-azure-outage-indigo-flight-disruption-dec-2026-en.md",
 "microsoft-azure-outage-indigo-flight-disruption-dec-2026-ml.md",
 "microsoft-azure-outage-indigo-flight-disruption-dec-2026-hi.md",
 "india-national-military-drone-technology-hub-iit-kanpur-dec-2026-en.md",
 "india-national-military-drone-technology-hub-iit-kanpur-dec-2026-ml.md",
 "india-national-military-drone-technology-hub-iit-kanpur-dec-2026-hi.md",
 "india-us-interim-trade-understanding-dec-2026-en.md",
 "india-us-interim-trade-understanding-dec-2026-ml.md",
 "india-us-interim-trade-understanding-dec-2026-hi.md",
 "india-november-unemployment-rate-47-dec-2026-en.md",
 "india-november-unemployment-rate-47-dec-2026-ml.md",
 "india-november-unemployment-rate-47-dec-2026-hi.md",
 "kerala-above-normal-temperatures-imd-advisory-dec-2026-en.md",
 "kerala-above-normal-temperatures-imd-advisory-dec-2026-ml.md",
 "kerala-above-normal-temperatures-imd-advisory-dec-2026-hi.md",
 "microsoft-cloud-outage-indigo-flights-dec-2026-en.md",
 "microsoft-cloud-outage-indigo-flights-dec-2026-ml.md",
 "microsoft-cloud-outage-indigo-flights-dec-2026-hi.md",
 "sabarimala-aravana-sales-record-dec-16-2026-en.md",
 "sabarimala-aravana-sales-record-dec-16-2026-ml.md",
 "sabarimala-aravana-sales-record-dec-16-2026-hi.md",
 "third-vande-bharat-jammu-srinagar-dec-16-2026-en.md",
 "third-vande-bharat-jammu-srinagar-dec-16-2026-ml.md",
 "third-vande-bharat-jammu-srinagar-dec-16-2026-hi.md",
 "delhi-voter-roll-sir-deadline-extended-dec-16-2026-en.md",
 "delhi-voter-roll-sir-deadline-extended-dec-16-2026-ml.md",
 "delhi-voter-roll-sir-deadline-extended-dec-16-2026-hi.md"
,
 "bhavani-river-attappadi-safety-dec-26-2026-en.md",
 "bhavani-river-attappadi-safety-dec-26-2026-ml.md",
 "bhavani-river-attappadi-safety-dec-26-2026-hi.md",
 "wayanad-tunnel-project-review-dec-26-2026-en.md",
 "wayanad-tunnel-project-review-dec-26-2026-ml.md",
 "wayanad-tunnel-project-review-dec-26-2026-hi.md",
 "srinagar-airport-flight-suspension-dec-26-2026-en.md",
 "srinagar-airport-flight-suspension-dec-26-2026-ml.md",
 "srinagar-airport-flight-suspension-dec-26-2026-hi.md",
 "stubble-machinery-audit-india-dec-26-2026-en.md",
 "stubble-machinery-audit-india-dec-26-2026-ml.md",
 "stubble-machinery-audit-india-dec-26-2026-hi.md",
 "russia-ukraine-christmas-truce-expires-dec-26-2026-en.md",
 "russia-ukraine-christmas-truce-expires-dec-26-2026-ml.md",
 "russia-ukraine-christmas-truce-expires-dec-26-2026-hi.md"
];
async function loadArticles(){
 const grid=document.getElementById("articles");
 grid.innerHTML='<div class="empty-state"><div class="loader"></div><p>Connecting to BodhaTimes news…</p></div>';
 const timeout=setTimeout(()=>{if(!articles.length)grid.innerHTML='<div class="empty-state"><p>News is taking longer than expected. Please tap refresh.</p></div>'},18000);
 try{
  const uniqueFiles=[...new Set(articleFiles)];
  const loaded=[];
  for(let start=0;start<uniqueFiles.length;start+=10){
   const batch=uniqueFiles.slice(start,start+10);
   const results=await Promise.all(batch.map(async file=>{
   try{
    const rawUrl="https://raw.githubusercontent.com/bodhatimes1/Bodha-Times-/main/content/articles/"+encodeURIComponent(file);
    try{
     const rawResponse=await fetchWithTimeout(rawUrl,{cache:"no-store"},10000);
     if(rawResponse.ok){
      const markdown=await rawResponse.text();
      const parsed=parseArticle(markdown,file);
      if(parsed)return parsed;
     }
    }catch(error){}
    const apiUrl="https://api.github.com/repos/bodhatimes1/Bodha-Times-/contents/content/articles/"+encodeURIComponent(file)+"?ref=main";
    const apiResponse=await fetchWithTimeout(apiUrl,{headers:{"Accept":"application/vnd.github+json"},cache:"no-store"},12000);
    if(!apiResponse.ok)throw new Error("HTTP "+apiResponse.status+" for "+file);
    const data=await apiResponse.json();
    if(!data.content)throw new Error("Missing content for "+file);
    const markdown=decodeURIComponent(escape(atob(data.content.replace(/\s/g,""))));
    return parseArticle(markdown,file);
   }catch(error){return null}
  }));
   loaded.push(...results);
  }
  const uniqueArticles=new Map();
  loaded.filter(Boolean).forEach(article=>{const key=article.language+"|"+String(article.title||"").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();if(!uniqueArticles.has(key))uniqueArticles.set(key,article)});
  articles=[...uniqueArticles.values()].sort((a,b)=>{const ta=a.published_at||a.date||"";const tb=b.published_at||b.date||"";const byTime=tb.localeCompare(ta);if(byTime)return byTime;return articleFiles.indexOf(a.file)-articleFiles.indexOf(b.file)});
  renderTicker();
  renderArticles();
  if(!articles.length)grid.innerHTML='<div class="empty-state"><p>News files could not be reached. Please try again shortly.</p></div>';
 }catch(error){grid.innerHTML='<div class="empty-state"><p>Stories could not be loaded. Please refresh.</p></div>'}
 finally{clearTimeout(timeout)}
}
function applyLanguage(lang){document.documentElement.lang=lang;renderTicker();document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(copy[lang][key])el.textContent=copy[lang][key]});renderArticles()}
function articleImage(article){
 const match=article.body.match(/!\[[^\]]*\]\((https?:\/\/[^)\s]+)[^)]*\)/i);
 if(match)return match[1];
 const storyImages={
  "sabarimala-aravana-sales-record-dec-16-2026":"photo-1602216056096-3b40cc0c9944",
  "third-vande-bharat-jammu-srinagar-dec-16-2026":"photo-1474487548417-781cb71495f3",
  "delhi-voter-roll-sir-deadline-extended-dec-16-2026":"photo-1529107386315-e1a2ed48a620",

  "india-us-interim-trade-understanding-dec-2026":"photo-1529107386315-e1a2ed48a620",
  "india-us-interim-trade-understanding-dec-2026":"photo-1529107386315-e1a2ed48a620",
  "india-november-unemployment-rate-47-dec-2026":"photo-1521737711867-e3b97375f902",
  "kerala-above-normal-temperatures-imd-advisory-dec-2026":"photo-1500530855697-b586d89ba3ee",
  "microsoft-cloud-outage-indigo-flights-dec-2026":"photo-1486312338219-ce68d2c6f44d",
  "kerala-rejects-delimitation-bill-dec-2026":"photo-1529107386315-e1a2ed48a620",
  "rbi-responsible-ai-finance-guidance-2026":"photo-1555949963-ff9fe0c870eb",
  "air-india-first-a350-1000-arrives-dec-2026":"photo-1436491865332-7a61a109cc05",
  "india-five-gold-fazza-para-archery-dec-2026":"photo-1517649763962-0c623066013b",
  "new-coral-species-lakshadweep-dec-2026":"photo-1546026423-cc4642628d2b",
  "imd-kaani-depression-dec-2026":"photo-1500530855697-b586d89ba3ee",
  "cybercrime-fake-app-crackdown-dec-2026":"photo-1555949963-ff9fe0c870eb",
  "sagarmala-2-0-cabinet-dec-2026":"photo-1497435334941-8c899ee9e8e9",
  "india-canada-cepa-talks-conclude-dec-2026":"photo-1529107386315-e1a2ed48a620",
  "india-youth-hockey-world-cup-double-dec-2026":"photo-1517649763962-0c623066013b",
  "imd-fog-warning-north-india-dec-2026":"photo-1485236715568-ddc5ee6ca227",
  "india-parliament-attack-25th-anniversary-tributes-dec-2026":"photo-1529107386315-e1a2ed48a620",
  "viral-claim-internet-shutdown-42-hours-dec-2026":"photo-1451187580459-43490279c0fa",
  "g20-miami-modi-tech-leaders-meeting-dec-2026":"photo-1529107386315-e1a2ed48a620",
  "sabarimala-virtual-queue-booking-fraud-dec-2026":"photo-1602216056096-3b40cc0c9944",
  "microsoft-azure-outage-indigo-flight-disruption-dec-2026":"photo-1486312338219-ce68d2c6f44d",
  "india-national-military-drone-technology-hub-iit-kanpur-dec-2026":"photo-1473968512647-3e447244af8f",
  "india-high-seas-treaty-ratification-dec-2026":"photo-1500375592092-40eb2168fd21",
  "sindarov-world-chess-champion-dec-2026":"photo-1529699211952-145e2c5d5b0f",
  "velliyamkallu-tourism-circuit-dec-2026":"photo-1500370857504-5b0c7e5e7f4f",
  "maharashtra-delimitation-resolution-dec-2026":"photo-1529107386315-e1a2ed48a620",
  "milma-packet-quantity-dec-2026":"photo-1563636619-e9143da7973b",
  "israel-eisenkot-government-dec-2026":"photo-1529107386315-e1a2ed48a620",
  "ro-ro-freight-trial-northeast-2026":"photo-1474487548417-781cb71495f3",
  "imd-low-pressure-south-india-dec-2026":"photo-1500530855697-b586d89ba3ee",
  "education-loan-access-india-2026":"photo-1523050854058-8df90110c9f1",
  "women-quota-bill-state-ratification-2026":"photo-1573164713714-d95e436ab8d6",
  "upi-explained":"photo-1556742049-0cfed4f6a45d",
  "semiconductor-chips-explained":"photo-1518770660439-4636190af475",
  "exam-prep-karo-portal":"photo-1503676260728-1c00da094a0b",
  "kuno-cheetah-cubs":"photo-1561731216-c3a4d99437d5",
  "quantum-labs-46-india":"photo-1518770660439-4636190af475",
  "soil-health-entrepreneurs-initiative":"photo-1500382017468-9049fed747ef",
  "railways-freight-november-2026":"photo-1474487548417-781cb71495f3",
  "ladakh-council-polls-turnout":"photo-1500530855697-b586d89ba3ee",
  "cyclone-kaani-imd-dec-2026":"photo-1500530855697-b586d89ba3ee",
  "kerala-private-universities-bill-dec-2026":"photo-1523050854058-8df90110c9f1",
  "mizoram-delimitation-bill-ratification-dec-2026":"photo-1529107386315-e1a2ed48a620",
  "khelo-india-youth-games-2026":"photo-1517649763962-0c623066013b",
  "iffk-31-opens-dec-2026":"photo-1489599849927-2ee91cede3ba",
  "nasa-roman-first-images-dec-2026":"photo-1462331940025-496dfbfc7564"
 };
 const storyKey=Object.keys(storyImages).find(key=>article.file&&article.file.startsWith(key));
 const exactStoryImages={
  "bhavani-river-attappadi-safety-dec-26-2026":"https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=900&q=80",
  "wayanad-tunnel-project-review-dec-26-2026":"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
  "srinagar-airport-flight-suspension-dec-26-2026":"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80",
  "stubble-machinery-audit-india-dec-26-2026":"https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80",
  "russia-ukraine-christmas-truce-expires-dec-26-2026":"https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?auto=format&fit=crop&w=900&q=80",
  "thiruvananthapuram-boating-safety-review-dec-20-2026":"https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=900&q=80",
  "chinakuri-coal-mine-rescue-dec-20-2026":"https://images.unsplash.com/photo-1516937941344-00b4e0337589?auto=format&fit=crop&w=900&q=80",
  "parliament-winter-session-all-party-meet-dec-20-2026":"https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=900&q=80",
  "kseb-236-ev-charging-stations-kerala-dec-18-2026":"https://photos.plugshare.com/photos/2048571.jpg",
  "kerala-hc-blind-student-cs-exam-computer-dec-18-2026":"https://media.newindianexpress.com/newindianexpress/2025-05-08/7xbeh2i2/1st-blind-student.jpg?auto=format&fit=crop&w=900&q=80",
  "isro-gaganyaan-two-stage-parachute-test-dec-18-2026":"https://c.ndtvimg.com/2025-11/epnbpi6s_drop_625x300_11_November_25.jpeg",
  "iffk-2026-delegate-feedback-screening-issues-dec-18-2026":"https://media.assettype.com/thenewsminute/2025-12-23/hvf3q0kx/iffk2025theatre.jpg?auto=format%2Ccompress&fit=max&w=1200",
  "india-eu-fta-signed-dec-17-2026":"https://inbusiness.kz/uploads/2026-1/2TXCgYzl.webp",
  "thiruvananthapuram-airport-expansion-clearance-dec-17-2026":"https://media.assettype.com/dhanamonline-english%2F2025-08-27%2Fag6ldas0%2Ftvm-airport.jpg",
  "sabarimala-virtual-queue-only-dec-25-2026":"https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80",
  "parent-care-leave-bill-45-days-rajya-sabha-dec-25-2026":"https://images.unsplash.com/photo-1516307365426-bea591f05011?auto=format&fit=crop&w=900&q=80",
  "delhi-christmas-fog-trains-delayed-dec-25-2026":"https://images.unsplash.com/photo-1485236715568-ddc5ee6ca227?auto=format&fit=crop&w=900&q=80",
 };
 const exactKey=Object.keys(exactStoryImages).find(key=>article.file&&article.file.startsWith(key));
 if(exactKey)return exactStoryImages[exactKey];
 const images={Technology:"photo-1518770660439-4636190af475",Kerala:"photo-1602216056096-3b40cc0c9944",India:"photo-1524492412937-b28074a5d7da",World:"photo-1521295121783-8a321d551ad2",Business:"photo-1460925895917-afdab827c52f",Explainers:"photo-1451187580459-43490279c0fa"};
 const id=(storyKey&&storyImages[storyKey])||images[article.category]||"photo-1495020689067-958852a7765e";
 return "https://images.unsplash.com/"+id+"?auto=format&fit=crop&w=900&q=80";
}
function renderTicker(){
 const track=document.getElementById("tickerTrack"),label=document.getElementById("tickerLabel");
 if(!track||!label)return;
 const lang=language.value;
 label.textContent=lang==="ml"?"പുതിയ വാർത്തകൾ":lang==="hi"?"ताज़ा खबरें":"LATEST";
 const items=articles.filter(a=>a.language===lang&&a.title).slice(0,12);
 track.replaceChildren();
 if(!items.length){const empty=document.createElement("span");empty.className="ticker-placeholder";empty.textContent="BodhaTimes";track.append(empty);return}
 const group=document.createElement("div");group.className="ticker-group";
 items.forEach(a=>{
  const link=document.createElement("a");link.className="ticker-item";link.href="article.html?file="+encodeURIComponent(a.file);
  const dot=document.createElement("span");dot.className="ticker-dot";dot.setAttribute("aria-hidden","true");
  const title=document.createElement("span");title.className="ticker-text";title.textContent=a.title;
  link.append(dot,title);group.append(link);
 });
 const clone=group.cloneNode(true);clone.setAttribute("aria-hidden","true");
 track.append(group,clone);track.classList.remove("ticker-ready");
 requestAnimationFrame(()=>track.classList.add("ticker-ready"));
}
function articleCard(a,lang){const card=document.createElement("article");card.className="article-card";if(a.breaking==="true"||a.breaking==="yes")card.classList.add("is-breaking");const visual=document.createElement("div");visual.className="article-visual";const image=document.createElement("img");image.src=articleImage(a);image.alt=a.title+" — "+(a.category||"News");image.loading="lazy";image.onerror=()=>{image.onerror=null;visual.classList.add("article-visual-fallback");const art=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 420"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#1c3154"/><stop offset="1" stop-color="#101f3b"/></linearGradient></defs><rect width="900" height="420" fill="url(#g)"/><circle cx="700" cy="105" r="58" fill="#d6a94b" opacity=".9"/><path d="M0 330L210 205l145 95 180-150 365 210v60H0z" fill="#29466e"/><path d="M0 365l230-100 160 85 180-105 330 145v30H0z" fill="#d6a94b" opacity=".75"/></svg>`;image.src="data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(art)};visual.append(image);const content=document.createElement("div");content.className="article-content";const meta=document.createElement("div");meta.className="article-meta";meta.textContent=(a.breaking==="true"||a.breaking==="yes"?"BREAKING • ":"")+(a.category||"News");const title=document.createElement("h3");title.textContent=a.title;const excerpt=document.createElement("p");excerpt.textContent=a.excerpt||"";const date=document.createElement("div");date.className="article-date";date.textContent=a.date||"BodhaTimes";const link=document.createElement("a");link.className="primary-link";link.href="article.html?file="+encodeURIComponent(a.file);link.textContent=lang==="ml"?"കൂടുതൽ വായിക്കുക →":lang==="hi"?"और पढ़ें →":"Read more →";content.append(meta,title,excerpt,date,link);card.append(visual,content);return card}
function renderBreakingNews(localized){const panel=document.getElementById("breakingNews"),items=document.getElementById("breakingItems");if(!panel||!items)return;const breaking=localized.filter(a=>a.breaking==="true"||a.breaking==="yes").slice(0,3);items.replaceChildren();panel.hidden=!breaking.length;if(!breaking.length)return;breaking.forEach(a=>{const link=document.createElement("a");link.href="article.html?file="+encodeURIComponent(a.file);link.textContent=a.title;items.append(link)})}
function renderArticles(){const grid=document.getElementById("articles");const lang=language.value;const localized=articles.filter(a=>a.language===lang);renderBreakingNews(localized);const query=(document.getElementById("newsSearch")?.value||"").trim().toLocaleLowerCase();const filtered=localized.filter(a=>(activeCategory==="all"||categoryKey(a.category)===activeCategory)&&(!query||[a.title,a.excerpt,a.category,a.body].some(value=>String(value||"").toLocaleLowerCase().includes(query))));const visible=filtered.slice(0,8);grid.innerHTML="";if(!visible.length){grid.innerHTML='<div class="empty-state"><p>'+(lang==="ml"?"ഈ തിരച്ചിലിൽ വാർത്തകളൊന്നും കണ്ടെത്തിയില്ല.":lang==="hi"?"इस खोज में कोई खबर नहीं मिली।":"No stories match your search or category.")+'</p></div>'}else visible.forEach(a=>grid.append(articleCard(a,lang)));const count=document.getElementById("resultCount");if(count)count.textContent=lang==="ml"?filtered.length+" വാർത്തകൾ":lang==="hi"?filtered.length+" खबरें":filtered.length+" stories";renderArchive()}
function renderArchive(){const select=document.getElementById("archiveDate"),grid=document.getElementById("archiveArticles"),menu=document.getElementById("archiveDateMenu"),label=document.getElementById("archiveDateLabel");if(!select||!grid)return;const lang=language.value;const localized=articles.filter(a=>a.language===lang);const dates=[...new Set(localized.map(a=>a.date||a.published_at).filter(Boolean))].sort((a,b)=>b.localeCompare(a));const previous=select.value;select.replaceChildren();if(menu)menu.replaceChildren();const prompt=document.createElement("option");prompt.value="";prompt.textContent=lang==="ml"?"തീയതി തിരഞ്ഞെടുക്കുക":lang==="hi"?"तारीख चुनें":"Select a date";select.append(prompt);dates.forEach(date=>{const formatted=new Intl.DateTimeFormat(lang==="ml"?"ml-IN":lang==="hi"?"hi-IN":"en-IN",{dateStyle:"long",timeZone:"Asia/Kolkata"}).format(new Date(date+"T12:00:00"));const option=document.createElement("option");option.value=date;option.textContent=formatted;select.append(option);if(menu){const item=document.createElement("button");item.type="button";item.className="archive-date-option";item.dataset.archiveDate=date;item.setAttribute("role","option");item.setAttribute("aria-selected",String(date===previous));item.innerHTML='<span class="archive-date-calendar" aria-hidden="true">▦</span><span class="archive-date-option-text">'+formatted+'</span><span class="archive-date-check" aria-hidden="true">✓</span>';menu.append(item)}});select.value=dates.includes(previous)?previous:"";if(label)label.textContent=select.value?new Intl.DateTimeFormat(lang==="ml"?"ml-IN":lang==="hi"?"hi-IN":"en-IN",{dateStyle:"long",timeZone:"Asia/Kolkata"}).format(new Date(select.value+"T12:00:00")):prompt.textContent;grid.innerHTML="";if(!select.value){grid.innerHTML='<div class="archive-hint">'+(lang==="ml"?"പഴയ വാർത്തകൾ കാണാൻ ഒരു തീയതി തിരഞ്ഞെടുക്കുക.":lang==="hi"?"पुरानी खबरें देखने के लिए तारीख चुनें।":"Choose a date to browse earlier stories.")+'</div>';return}const chosen=localized.filter(a=>(a.date||a.published_at)===select.value);chosen.forEach(a=>grid.append(articleCard(a,lang)));if(!chosen.length)grid.innerHTML='<div class="archive-hint">No stories found for this date.</div>'}
document.getElementById("archiveDateTrigger")?.addEventListener("click",()=>{const menu=document.getElementById("archiveDateMenu"),trigger=document.getElementById("archiveDateTrigger");if(!menu||!trigger)return;const opening=menu.hidden;menu.hidden=!opening;trigger.setAttribute("aria-expanded",String(opening));trigger.classList.toggle("is-open",opening)});
document.getElementById("archiveDateMenu")?.addEventListener("click",event=>{const option=event.target.closest("[data-archive-date]");if(!option)return;const select=document.getElementById("archiveDate");select.value=option.dataset.archiveDate;const menu=document.getElementById("archiveDateMenu"),trigger=document.getElementById("archiveDateTrigger");menu.hidden=true;trigger.setAttribute("aria-expanded","false");trigger.classList.remove("is-open");renderArchive()});
document.addEventListener("click",event=>{const picker=document.getElementById("archivePicker"),menu=document.getElementById("archiveDateMenu"),trigger=document.getElementById("archiveDateTrigger");if(picker&&menu&&!picker.contains(event.target)){menu.hidden=true;trigger?.setAttribute("aria-expanded","false");trigger?.classList.remove("is-open")}});

document.getElementById("newsSearch")?.addEventListener("input",renderArticles);
document.getElementById("clearSearch")?.addEventListener("click",()=>{const field=document.getElementById("newsSearch");if(field){field.value="";renderArticles();field.focus()}});
language.addEventListener("change",e=>{const field=document.getElementById("newsSearch");if(field)field.placeholder=e.target.value==="ml"?"തലക്കെട്ട് അല്ലെങ്കിൽ വാക്ക് ഉപയോഗിച്ച് തിരയുക":e.target.value==="hi"?"शीर्षक या शब्द से खबर खोजें":"Search news by headline or keyword";applyLanguage(e.target.value)});
document.querySelectorAll(".filter, .nav a[data-category]").forEach(b=>b.addEventListener("click",e=>{const category=b.dataset.category;if(!category)return;e.preventDefault();activeCategory=categoryKey(category);document.querySelectorAll(".filter, .nav a[data-category]").forEach(x=>x.classList.toggle("active",categoryKey(x.dataset.category)===activeCategory));renderArticles();document.getElementById("latest").scrollIntoView({behavior:"smooth",block:"start"});}));
document.getElementById("today").textContent=new Intl.DateTimeFormat("en-IN",{dateStyle:"medium"}).format(new Date());document.getElementById("year").textContent=new Date().getFullYear();applyLanguage("en");loadArticles();