"use strict";
// Actual Chromium rendering, not the existing mock DOM test.
const { chromium }=require("playwright");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const base=new URL(process.env.QUIZ_URL||"http://127.0.0.1:8765/");
assert.ok(base.pathname.endsWith("/"),"QUIZ_URL needs trailing slash");
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const manifest=read("data/manifest.json");
const expected=manifest.banks.filter(b=>b.track==="expected").flatMap(b=>read(b.file));
const byText=new Map(expected.map(q=>[q.question,q]));
const out=path.resolve(process.env.SCREENSHOT_DIR||"browser-smoke");
fs.mkdirSync(out,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function checkDeployedFiles(context){
  // Verify the deployed files match this commit; don't mistake a previous
  // successful deployment for this revision. Retry only for Pages propagation.
  const files=["index.html","app.js","styles.css","assets/automotive-icon.png","assets/home-nav.css","past-exam/index.html","past-exam/exam.js","past-exam/exam.css","past-exam/data/shared.json",...["2020-08-22","2020-06-06","2019-08-04","2019-04-27","2019-03-03","2018-08-19","2018-04-28","2018-03-04"].map(d=>"past-exam/data/"+d+".json"),"hand-note/diagrams.js","hand-note/index.html","hand-note/model.js","hand-note/note.js","hand-note/note.css","core-cards/index.html","core-cards/cards.css","core-cards/cards.js","core-cards/data.js","quiz-utils.js","data/manifest.json",...manifest.banks.map(b=>b.file),...["engine","chassis","electrical","eco"].map(s=>"data/rotation/light/"+s+".json")];
  const deadline=Date.now()+Number(process.env.PAGES_WAIT_MS||0);
  let problem;
  do{
    try{
      for(const file of files){
        const url=new URL(file,base);
        url.searchParams.set("qa68",process.env.GITHUB_SHA||"local");
        const response=await context.request.get(url.href,{timeout:15000,headers:{"Cache-Control":"no-cache"}});
        assert.ok(response.ok(),file+" HTTP "+response.status());
        const body=await response.body(), local=fs.readFileSync(path.join(root,file));
        if(file.endsWith(".json"))assert.deepEqual(JSON.parse(body.toString("utf8")),JSON.parse(local.toString("utf8")),file+" version mismatch");
        else assert.ok(body.equals(local),file+" version mismatch");
      }
      console.log("PASS exact served application/data revision: "+base.href);return;
    }catch(e){problem=e;if(Date.now()>=deadline)break;await sleep(10000);}
  }while(Date.now()<deadline);
  throw problem;
}

async function checkHeader(page,width,mobile){
  const bounds=await page.evaluate(()=>{
    const rect=e=>{const b=e.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height}};
    const glyphs=e=>{const range=document.createRange();range.selectNodeContents(e);return rect(range)};
    const title=document.querySelector("#headerTitle"),main=title.querySelector(".header-title-main"),
      sub=title.querySelector(".header-title-sub"),actions=document.querySelector(".topbar-actions"),
      wrap=document.querySelector(".topbar-title-wrap"),shell=document.querySelector(".app-shell");
    return {title:rect(title),main:glyphs(main),sub:glyphs(sub),actions:rect(actions),wrap:rect(wrap),shell:rect(shell),
      mainText:main.textContent,subText:sub.textContent,overflow:document.documentElement.scrollWidth>innerWidth+1,
      textOverflow:getComputedStyle(document.querySelector("#headerTitleText")).overflowX};
  });
  assert.equal(bounds.mainText,"자동차정비산업기사");
  assert.equal(bounds.subText,"기출문제");
  assert.equal(bounds.overflow,false,"page overflow "+width);
  assert.equal(bounds.textOverflow,"visible","title must not be clipped");
  for(const b of [bounds.main,bounds.sub,bounds.actions]){
    assert.ok(b.left>=bounds.shell.left-1&&b.right<=bounds.shell.right+1,"header exceeds shell "+width+" "+JSON.stringify(bounds));
  }
  if(mobile){
    assert.ok(bounds.sub.top>=bounds.main.bottom-1,"title must be two lines "+width);
    assert.ok(Math.max(bounds.main.right,bounds.sub.right)<=bounds.actions.left+1,"title overlaps controls "+width+" "+JSON.stringify(bounds));
    assert.ok(bounds.actions.top<bounds.wrap.bottom && bounds.actions.bottom>bounds.wrap.top,"controls must be beside title "+width);
    assert.ok(Math.abs((bounds.actions.top+bounds.actions.bottom)/2-(bounds.wrap.top+bounds.wrap.bottom)/2)<=2,"controls vertically centered "+width);
  }else{
    assert.ok(Math.abs(bounds.main.top-bounds.sub.top)<2,"desktop title must be single line "+width);
    assert.ok(Math.max(bounds.main.right,bounds.sub.right)<=bounds.actions.left+1,"title overlaps controls "+width);
  }
}

