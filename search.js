const stop=new Set("ai 에듀테크 생성형 활용 사용 하는 하나요 되나요 인가요 어떻게 무엇 무엇이 무엇을 수 있나요 있습니까 해야 하죠 어떡해 할 때 대해 관련 알려주세요 알려줘 알려 알려주세 요 좀 할까요 할수 있나요 궁금해 궁금합니다 교사 선생님 학교 가이드 가이드라인 경우 위한 해당 가능 가능한 필요 무엇인가요 학생".split(" "));
const aliasSets=[
 ["학운위","학교운영위원회","운영위원회","심의"],["생활기록부","학교생활기록부","생기부","학생부","세특"],["개인정보","개인정보보호","개인정보처리","개인식별정보","개인정보유출"],["수행평가","평가"],["환각","할루시네이션","거짓정보","틀린답","오류"],["초등","초등학교","초등학생","초등생"],["중학교","중학생","중등"],["고등학교","고등학생","고등"],["동의서","동의","보호자동의","학부모동의"],["챗gpt","chatgpt","쳇gpt","챗지피티","챗지피티"],["연령","나이","가입연령","나이제한","연령제한"],["바이브코딩","vibecoding","앱개발","도구개발"],["유해","유해정보","유해콘텐츠","부적절"],["과몰입","과의존","정서적의존"],["에듀집","edzip"],["자동채점","채점"],["공문","안내문","문서","가정통신문"]];
const compact=s=>s.toLowerCase().replace(/[^가-힣a-z0-9]/g,"");
function queryTerms(q){
 const raw=q.toLowerCase().replace(/[^가-힣a-z0-9 ]/g," ").split(/\s+/).filter(Boolean);
 const clean=raw.map(x=>x.replace(/(으로부터|에서부터|이라고|이라고요|으로는|에서는|에게는|인지요|인지를|있나요|되나요|인가요|일까요|할까요|하나요|해도|에서|에게|부터|까지|으로|이라|라고|처럼|보다|에는|이며|이라면|이라도|도|은|는|이|가|을|를|의|에|와|과|로)$/,"")).filter(x=>x.length>=2&&!stop.has(x));
 const cq=compact(q);
 let exact=[];
 for(const set of aliasSets){ if(set.some(a=>cq.includes(compact(a))))exact.push(set);}
 return {words:[...new Set(clean)],sets:exact,compact:cq};
}
function relevance(f,t){
 const key=compact(f.keywords), title=compact(f.question), body=compact(f.answer+" "+f.steps.join(" ")), all=key+title+body;
 let score=0, hits=0;
 if(t.compact.length>=5&&all.includes(t.compact)){score+=22;hits++;}
 for(const w of t.words){const z=compact(w);if(key.includes(z)||title.includes(z)){score+=key.includes(z)&&title.includes(z)?8:5;hits++;}else if(body.includes(z)){score+=2;hits++;}}
 for(const group of t.sets){if(group.some(v=>key.includes(compact(v))||title.includes(compact(v)))){score+=7;hits++;}else if(group.some(v=>body.includes(compact(v)))){score+=2;hits++;}}
 return {score,hits};
}
function docSearch(t,q,evidence=[]){
 const exactPage=q.match(/^\s*(?:p\.?\s*)?(\d{1,2})\s*(?:쪽|페이지|p)?\s*$/i);
 if(exactPage){let p=documentPages.find(d=>d.page===Number(exactPage[1]));return p?[{...p,score:100,snippet:p.text.slice(0,290)+"…"}]:[];}
 const terms=[...new Set(t.words.concat(t.sets.flat().filter(x=>x.length>=2)))].filter(x=>!stop.has(x));
 if(!terms.length)return [];
 const scored=documentPages.map(p=>{
  let score=0,pos=-1,best=0;
  const lt=p.text.toLowerCase(),ct=compact(p.text);
  for(const w of t.words){const c=compact(w);if(ct.includes(c)){score+=3;let count=lt.split(w).length-1;score+=Math.min(count,3);}}
  for(const group of t.sets){if(group.some(v=>ct.includes(compact(v))))score+=5;}
  for(const w of terms){const i=lt.indexOf(w);if(i>=0&&w.length>best){best=w.length;pos=i;}}
  if(t.compact.length>5&&ct.includes(t.compact))score+=18;
  if(evidence.includes(p.page))score+=14;
  let a=Math.max(0,pos-65),b=Math.min(p.text.length,a+290);
  return {...p,score,snippet:(a>0?"… ":"")+p.text.slice(a,b)+(b<p.text.length?" …":"")};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.page-b.page);
 return scored.slice(0,5);
}
