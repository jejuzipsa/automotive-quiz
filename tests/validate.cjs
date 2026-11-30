"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const html=read("index.html"),app=read("app.js");
new vm.Script(app,{filename:"app.js"});
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
assert.equal(new Set(ids).size,ids.length,"duplicate element IDs");
for(const match of app.matchAll(/\$\("([^"]+)"\)/g))
  assert(ids.includes(match[1]),"missing HTML id "+match[1]);
for(const forbidden of ["personalTextBankInput","vendor/jszip.min.js","personal-text-bank.js"]){
  assert(!html.includes(forbidden),"legacy ZIP/public import must not return: "+forbidden);
}
assert.ok(!html.includes('type="file"'),"no file picker required");
const rotationSubjects=["engine","chassis","electrical","eco"],rotationIds=new Set();
for(const subject of rotationSubjects){
  const bank=JSON.parse(read("data/rotation/light/"+subject+".json"));
  assert.equal(bank.length,180);
  for(const q of bank){
    assert.equal(q.subject,subject);assert.ok(!rotationIds.has(q.id));rotationIds.add(q.id);
    assert.ok(q.question.trim()&&q.explanation.trim());
    assert.equal(q.choices.length,4);assert.ok(q.choices.every(x=>x.trim()));
    assert.ok([1,2,3,4].includes(q.answer));
  }
}
assert.equal(rotationIds.size,720);
const manifest=JSON.parse(read("data/manifest.json"));
assert.equal(manifest.version,1);
const baseFiles=new Set(["data/expected/engine.json","data/expected/chassis.json",
  "data/expected/electrical.json","data/expected/eco.json","data/demo.json","data/concept.json"]);
assert.ok(manifest.banks.length>=6 && manifest.banks.length<=10);
assert.equal(new Set(manifest.banks.map(entry=>entry.file)).size,manifest.banks.length,"duplicate manifest files");
for(const file of baseFiles)assert.ok(manifest.banks.some(entry=>entry.file===file),"missing base "+file);
const idsSeen=new Set(),counts={};
for(const entry of manifest.banks){
  const approvedMatch=entry.file.match(/^data\/past\/approved\/(engine|chassis|electrical|eco)\.json$/);
  assert.ok(baseFiles.has(entry.file)||approvedMatch,"unapproved bank path: "+entry.file);
  if(approvedMatch){assert.equal(entry.track,"past");assert.equal(entry.subject,approvedMatch[1]);}
  const arr=JSON.parse(read(entry.file));
  assert.equal(arr.length,entry.count);
  for(const q of arr){
    assert.ok(q.id&&!idsSeen.has(q.id),"duplicate/missing id: "+q.id);
    idsSeen.add(q.id);
    assert.equal(q.track,entry.track);
    if(entry.subject)assert.equal(q.subject,entry.subject);
    assert.ok(["engine","chassis","electrical","eco"].includes(q.subject));
    assert.ok(q.question&&q.explanation);
    assert.ok(Array.isArray(q.choices)&&q.choices.length===4&&q.choices.every(Boolean));
    assert.ok(Number.isInteger(q.answer)&&q.answer>=1&&q.answer<=4);
    if(q.track==="expected"){
      assert.equal(q.origin,"original_practice");
      assert.equal(q.publishable,true);
      assert.equal(q.review_status,"editorial_draft");
    }
    if(q.track==="past"){
      assert.equal(q.publishable,true,"only approved past releases");
      assert.equal(q.review_status,"approved");
      assert.equal(q.technical_answer_status,"independently_approved");
      assert.equal(q.rights_cleared,true);
      assert.notEqual(q.subject_classification_review?.status,"hold_do_not_publish");
    }
    counts[q.track]=(counts[q.track]||0)+1;
  }
}
assert.equal(counts.expected,112);
assert.equal(counts.demo,8);
assert.equal(counts.concept,800);
assert.ok(!counts.past || counts.past<=720);
for(const asset of ["styles.css","quiz-utils.js","app.js","data/manifest.json"])
  assert(fs.existsSync(path.join(root,asset)),"missing "+asset);
console.log("PASS: separate expected/concept manifest, 720 additional rotation records, no file picker, DOM references.");

// QA67 public bank editorial-review ledger consistency (not expert certification).
{
  const audit=JSON.parse(read("data/qa/technical-qa67-public-practice-review.json"));
  const publicExpected=["engine","chassis","electrical","eco"].flatMap(s=>JSON.parse(read("data/expected/"+s+".json")));
  const map=new Map(publicExpected.map(q=>[q.id,q]));
  assert.equal(audit.reviewed.length,112);assert.equal(new Set(audit.reviewed.map(q=>q.id)).size,112);
  assert.equal(audit.changed.length,8);
  for(const row of audit.reviewed){const q=map.get(row.id);assert.ok(q);assert.equal(q.answer,row.answer);assert.equal(q.choices[q.answer-1],row.correct_choice);assert.equal(row.independent_expert_approved,false);}
  for(const row of audit.changed){const q=map.get(row.id);for(const k of ["question","choices","answer","explanation"])assert.deepEqual(q[k],row.after[k]);assert.equal(row.before.answer,row.after.answer);}
}

// QA72: source links, unique blank prompts, choice uniqueness and per-subject distribution.
{
 const qs=JSON.parse(read("data/concept.json")),a=JSON.parse(read("data/qa/qa72-concept-expansion.json"));
 const expected=new Map(["engine","chassis","electrical","eco"].flatMap(s=>JSON.parse(read("data/expected/"+s+".json"))).map(q=>[q.id,q]));
 assert.equal(a.added.length,44);assert.equal(new Set(a.added.map(x=>x.id)).size,44);
 assert.equal(new Set(qs.map(q=>q.question)).size,800);
 for(const subject of ["engine","chassis","electrical","eco"])assert.equal(qs.filter(q=>q.subject===subject).length,200);
 for(const q of qs){assert.equal((q.question.match(/\(    \)/g)||[]).length,1);assert.equal(new Set(q.choices).size,4);}
 for(const row of a.added){const q=qs.find(q=>q.id===row.id),source=expected.get(row.source_expected_id);assert.ok(q&&source);assert.equal(q.subject,source.subject);assert.equal(q.source_expected_id,source.id);assert.equal(row.source_correct_choice,source.choices[source.answer-1]);assert.equal(q.choices[q.answer-1],row.correct_choice);assert.equal(q.review_status,"editorial_draft");assert.equal(row.independent_expert_approved,false);}
 const sourceMap=new Map(expected);
 for(let round=1;round<=9;round++){
   const prefix=round===1?"":"round"+String(round).padStart(2,"0")+"/";
   for(const subject of ["engine","chassis","electrical","eco"])
     for(const q of JSON.parse(read("data/past/drafts/"+prefix+subject+".json")))sourceMap.set(q.id,q);
 }
 const added=qs.filter(q=>q.source_question_id);
 assert.equal(added.length,752);
 for(const q of added){
   const source=sourceMap.get(q.source_question_id);assert.ok(source,"missing concept source "+q.id);
   assert.equal(q.subject,source.subject,"source subject mismatch "+q.id);
   assert.equal(q.origin,"original_concept_practice");assert.ok(q.explanation.trim());
 }
 console.log("PASS: 800 concept blanks, 200 per subject, 752 new source-linked items, original 48 retained");
}

// QA73: current 48-record review ledger and unchanged correct answers.
{
 const qs=JSON.parse(read("data/concept.json")),a=JSON.parse(read("data/qa/qa73-concept-quality-review.json")),map=new Map(qs.map(q=>[q.id,q]));
 assert.equal(a.reviewed.length,48);assert.equal(new Set(a.reviewed.map(q=>q.id)).size,48);assert.equal(a.changed.length,18);
 for(const row of a.reviewed){const q=map.get(row.id);assert.ok(q);assert.equal(q.answer,row.answer);assert.equal(q.choices[q.answer-1],row.correct_choice);assert.equal(row.independent_expert_approved,false);}
 for(const row of a.changed){const q=map.get(row.id);for(const k of ["question","choices","answer","explanation"])assert.deepEqual(q[k],row.after[k]);assert.equal(row.before.answer,row.after.answer);assert.equal(row.before.choices[row.before.answer-1],row.after.choices[row.after.answer-1]);}
}

// Engine review batch 2: verify the new ledger and corrected shim answer.
{
 const qs=JSON.parse(read("data/rotation/light/engine.json")),ledger=JSON.parse(read("data/qa/engine-targeted-review-20261127-batch2.json"));
 const map=new Map(qs.map(q=>[q.id,q]));
 assert.equal(ledger.screened,50);assert.equal(ledger.changed,ledger.changes.length);assert.equal(new Set(ledger.changes.map(c=>c.id)).size,ledger.changed);
 for(const c of ledger.changes){const q=map.get(c.id);assert.ok(q);for(const k of ["question","choices","answer","explanation"])assert.deepEqual(q[k],c.after[k]);}
 const shim=map.get("auto-light-r04-s01-q02");assert.equal(shim.answer,1);assert.equal(shim.choices[0],"기존보다 0.10mm 더 두꺼운 심");
}

// Engine review batch 3: ledger consistency and stable answer positions.
{
 const qs=JSON.parse(read("data/rotation/light/engine.json")),audit=JSON.parse(read("data/qa/engine-targeted-review-20261127-batch3.json")),map=new Map(qs.map(q=>[q.id,q]));
 assert.equal(audit.screened,100);assert.equal(audit.changed,audit.changes.length);assert.equal(new Set(audit.changes.map(c=>c.id)).size,audit.changed);
 for(const c of audit.changes){const q=map.get(c.id);assert.ok(q&&q.round>=5&&q.round<=9);for(const k of ["question","choices","answer","explanation"])assert.deepEqual(q[k],c.after[k]);assert.equal(c.before.answer,c.after.answer);}
}

// Targeted engine rebuilt corrections.
{
 const audit=JSON.parse(read("data/qa/engine-rebuilt-corrections-20261127.json"));assert.equal(audit.screened,180);assert.equal(audit.items.length,16);assert.equal(new Set(audit.items.map(p=>p.id)).size,16);
 for(const p of audit.items){const m=p.id.match(/^auto-made-r(0[1-9])-s01-q(\d{2})$/);assert.ok(m);const prefix=m[1]==="01"?"":"round"+m[1]+"/";const q=JSON.parse(read("data/past/drafts/"+prefix+"engine.json")).find(x=>x.id===p.id),e=JSON.parse(read("data/explanations/drafts/"+prefix+"engine.json")).find(x=>x.id===p.id);assert.ok(q&&e);assert.deepEqual(p.before,{question:q.question,choices:q.choices,answer:q.answer,reason:e.reason});assert.equal(p.after.answer,q.answer);assert.equal(p.after.choices.length,4);assert.equal(new Set(p.after.choices).size,4);assert.ok(p.after.reason.trim());}
 const q=JSON.parse(read("data/rotation/light/engine.json")).find(q=>q.id===audit.light_followup.id);for(const k of ["question","choices","answer","explanation"])assert.deepEqual(q[k],audit.light_followup.after[k]);
}

// Legacy engine review: retain original answers, status and source explanation.
{
 const audit=JSON.parse(read("data/qa/engine-legacy-review-20261129.json"));assert.equal(audit.expected_screened,28);assert.equal(audit.legacy_screened_text,160);assert.equal(audit.changes.length,25);
 const all=Object.keys(audit.hold_by_date).flatMap(d=>JSON.parse(read("past-exam/data/"+d+".json")).questions);const engine=all.filter(q=>q.original_subject==="legacy_engine"),map=new Map(engine.map(q=>[q.id,q]));assert.equal(all.length,640);assert.equal(all.filter(q=>q.review.status==="hold").length,72);assert.equal(engine.length,160);assert.equal(engine.filter(q=>q.review.status==="hold").length,23);
 for(const q of engine.filter(q=>q.review.status==="hold"))assert.ok(q.review.study_explanation&&q.review.study_explanation.trim());
 for(const c of audit.changes){const q=map.get(c.id);assert.ok(q);assert.equal(q.review.status,c.status);assert.equal(q.answer,c.answer);assert.equal(q.review.study_explanation,c.after);assert.equal(q.answer,q.review.source_answer);}
}

// Targeted engine study material review: current quiz data matches the correction record.
{
 const a=JSON.parse(read("data/qa/engine-learning-material-review-20261130.json")),qs=JSON.parse(read("data/concept.json")),map=new Map(qs.map(q=>[q.id,q]));
 assert.equal(a.concept_screened,200);assert.equal(a.cards_screened,105);assert.equal(a.concept_changes.length,18);assert.equal(a.calculation_checks.length,60);
 for(const c of a.concept_changes){const q=map.get(c.id);assert.ok(q&&q.subject==="engine");for(const k of ["question","choices","answer","explanation"])assert.deepEqual(q[k],c.after[k]);assert.equal(c.before.answer,c.after.answer);assert.equal(c.before.choices[c.before.answer-1],q.choices[q.answer-1]);}
 for(const c of a.calculation_checks){const q=map.get(c.id);assert.ok(q);assert.equal(q.choices[q.answer-1],c.actual);assert.ok(Math.abs(parseFloat(c.actual.replace(/,/g,""))-c.expected)<=0.001);}
}

// Chassis review batch 1: verified ledger and stable answer positions.
{
 const a=JSON.parse(read("data/qa/chassis-light-review-20261130-batch1.json")),qs=JSON.parse(read("data/rotation/light/chassis.json")),map=new Map(qs.map(q=>[q.id,q]));assert.equal(a.screened,40);assert.equal(a.changed,40);assert.equal(a.changes.length,40);assert.equal(new Set(a.changes.map(c=>c.id)).size,40);assert.equal(qs.length,180);
 for(const c of a.changes){const q=map.get(c.id);assert.ok(q&&q.round>=1&&q.round<=2);for(const k of ["question","choices","answer","explanation"])assert.deepEqual(q[k],c.after[k]);assert.equal(c.before.answer,c.after.answer);assert.equal(q.source_question_id,c.source_question_id);}
}

// Chassis review batch 2: ledger consistency and stable answer positions.
{
 const a=JSON.parse(read("data/qa/chassis-light-review-20261130-batch2.json")),qs=JSON.parse(read("data/rotation/light/chassis.json")),map=new Map(qs.map(q=>[q.id,q]));assert.equal(a.screened,60);assert.equal(a.changed,58);assert.equal(a.changes.length,a.changed);assert.equal(new Set(a.changes.map(c=>c.id)).size,a.changed);
 for(const c of a.changes){const q=map.get(c.id);assert.ok(q&&q.round>=3&&q.round<=5);for(const k of ["question","choices","answer","explanation"])assert.deepEqual(q[k],c.after[k]);assert.equal(c.before.answer,c.after.answer);assert.equal(q.source_question_id,c.source_question_id);}
}

// Chassis review batch 3: verify corrected rows and stable identities.
{
 const a=JSON.parse(read("data/qa/chassis-light-review-20261130-batch3.json")),qs=JSON.parse(read("data/rotation/light/chassis.json")),map=new Map(qs.map(q=>[q.id,q]));assert.equal(a.screened,80);assert.equal(a.changed,76);assert.equal(a.changes.length,a.changed);assert.equal(new Set([...a.changes.map(c=>c.id),...a.unchanged]).size,80);assert.equal(qs.length,180);
 for(const c of a.changes){const q=map.get(c.id);assert.ok(q&&q.round>=6&&q.round<=9);for(const k of ["question","choices","answer","explanation"])assert.deepEqual(q[k],c.after[k]);assert.equal(c.before.answer,c.after.answer);assert.equal(q.source_question_id,c.source_question_id);}
}