async function testDevice(browser,name,viewport,mobile){
  const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,colorScheme:"light"});
  const page=await context.newPage();
  const errors=[],failed=[];
  page.on("pageerror",e=>errors.push(String(e)));
  page.on("requestfailed",r=>{if(r.url().startsWith(base.origin))failed.push(r.url()+" "+r.failure()?.errorText);});
  page.on("response",r=>{if(r.status()>=400&&r.url().startsWith(base.origin))failed.push(r.status()+" "+r.url());});
  const el=id=>page.locator("#"+id);
  const text=async id=>(await el(id).innerText()).trim();
  const visible=async id=>assert.ok(await el(id).isVisible(),id+" not visible");
  const layout=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"horizontal page overflow");
  const currentQuestion=async()=>{const q=byText.get(await text("questionText"));assert.ok(q,"unexpected question");return q;};
  const choose=async(q,correct)=>{
    const answer=q.choices[q.answer-1];
    const target=correct?answer:q.choices.find(x=>x!==answer);
    // Only match the answer text, never the concatenated number + text of a button.
    const match=el("answerChoices").locator(".choice-text").and(el("answerChoices").getByText(target,{exact:true}));
    assert.equal(await match.count(),1,"unique answer text: "+q.id+" / "+target);
    await match.click();
  };
  try{
    if(name==="desktop")await checkDeployedFiles(context);
    // Regression: button 1 + "80kPa" must not be mistaken for answer "180kPa".
    await page.setContent("<div id=\"answerChoices\"><button class=\"choice\" onclick=\"this.classList.add('selected')\"><span class=\"choice-index\">1</span><span class=\"choice-text\">80kPa</span></button><button class=\"choice\" onclick=\"this.classList.add('selected')\"><span class=\"choice-index\">2</span><span class=\"choice-text\">180kPa</span></button></div>");
    const collision={id:"selector-regression",choices:["80kPa","180kPa"],answer:2};
    await choose(collision,true);
    assert.deepEqual(await el("answerChoices").locator(".selected .choice-text").allTextContents(),["180kPa"]);
    await choose(collision,false);
    assert.deepEqual(await el("answerChoices").locator(".selected .choice-text").allTextContents(),["80kPa","180kPa"]);
    console.log("PASS "+name+" exact answer text selector (80kPa / 180kPa)");
    await page.goto(base.href,{waitUntil:"domcontentloaded"});
    await page.waitForFunction(n=>document.querySelector("#bankLoadStatus")?.textContent.includes(n+"문항"),expected.length);
    await visible("homeView");await layout();
    await visible("conceptHomeSection");
    assert.equal(await page.locator("#homeView .home-feature-card").count(),3);
    assert.equal(await el("demoTitle").count(),0);
    assert.equal(await page.locator(".brand-mark").count(),0);
    assert.equal(await el("bankEntryBtn").count(),0);
    assert.equal(await el("bankView").count(),0);
    assert.match(await el("headerTitle").evaluate(e=>getComputedStyle(e,"::before").backgroundImage),/automotive-icon\.png/);
    assert.equal(await page.locator("#homeView #trackPast,#homeView #trackExpected,#homeView #wrongEntryBtn").count(),0);
    assert.equal(await page.locator("#homeView .home-feature-stack .home-feature-card").allTextContents().then(a=>a.map(x=>x.trim()).join("|")),"핵심 단어 카드|한손노트");
    await el("coreCardEntryBtn").click();
    await page.waitForURL("**/core-cards/index.html");
    await visible("cardGrid");
    assert.equal(await text("heroCount"),"105");
    assert.equal(await page.locator(".core-card").count(),mobile?1:3);
    await page.locator(".card-action.important").first().click();
    await page.locator(".card-action.memorized").first().click();
    assert.equal(await text("importantCount"),"1");assert.equal(await text("memorizedCount"),"1");
    await el("importantStatBtn").click();assert.equal(await page.locator(".core-card").count(),1);
    await el("registeredStatBtn").click();
    await el("subjectButton").click();
    await page.locator('.subject-option[data-code="eco"]').click();assert.equal(await text("heroCount"),"96");
    await el("cardSearch").fill("회생제동");assert.ok((await page.locator(".core-card h2").allTextContents()).some(t=>t.includes("회생제동")));
    await page.screenshot({path:path.join(out,name+"-core-cards.png"),fullPage:true});
    assert.equal(await page.locator(".appbar-actions .unified-home svg").count(),1);
    assert.equal(await page.locator(".appbar-actions .unified-home").innerText(),"");
    await page.locator(".appbar-actions .home-btn").click();
    await page.waitForFunction(n=>document.querySelector("#bankLoadStatus")?.textContent.includes(n+"문항"),expected.length);
    await el("handNoteEntryBtn").click();await page.waitForURL("**/hand-note/index.html");
    await visible("noteHome");assert.equal(await page.locator(".study-note-entry").count(),4);
    assert.match(await text("noteTotal"),/108페이지/);
    for(const [subject,count] of [["engine",29],["chassis",23],["electrical",28],["eco",28]]){
      await page.locator('[data-subject="'+subject+'"]').click();await visible("noteReader");
      assert.equal(await text("noteRange"),"1 / "+count);
      assert.ok(await page.locator(".point-block").count()>0);assert.ok(await el("notePrev").isDisabled());
      assert.equal(await page.locator(".top-actions .unified-home svg").count(),1);
      assert.equal(await page.locator(".top-actions .unified-home").innerText(),"");
      const diagramCount=await page.evaluate(()=>window.AutomotiveNoteDiagrams.rows.length);
      assert.equal(diagramCount,20);
      const target=await page.evaluate(s=>{const n=window.AutomotiveHandNote.buildNotes(window.CORE_WORD_CARD_BANK).find(x=>x.code===s);const d=window.AutomotiveNoteDiagrams.rows.find(d=>d.id.startsWith("auto-card-"+s+"-"));const p=n.pages.find(p=>p.points.some(q=>q.id===d.id));return {part:p.partId,point:p.pointNumber-1,id:d.id}},subject);
      await el("notePart").selectOption(target.part);await el("notePoint").selectOption({index:target.point});
      assert.ok(await page.locator('[data-diagram-id="'+target.id+'"] svg').isVisible());await layout();
      await el("notePart").selectOption({index:0});await el("notePoint").selectOption({index:0});
      const seek=el("noteSeek"),rect=await seek.boundingBox(),mid=1+Math.round((count-1)/2);
      const xFor=n=>rect.x+10+(rect.width-20)*(n-1)/(count-1);
      const y=rect.y+rect.height/2;
      await page.mouse.move(xFor(mid),y);await visible("noteSeekPreview");
      assert.match(await text("noteSeekPreviewPart"),new RegExp("^"+mid+" / "+count));
      assert.ok((await text("noteSeekPreviewTitle")).length>0);
      assert.equal(await text("noteRange"),"1 / "+count,"hover must not navigate");
      await page.mouse.click(xFor(mid),y);assert.equal(await text("noteRange"),mid+" / "+count);
      await page.mouse.move(xFor(mid),y);await page.mouse.down();await page.mouse.move(xFor(count),y,{steps:6});
      assert.match(await text("noteSeekPreviewPart"),new RegExp("^"+count+" / "+count));
      assert.equal(await text("noteRange"),mid+" / "+count,"drag previews before release");
      await page.mouse.up();assert.equal(await text("noteRange"),count+" / "+count);
      assert.ok(await el("noteNext").isDisabled());
      await seek.focus();await seek.press("Home");assert.equal(await text("noteRange"),"1 / "+count);
      await seek.press("ArrowRight");assert.equal(await text("noteRange"),"2 / "+count);
      await seek.press("Home");assert.equal(await text("noteRange"),"1 / "+count);
      if(mobile){await page.touchscreen.tap(xFor(mid),y);assert.equal(await text("noteRange"),mid+" / "+count);}
      await el("notePart").selectOption({index:0});await el("notePoint").selectOption({index:0});
      await el("noteNext").click();assert.equal(await text("noteRange"),"2 / "+count);
      await el("noteBack").click();await visible("noteHome");
      await page.locator('[data-subject="'+subject+'"]').click();assert.equal(await text("noteRange"),"2 / "+count);
      await el("notePart").selectOption({index:1});
      assert.match(await text("partLabel"),/PART 02/);
      await el("notePoint").selectOption({index:0});
      await el("noteSources").locator("summary").click();assert.ok((await text("noteSourceIds")).includes("concept-"));
      await el("noteSources").locator("summary").click();
      await page.locator('[data-size="large"]').click();await layout();
      await page.locator('[data-size="normal"]').click();
      await el("noteBack").click();
    }
    await page.locator('[data-subject="engine"]').click();
    await page.screenshot({path:path.join(out,name+"-hand-note.png"),fullPage:true});
    await page.reload();await visible("noteHome");
    await page.locator('[data-subject="engine"]').click();assert.match(await text("partLabel"),/PART 02/);
    await page.locator(".top-actions a.back").click();
    await page.waitForFunction(n=>document.querySelector("#bankLoadStatus")?.textContent.includes(n+"문항"),expected.length);
    assert.equal(await el("homeSubjectTitle").innerText(),"과목별 예상문제");
    assert.equal(await el("subjectGrid").locator(".subject-card").count(),4);
    for(const b of manifest.banks.filter(b=>b.track==="expected")){
      const subjectCount=expected.filter(q=>q.subject===b.subject).length;
      assert.equal(subjectCount,b.count);
    }
    assert.match(await text("bankLoadStatus"),/1,440문항 자동 연결 완료/);
    for(const card of await el("subjectGrid").locator(".subject-card").all())assert.match(await card.innerText(),/360문항/);
    assert.equal(await page.locator('input[type=file]').count(),0);

    // Inspect actual glyph bounds (not only scrollWidth) so hidden title clipping fails.
    for(const width of (mobile?[320,360,375,390,430,560,768,820]:[821,1024,1440])){
      await page.setViewportSize({width,height:viewport.height});
      for(const size of ["small","normal","large"]){
        await page.locator('[data-reading-size="'+size+'"]').click();
        await checkHeader(page,width,width<=820);
        const layoutInfo=await page.evaluate(()=>{
          const bounds=e=>e.getBoundingClientRect();
          const contained=(parent,child)=>{const p=bounds(parent),c=bounds(child);return c.left>=p.left-1&&c.right<=p.right+1&&c.top>=p.top-1&&c.bottom<=p.bottom+1;};
          const cards=[...document.querySelectorAll("#homeView .subject-card,#homeView .concept-card")];
          return {contained:cards.every(c=>[...c.querySelectorAll("button,strong,span")].every(e=>contained(c,e))),
            buttons:cards.every(c=>c.querySelectorAll("button").length===3),
            overflow:document.documentElement.scrollWidth>innerWidth+1};
        });
        assert.deepEqual(layoutInfo,{contained:true,buttons:true,overflow:false},"home card layout "+width);
        const columns=width>820?3:width>560?2:1;
        for(const id of ["subjectGrid","conceptGrid"]){
          assert.equal(await el(id).evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(" ").length),columns,"reference grid columns "+id+" "+width);
        }
        const feature=await page.locator(".home-feature-grid").evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(" ").length);
        assert.equal(feature,width>720?2:1,"reference feature columns "+width);
      }
    }
    await page.setViewportSize(viewport);
    await page.locator('[data-reading-size="normal"]').click();
    await checkHeader(page,viewport.width,mobile);
    console.log("PASS "+name+" responsive header: unclipped title, control layout and A-/A/A+");
    await page.screenshot({path:path.join(out,name+"-home.png"),fullPage:true});
    await el("themeToggleBtn").click();
    assert.equal(await page.locator("html").getAttribute("data-theme"),"dark");
    await page.locator('[data-reading-size="large"]').click();
    await page.reload();
    await page.waitForFunction(n=>document.querySelector("#bankLoadStatus")?.textContent.includes(n+"문항"),expected.length);
    assert.equal(await page.locator("html").getAttribute("data-theme"),"dark");
    assert.ok(await page.locator("body").evaluate(b=>b.classList.contains("reading-large")));
    await el("themeToggleBtn").click();
    await page.locator('[data-reading-size="normal"]').click();
    await el("subjectGrid").locator(".subject-card").first().getByRole("button",{name:"전체 문제 보기",exact:true}).click();
    assert.equal(await text("browseMeta"),"전체 360문항");
    await el("trackExpected").click();
    assert.equal(await text("browseMeta"),"전체 28문항");
    await el("browse10Btn").click();
    await checkHeader(page,viewport.width,mobile);
    if(mobile){await page.setViewportSize({width:320,height:viewport.height});await checkHeader(page,320,true);await page.setViewportSize(viewport);}
    let firstWrong;
    for(let i=0;i<10;i++){
      await visible("quizView");await layout();
      assert.equal(await text("quizProgress"),(i+1)+" / 10");
      assert.equal(await el("answerChoices").locator(".choice").count(),4);
      const q=await currentQuestion();if(i===0)firstWrong=q.id;
      await choose(q,i!==0);
      await visible("feedback");
      assert.ok((await text("feedback")).includes(q.explanation));
      assert.equal(await el("answerChoices").locator(".choice.correct").count(),1);
      assert.equal(await el("answerChoices").locator(".choice.incorrect").count(),i===0?1:0);
      if(i===0){
        const blue=await el("answerChoices").locator(".choice.correct").evaluate(e=>getComputedStyle(e).backgroundColor);
        const red=await el("answerChoices").locator(".choice.incorrect").evaluate(e=>getComputedStyle(e).backgroundColor);
        assert.notEqual(blue,red);
        await page.screenshot({path:path.join(out,name+"-feedback.png"),fullPage:true});
      }
      await el("nextBtn").click();
    }
    await visible("resultView");assert.match(await text("resultScore"),/9 \/ 10문제/);
    assert.equal(await el("resultGrid").locator(".wrong").count(),1);
    await el("resultGrid").locator(".wrong").click();
    const review=await currentQuestion();assert.equal(review.id,firstWrong);
    await choose(review,false);await visible("reviewBackBtn");assert.ok(!(await el("nextBtn").isVisible()));
    await el("reviewBackBtn").click();await visible("resultView");
    await el("wrongEntryBtn").click();
    assert.equal(await el("wrongList").locator(".bank-question-card").count(),1);
    assert.match(await text("wrongSummary"),/누적 11회 풀이/);
    assert.match(await text("wrongList"),/오답 2회/);
    await el("wrongList").locator(".bank-question-card").click();
    assert.equal((await currentQuestion()).id,firstWrong);
    await choose(await currentQuestion(),true);assert.equal(await text("reviewBackBtn"),"오답 목록으로 돌아가기");await el("reviewBackBtn").click();
    assert.equal(await el("wrongList").locator(".bank-question-card").count(),0);
    await el("wrongScopes").getByRole("button",{name:"복습 완료",exact:true}).click();
    assert.equal(await el("wrongList").locator(".bank-question-card").count(),1);
    assert.match(await text("wrongSummary"),/누적 12회 풀이/);
    assert.equal(await el("homeBtn").locator("svg").count(),1);assert.equal(await el("homeBtn").innerText(),"");
    await el("homeBtn").click();await page.reload();
    await page.waitForFunction(n=>document.querySelector("#bankLoadStatus")?.textContent.includes(n+"문항"),expected.length);
    for(let i=0;i<4;i++){
      await el("subjectGrid").locator(".subject-card").nth(i).getByRole("button",{name:"전체 문제 보기",exact:true}).click();
      assert.equal(await text("browseMeta"),"전체 360문항");
      await el("trackExpected").click();
      assert.equal(await text("browseMeta"),"전체 28문항");
      await el("trackPast").click();
      assert.equal(await text("browseMeta"),"전체 360문항");
      await el("homeBtn").click();
    }
    await el("examEntryBtn").click();
    assert.ok(!(await el("approvedExamBtn").isDisabled()));
    await el("expectedExamBtn").click();assert.equal(await text("quizProgress"),"1 / 80");
    assert.match(await text("quizSource"),/남은 시간 (120:00|119:5[0-9])/);
    const counts={engine:0,chassis:0,electrical:0,eco:0},ids=new Set();
    for(let i=0;i<80;i++){
      const q=await currentQuestion();assert.ok(!ids.has(q.id),"duplicate exam question");ids.add(q.id);counts[q.subject]++;
      await choose(q,true);assert.ok(!(await el("feedback").isVisible()));
      if(i===0){
        const key="automotiveQuizActiveExamV1";
        const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
        const originalChoices=await el("answerChoices").locator(".choice-text").allTextContents();
        assert.ok(saved&&saved.choices[0]>0,"exam answer persisted");
        await el("nextBtn").click();await page.reload();
        await page.waitForFunction(n=>document.querySelector("#bankLoadStatus")?.textContent.includes(n+"문항"),expected.length);
        await el("resumeExamBtn").click();
        assert.equal(await text("quizProgress"),"2 / 80");
        await el("previousBtn").click();
        assert.equal(await text("quizProgress"),"1 / 80");
        assert.equal((await currentQuestion()).id,q.id);
        assert.deepEqual(await el("answerChoices").locator(".choice-text").allTextContents(),originalChoices);
        assert.equal(await el("answerChoices").locator(".selected").count(),1);
        assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).examDeadline,key),saved.examDeadline);
      }
      await el("nextBtn").click();
    }
    assert.deepEqual(counts,{engine:20,chassis:20,electrical:20,eco:20});
    await visible("resultView");assert.match(await text("resultScore"),/80 \/ 80문제/);
    assert.match(await text("resultStats"),/학습용 합격 기준 충족/);
    await layout();await page.screenshot({path:path.join(out,name+"-exam-result.png"),fullPage:true});
    await el("wrongEntryBtn").click();
    assert.match(await text("wrongSummary"),/누적 92회 풀이/);
    await el("wrongScopes").getByRole("button",{name:"전체 오답 이력",exact:true}).click();
    assert.equal(await el("wrongList").locator(".bank-question-card").count(),1);
    await layout();await page.screenshot({path:path.join(out,name+"-wrong-history.png"),fullPage:true});
    await el("homeBtn").click();
    await visible("conceptHomeSection");await visible("conceptGrid");
    assert.equal(await el("conceptGrid").locator(".concept-card").count(),4);
    assert.equal(await el("conceptGrid").locator(".concept-blank-btn").count(),4);
    assert.equal(await el("conceptGrid").locator(".concept-blank-btn").first().innerText(),"괄호문제 · 200");
    const concept=read("data/concept.json"),seen=new Set();
    for(const card of await el("conceptGrid").locator(".concept-card").all())assert.match(await card.innerText(),/200개/);
    await el("conceptGrid").locator(".concept-card").first().getByRole("button",{name:"10문제",exact:true}).click();
    for(let i=0;i<10;i++){const prompt=await text("questionText"),item=concept.find(x=>x.question===prompt);
      assert.ok(item&&item.subject==="engine"&&!seen.has(item.id));seen.add(item.id);
      await choose(item,true);await visible("feedback");await layout();await el("nextBtn").click();
    }
    assert.match(await text("resultScore"),/10 \/ 10문제/);
    const firstConceptQueue=await page.evaluate(()=>JSON.parse(localStorage.getItem("automotiveConceptRotationV1")).engine.remaining);
    assert.equal(firstConceptQueue.length,190);
    await el("resultHomeBtn").click();await page.reload();
    await page.waitForFunction(()=>document.querySelector("#bankLoadStatus")?.textContent.includes("1,440문항 자동 연결 완료"));
    
    await el("conceptGrid").locator(".concept-card").first().getByRole("button",{name:"20문제",exact:true}).click();
    for(let i=0;i<20;i++){const prompt=await text("questionText"),item=concept.find(x=>x.question===prompt);assert.ok(item&&!seen.has(item.id));seen.add(item.id);await choose(item,true);await el("nextBtn").click();}
    assert.match(await text("resultScore"),/20 \/ 20문제/);
    assert.equal(seen.size,30);
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("automotiveConceptRotationV1")).engine.remaining),firstConceptQueue.slice(20));
    await el("resultHomeBtn").click();
    await el("conceptGrid").locator(".concept-card").first().getByRole("button",{name:"괄호문제 · 200",exact:true}).click();
    assert.equal(await text("quizProgress"),"1 / 200");
    await el("homeBtn").click();
    // Actual served rotation, not a synthetic upload.
    await el("subjectGrid").locator(".subject-card").first().getByRole("button",{name:"10문제",exact:true}).click();
    let variants=[];
    for(let i=0;i<10;i++){
      await visible("quizView");await layout();
      variants.push(await text("quizAuditInfo"));
      await el("answerChoices").locator(".choice").first().click();
      await visible("feedback");
      assert.equal(await el("answerChoices").locator(".correct").count(),1);
      await el("nextBtn").click();
    }
    assert.equal(variants.filter(x=>x.includes("원본 기반")).length,5);
    assert.equal(variants.filter(x=>x.includes("재작성본")).length,5);
    assert.match(await text("resultScore"),/\/ 10문제/);
    await el("resultHomeBtn").click();await page.reload();
    await page.waitForFunction(()=>document.querySelector("#bankLoadStatus")?.textContent.includes("1,440문항 자동 연결 완료"));
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("automotiveRotationQueueV1")).engine.remaining.length),350);
    await el("examEntryBtn").click();
    const rounds=page.locator(".past-round-link");
    assert.equal(await rounds.count(),8);
    assert.deepEqual(await rounds.evaluateAll(els=>els.map(e=>new URL(e.href).searchParams.get("round"))),["2020-08-22","2020-06-06","2019-08-04","2019-04-27","2019-03-03","2018-08-19","2018-04-28","2018-03-04"]);
    assert.ok(await rounds.evaluateAll(els=>els.every(e=>new URL(e.href).origin===location.origin&&!e.target)));
    await layout();
    await el("approvedExamBtn").click();
    const rotation=await page.evaluate(()=>JSON.parse(localStorage.getItem("automotiveQuizActiveExamV1")));
    assert.equal(rotation.ids.length,80);assert.equal(new Set(rotation.ids).size,80);
    assert.equal(rotation.ids.filter(x=>x.startsWith("auto-light-")).length,40);
    for(const s of ["01","02","03","04"])assert.equal(rotation.ids.filter(x=>x.includes("-s"+s+"-")).length,20);
    const beforeCancel=await page.evaluate(()=>[localStorage.getItem("automotiveRotationQueueV1"),localStorage.getItem("automotiveQuizActiveExamV1")]);
    await el("homeBtn").click();await el("examEntryBtn").click();
    page.once("dialog",d=>d.dismiss());await el("approvedExamBtn").click();
    assert.deepEqual(await page.evaluate(()=>[localStorage.getItem("automotiveRotationQueueV1"),localStorage.getItem("automotiveQuizActiveExamV1")]),beforeCancel,"cancelled replacement must not consume questions or replace saved exam");
    console.log("PASS "+name+" actual 1440 auto-load, default 360 per subject, both variants, queue resume, mixed exam, cancelled replacement");
    // Actual review05 data: fresh browser, no file import, exact original ordering.
    const roundRequests=[];
    page.on("request",req=>{const p=new URL(req.url()).pathname,m=p.match(/\/past-exam\/data\/(\d{4}-\d{2}-\d{2})\.json$/);if(m)roundRequests.push(m[1]);});
    await page.goto(new URL("past-exam/index.html",base).href);
    await page.locator("#rounds button").first().waitFor();
    assert.deepEqual(roundRequests,[],"round selection must not fetch any round");
    assert.equal(await page.locator("#rounds button").count(),8);
    assert.equal(await page.locator('input[type="file"]').count(),0);
    const past=read("past-exam/data/2020-08-22.json").questions, heldIndex=past.findIndex(q=>q.review.status==="hold"), heldCount=past.filter(q=>q.review.status==="hold").length;
    await page.locator("#rounds button").first().click();
    await page.locator("#exam").waitFor();
    if(mobile)await page.locator("#jumpNumbers").click();
    await page.locator("#numbers button").first().waitFor();
    assert.deepEqual(roundRequests,["2020-08-22"],"only the chosen round may load");
    assert.equal(await page.locator("#numbers button").count(),80);
    await page.locator("#choices button").nth(past[0].answer-1).click();
    await page.locator("#numbers button").nth(heldIndex).click();
    assert.ok(await page.locator("#warning").isVisible());
    await page.locator("#choices button").nth(past[heldIndex].answer-1).click();
    roundRequests.length=0;await page.reload();
    await page.locator("#resume").waitFor();
    assert.deepEqual(roundRequests,[]);
    await page.locator("#resume").click();await page.locator("#exam").waitFor();
    assert.deepEqual(roundRequests,["2020-08-22"],"resume must load only the saved round");
    assert.ok((await page.locator("#position").textContent()).includes((heldIndex+1)+"/80"));
    assert.equal(await page.locator("#choices button.selected").count(),1);
    const mi=past.findIndex(q=>[q.question_html,...q.choices_html].some(s=>typeof s==="string"&&s.includes("<math")));
    if(mi>=0){if(mobile)await page.locator("#jumpNumbers").click();await page.locator("#numbers button").nth(mi).click();assert.ok(await page.locator("#exam math").count()>0)}
    const ii=past.findIndex(q=>[q.question_html,...q.choices_html].some(s=>typeof s==="string"&&s.includes("<img")));
    if(ii>=0){if(mobile)await page.locator("#jumpNumbers").click();await page.locator("#numbers button").nth(ii).click();assert.ok(await page.locator("#exam img").count()>0)}
    page.once("dialog",d=>d.accept());
    await page.locator("#submit").click();
    const summary=await page.locator("#summary").textContent();
    assert.ok(summary.includes("2/80"));assert.ok(summary.includes("1/"+(80-heldCount)));
    await page.locator("#wrong").click();assert.equal(await page.locator(".review-item").count(),79);
    const heldReviews=page.locator(".review-item").filter({has:page.locator("h3",{hasText:"채점 보류"})});assert.equal(await heldReviews.count(),heldCount);assert.equal(await heldReviews.locator(".correct,.incorrect").count(),0);
    roundRequests.length=0;await page.reload();await page.locator("#lastResult").waitFor();await page.locator("#lastResult").click();await page.locator("#results").waitFor();
    assert.ok((await page.locator("#summary").textContent()).includes("1/"+(80-heldCount)));
    assert.deepEqual(roundRequests,["2020-08-22"],"result loads only its round");
    await page.locator("#back").click();await page.locator("#lastResult").click();await page.locator("#results").waitFor();
    assert.deepEqual(roundRequests,["2020-08-22"],"same-page review must reuse cached round");
    roundRequests.length=0;await page.goto(new URL("past-exam/index.html?round=2018-03-04",base).href);
    await page.locator("#exam").waitFor();assert.match(await page.locator("#position").textContent(),/2018-03-04/);
    assert.deepEqual(roundRequests,["2018-03-04"],"direct entry loads only requested round");
    await page.evaluate(()=>{
      const originalNow=Date.now;
      const deadline=JSON.parse(localStorage.getItem("automotivePrivateExamProgressV1")).deadline;
      try {Date.now=()=>deadline;document.querySelector("#choices button").click();}
      finally {Date.now=originalNow;}
    });
    await page.locator("#results").waitFor();
    assert.match(await page.locator("#summary").textContent(),/0\/80/);
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("automotivePrivateExamLastResultV1")).answers),{},"answer at deadline must not be recorded");
    const legacy=await page.evaluate(()=>JSON.parse(localStorage.getItem("automotiveLegacyWrongHistoryV1")));
    assert.equal(Object.keys(legacy.rows).length,160-heldCount-read("past-exam/data/2018-03-04.json").questions.filter(q=>q.review.status==="hold").length);
    assert.ok(!legacy.rows[past[heldIndex].id],"held questions must not enter cumulative history");
    assert.equal(legacy.rows[past[0].id].correct,1,"reopening results must not duplicate attempts");
    const target=past.find((q,i)=>i!==0&&q.review.status!=="hold");
    await page.locator("#resultHistory").click();await page.locator("#legacyList").waitFor();
    await page.locator("#legacyDate").selectOption("2020-08-22");
    const entry=page.locator('#legacyList button[data-question-id="'+target.id+'"]');
    await entry.click();await page.locator("#practice").waitFor();
    await page.locator("#practiceChoices button").nth(target.answer-1).click();
    assert.equal(await page.locator("#practiceChoices .correct").count(),1);
    await page.locator("#practiceBack").click();assert.equal(await entry.count(),0);
    await page.locator("#legacyScope").selectOption("resolved");assert.equal(await entry.count(),1);
    await page.locator('#historyPanel a[href="../index.html?view=wrong"]').click();await visible("wrongView");
    await page.waitForFunction(()=>document.querySelector("#bankLoadStatus")?.textContent.includes("1,440문항 자동 연결 완료"));
    await page.locator("#legacyWrongLink").click();await page.locator("#legacyList").waitFor();
    assert.match(await page.locator("#legacySummary").textContent(),/복습 완료 1문항/);
    const oldTheme=await page.locator("html").getAttribute("data-theme");await page.locator("#legacyTheme").click();
    assert.notEqual(await page.locator("html").getAttribute("data-theme"),oldTheme);
    await page.locator("[data-size=large]").click();assert.equal(await page.locator("body").getAttribute("data-reading-size"),"large");
    await page.reload();await page.locator("#rounds button").first().waitFor();
    assert.equal(await page.locator("body").getAttribute("data-reading-size"),"large");
    assert.notEqual(await page.locator("html").getAttribute("data-theme"),oldTheme);await layout();
    console.log("PASS "+name+" automatic actual 640 bank, original round, math/images, resume, hold-excluded scores, direct entry, deadline guard, cumulative legacy review");
    assert.deepEqual(errors,[],"browser JS errors");assert.deepEqual(failed,[],"same-origin resource failures");
    console.log("PASS "+name+" "+viewport.width+"x"+viewport.height+" practice, wrong review, exam, theme, layout");
  }catch(e){await page.screenshot({path:path.join(out,name+"-failure.png"),fullPage:true}).catch(()=>{});throw e;}
  finally{await context.close();}
}
(async()=>{const browser=await chromium.launch({headless:true});try{await testDevice(browser,"desktop",{width:1440,height:900},false);await testDevice(browser,"mobile",{width:390,height:844},true);}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
