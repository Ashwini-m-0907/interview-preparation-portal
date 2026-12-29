/* PrepReady Mock Test & Analytics Module */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const HISTORY_KEY = "prepReadyMockHistory";
  const PASS_MARK = 40;
  const topicLabels = {
    Technical: ["HTML", "CSS", "JavaScript", "Networking", "HTML semantics"],
    Aptitude: ["Percentages", "Number series", "Profit and loss", "Time and work", "Logical reasoning"],
    HR: ["Self introduction", "Honesty", "Teamwork", "Feedback", "Company research"]
  };
  let state = null;
  let timerId = null;
  let history = loadHistory();

  function loadHistory() {
    try {
      const value = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      if (!Array.isArray(value)) return [];
      return value.filter(record =>
        record &&
        typeof record.id === "string" &&
        typeof record.date === "string" &&
        typeof record.category === "string" &&
        Number.isFinite(record.percentage) &&
        Number.isFinite(record.total) &&
        Number.isFinite(record.correct) &&
        Number.isFinite(record.wrong) &&
        Number.isFinite(record.skipped) &&
        Array.isArray(record.questions) &&
        Array.isArray(record.answers)
      ).slice(0, 50);
    } catch (error) {
      console.warn("Unable to load mock test history:", error);
      return [];
    }
  }

  function saveHistory() {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
      renderHistory();
      return true;
    } catch (error) {
      console.error("Unable to save mock test history:", error);
      alert("Your result could not be saved in this browser. Please check available storage space.");
      return false;
    }
  }

  function formatTime(seconds) { const m = Math.floor(seconds / 60); const s = seconds % 60; return `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`; }
  function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function selectedQuestions(category, count) {
    const source = category === "Mixed" ? [...questionBank.Technical, ...questionBank.Aptitude, ...questionBank.HR] : [...questionBank[category]];
    return source.slice(0, Math.min(count, source.length)).map((q, i) => ({...q, category: category === "Mixed" ? (questionBank.Technical.includes(q) ? "Technical" : questionBank.Aptitude.includes(q) ? "Aptitude" : "HR") : category, topic: topicLabels[questionBank.Technical.includes(q) ? "Technical" : questionBank.Aptitude.includes(q) ? "Aptitude" : "HR"][ (questionBank.Technical.includes(q) ? questionBank.Technical : questionBank.Aptitude.includes(q) ? questionBank.Aptitude : questionBank.HR).indexOf(q)] || `Topic ${i+1}`}));
  }
  function showInstructions() {
    const category = $("testCategory").value;
    const duration = Number($("testDuration").value);
    const count = Number($("questionCount").value);
    const questions = selectedQuestions(category, count);
    const area = $("testArea"); area.classList.remove("hidden");
    area.innerHTML = `<div class="test-instructions"><p class="eyebrow">BEFORE YOU BEGIN</p><h3>${escapeHtml(category)} mock test</h3><p>This test contains <strong>${questions.length} questions</strong> and lasts <strong>${duration} minutes</strong>.</p><ul><li>Choose one answer for each question.</li><li>Use the question palette to move between questions.</li><li>Mark questions you want to review later.</li><li>Unanswered questions count as skipped.</li><li>The test submits automatically when the timer reaches zero.</li></ul><p class="muted">Your answers and test history are saved in this browser.</p><button type="button" class="primary-btn" id="beginMockTest">Start test</button></div>`;
    $("beginMockTest").addEventListener("click", () => beginTest(category, duration, questions));
    area.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function beginTest(category, duration, questions) {
    clearInterval(timerId);
    const durationSeconds = duration * 60;
    state = {
      category,
      questions,
      answers: Array(questions.length).fill(null),
      review: Array(questions.length).fill(false),
      index: 0,
      durationSeconds,
      remaining: durationSeconds,
      startedAt: Date.now(),
      deadlineAt: Date.now() + durationSeconds * 1000,
      submitted: false
    };

    renderTest();

    timerId = setInterval(() => {
      if (!state || state.submitted) return;

      state.remaining = Math.max(
        0,
        Math.ceil((state.deadlineAt - Date.now()) / 1000)
      );

      const timer = $("mockTimer");
      if (timer) timer.textContent = formatTime(state.remaining);

      if (state.remaining <= 0) submitTest(true);
    }, 1000);
  }

  function renderTest() {
    const area = $("testArea");
    const answered = state.answers.filter(a => a !== null).length;
    const q = state.questions[state.index];
    area.innerHTML = `<div class="mock-live"><div class="mock-live-head"><div><span class="pill">${escapeHtml(state.category)}</span><h3>Mock test in progress</h3></div><div class="timer-box"><small>TIME LEFT</small><strong id="mockTimer">${formatTime(state.remaining)}</strong></div></div><div class="mock-progress"><div><span>Progress: ${answered}/${state.questions.length} answered</span><span>${Math.round(answered/state.questions.length*100)}%</span></div><div class="progress-track"><div class="progress-fill" style="width:${answered/state.questions.length*100}%"></div></div></div><div class="mock-workspace"><aside class="question-sidebar"><strong>Question palette</strong><div class="question-palette">${state.questions.map((_,i)=>`<button type="button" class="palette-btn ${i===state.index?'current':''} ${state.answers[i]!==null?'answered':''} ${state.review[i]?'review':''}" data-goto="${i}" aria-label="Go to question ${i+1}">${i+1}</button>`).join("")}</div><p class="palette-legend"><span>● Answered</span><span>● Review</span><span>● Current</span></p><p class="unanswered-count">Unanswered: <strong>${state.questions.length-answered}</strong></p></aside><section class="question-stage"><p class="eyebrow">QUESTION ${state.index+1} OF ${state.questions.length}</p><h3>${escapeHtml(q.question)}</h3><div class="mock-options">${q.options.map((option,i)=>`<label class="mock-option ${state.answers[state.index]===i?'chosen':''}"><input type="radio" name="mockAnswer" value="${i}" ${state.answers[state.index]===i?'checked':''}><span>${String.fromCharCode(65+i)}. ${escapeHtml(option)}</span></label>`).join("")}</div><div class="mock-question-actions"><button type="button" class="secondary-btn" id="markReview">${state.review[state.index]?'Remove review mark':'Mark for review'}</button><div><button type="button" class="secondary-btn" id="previousQuestion" ${state.index===0?'disabled':''}>Previous</button><button type="button" class="primary-btn" id="nextMockQuestion">${state.index===state.questions.length-1?'Finish':'Next'}</button></div></div></section></div><div class="mock-submit-row"><span>${state.questions.length-answered} question(s) unanswered</span><button type="button" class="danger-btn" id="manualSubmit">Submit test</button></div></div>`;
    area.querySelectorAll('[data-goto]').forEach(btn=>btn.addEventListener('click',()=>{state.index=Number(btn.dataset.goto);renderTest();}));
    area.querySelectorAll('input[name="mockAnswer"]').forEach(input=>input.addEventListener('change',()=>{state.answers[state.index]=Number(input.value);renderTest();}));
    $("markReview").addEventListener("click",()=>{state.review[state.index]=!state.review[state.index];renderTest();});
    $("previousQuestion").addEventListener("click",()=>{state.index=Math.max(0,state.index-1);renderTest();});
    $("nextMockQuestion").addEventListener("click",()=>{if(state.index===state.questions.length-1){confirmSubmit();}else{state.index++;renderTest();}});
    $("manualSubmit").addEventListener("click",confirmSubmit);
  }
  function confirmSubmit() {
    const unanswered = state.answers.filter(a=>a===null).length;
    if (window.confirm(`Submit this test now? ${unanswered} question(s) are unanswered.`)) submitTest(false);
  }
  function submitTest(auto) {
    if (!state || state.submitted) return;
    state.submitted = true; clearInterval(timerId);
    const correct = state.questions.filter((q,i)=>state.answers[i]===q.answer).length;
    const wrong = state.questions.filter((q,i)=>state.answers[i]!==null && state.answers[i]!==q.answer).length;
    const skipped = state.questions.length-correct-wrong;
    const percentage = Math.round(correct/state.questions.length*100);
    const elapsed = Math.max(0,Math.round((Date.now()-state.startedAt)/1000));
    const record = { id: `${Date.now()}-${Math.random().toString(16).slice(2,7)}`, date: new Date().toISOString(), category: state.category, total: state.questions.length, correct, wrong, skipped, percentage, durationSeconds: state.durationSeconds, timeTaken: Math.min(elapsed,state.durationSeconds), passed: percentage>=PASS_MARK, answers: state.answers.slice(), review: state.review.slice(), questions: state.questions.map(q=>({question:q.question,options:q.options,answer:q.answer,explanation:q.explanation,category:q.category,topic:q.topic})) , autoSubmitted:auto };
    history.unshift(record); history=history.slice(0,50); saveHistory();
    if (typeof stats !== "undefined") {
      stats.tests += 1;
      stats.answered += record.total;
      stats.correct += record.correct;
      if (typeof saveStats === "function") saveStats();
    }
    if (typeof addActivity === "function") addActivity(`Completed ${record.category} mock test — ${record.correct}/${record.total}`);
    renderResult(record); state=null;
  }
  function renderResult(r) {
    const categoryStats = ["Technical","Aptitude","HR"].map(cat=>{const qs=r.questions.map((q,i)=>({q,i})).filter(x=>x.q.category===cat); const right=qs.filter(x=>r.answers[x.i]===x.q.answer).length; return {cat,total:qs.length,right,pct:qs.length?Math.round(right/qs.length*100):0};}).filter(x=>x.total);
    const topicMap={};
    const topicRecords=[...history.filter(item=>item.id!==r.id && item.category===r.category),r];
    topicRecords.forEach(record=>{
      if(!Array.isArray(record.questions)||!Array.isArray(record.answers))return;
      record.questions.forEach((q,i)=>{
        const topic=q.topic||"General";
        topicMap[topic] ||= {total:0,attempted:0,correct:0,skipped:0};
        const stats=topicMap[topic];
        stats.total++;
        if(record.answers[i]!==null && record.answers[i]!==undefined){
          stats.attempted++;
          if(record.answers[i]===q.answer)stats.correct++;
        }else{stats.skipped++;}
      });
    });
    const ranked=Object.entries(topicMap).map(([topic,v])=>({
      topic,total:v.total,attempted:v.attempted,skipped:v.skipped,
      pct:v.attempted?Math.round(v.correct/v.attempted*100):0
    }));
    const strong=ranked.filter(x=>x.attempted>=2&&x.pct>=60).sort((a,b)=>b.pct-a.pct);
    const weak=ranked.filter(x=>x.attempted>=2&&x.pct<60).sort((a,b)=>a.pct-b.pct);
    const limited=ranked.filter(x=>x.attempted<2);
    const previous=history.find(item=>item.id!==r.id && item.category===r.category);
    const scoreDifference=previous?r.percentage-previous.percentage:0;
    const correctDifference=previous?r.correct-previous.correct:0;
    const comparisonLabel=scoreDifference>0?"Improved":scoreDifference<0?"Declined":"No change";
    const attempted=r.correct+r.wrong;
    const accuracy=attempted?Math.round(r.correct/attempted*100):0;
    const correctPct=Math.round(r.correct/r.total*100);
    const wrongPct=Math.round(r.wrong/r.total*100);
    const skippedPct=Math.round(r.skipped/r.total*100);
    $("testArea").innerHTML=`<div class="result-panel" id="printableReport"><div class="result-heading"><p class="eyebrow">TEST COMPLETED ${r.autoSubmitted?'· AUTO SUBMITTED':''}</p><h3>Your result summary</h3><span class="result-status ${r.passed?'passed':'failed'}">${r.passed?'PASS':'NEEDS IMPROVEMENT'}</span></div><div class="result-score-grid"><div class="result-score"><strong>${r.percentage}%</strong><span>Overall score</span></div><div><strong>${r.correct}/${r.total}</strong><span>Correct</span></div><div><strong>${r.wrong}</strong><span>Wrong</span></div><div><strong>${r.skipped}</strong><span>Skipped</span></div><div><strong>${formatTime(r.timeTaken)}</strong><span>Time taken</span></div></div><h4>Answer distribution</h4><div class="answer-distribution"><div><div class="distribution-label"><strong>Correct</strong><span>${r.correct} ? ${correctPct}%</span></div><div class="distribution-track"><div class="distribution-correct" style="width:${correctPct}%"></div></div></div><div><div class="distribution-label"><strong>Incorrect</strong><span>${r.wrong} ? ${wrongPct}%</span></div><div class="distribution-track"><div class="distribution-wrong" style="width:${wrongPct}%"></div></div></div><div><div class="distribution-label"><strong>Skipped</strong><span>${r.skipped} ? ${skippedPct}%</span></div><div class="distribution-track"><div class="distribution-skipped" style="width:${skippedPct}%"></div></div></div></div><p class="accuracy-summary">Answer accuracy: <strong>${accuracy}%</strong> (${attempted} attempted questions)</p><h4>Category performance</h4><div class="category-results">${categoryStats.map(c=>`<div class="category-result"><div><strong>${c.cat}</strong><span>${c.right}/${c.total} · ${c.pct}%</span></div><div class="analytics-track"><div style="width:${c.pct}%"></div></div></div>`).join("")}</div><h4>Topic analysis</h4><div class="topic-columns"><div><strong>Strong topics</strong>${strong.length?strong.map(t=>`<p>? ${escapeHtml(t.topic)} ? ${t.pct}%</p>`).join(""):'<p class="muted">No strong topic identified yet.</p>'}</div><div><strong>Topics to improve</strong>${weak.length?weak.map(t=>`<p>? ${escapeHtml(t.topic)} ? ${t.pct}%</p>`).join(""):'<p class="muted">No weak topic identified yet.</p>'}</div><div><strong>More attempts needed</strong>${limited.length?limited.map(t=>`<p>${escapeHtml(t.topic)} ? ${t.attempted} attempted, ${t.skipped} skipped</p>`).join(""):'<p class="muted">All topics have enough attempts.</p>'}</div></div>${previous?`<h4>Comparison with previous ${escapeHtml(r.category)} test</h4><div class="comparison-panel"><div><span>Previous score</span><strong>${previous.percentage}%</strong></div><div><span>Current score</span><strong>${r.percentage}%</strong></div><div><span>Score change</span><strong class="${scoreDifference>0?'comparison-up':scoreDifference<0?'comparison-down':'comparison-neutral'}">${scoreDifference>0?'+':''}${scoreDifference} percentage points</strong></div><div><span>Correct answer change</span><strong>${correctDifference>0?'+':''}${correctDifference}</strong></div><p>${comparisonLabel}</p></div>`:''}<p class="muted result-date">Completed ${new Date(r.date).toLocaleString()}</p></div><div class="result-actions"><button type="button" class="primary-btn" id="downloadReport">Download PDF report</button><button type="button" class="secondary-btn" id="downloadResultCSV">Download CSV report</button><button type="button" class="secondary-btn" id="retakeTest">Retake test</button><button type="button" class="secondary-btn" id="reviewAnswers">Review answers</button></div><div id="answerReview" class="answer-review hidden"></div>`;
    $("downloadResultCSV")?.addEventListener("click",()=>{
      const headers=["Question No","Question","Your Answer","Correct Answer","Status","Topic","Explanation"];
      const rows=r.questions.map((q,i)=>{
        const answer=r.answers[i];
        const skipped=answer===null||answer===undefined;
        const correct=!skipped&&answer===q.answer;
        return [
          i+1,q.question,
          skipped?"Skipped":q.options[answer],
          q.options[q.answer],
          skipped?"Skipped":correct?"Correct":"Incorrect",
          q.topic||"General",q.explanation||""
        ];
      });
      const csv=[headers,...rows].map(row=>
        row.map(value=>'"'+String(value??"").replace(/"/g,'""')+'"').join(",")
      ).join("\\r\\n");
      const blob=new Blob(["\\uFEFF"+csv],{type:"text/csv;charset=utf-8;"});
      const url=URL.createObjectURL(blob);
      const link=document.createElement("a");
      link.href=url;
      link.download="mock-test-result-"+r.category.toLowerCase()+".csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    });
    $("downloadReport").addEventListener("click",()=>{document.body.classList.add('printing-report');window.print();setTimeout(()=>document.body.classList.remove('printing-report'),500);});
    $("retakeTest").addEventListener("click",showInstructions);
    $("reviewAnswers").addEventListener("click",()=>{const box=$("answerReview");box.classList.toggle("hidden");box.innerHTML=r.questions.map((q,i)=>{const answer=r.answers[i];const skipped=answer===null;const correct=!skipped&&answer===q.answer;const status=skipped?"Skipped":correct?"Correct":"Incorrect";const answerText=skipped?"Skipped":escapeHtml(q.options[answer]);return `<article class="answer-review-item ${skipped?"skipped":correct?"correct":"incorrect"}"><div class="answer-review-heading"><strong>${i+1}. ${escapeHtml(q.question)}</strong><span class="answer-review-status">${status}</span></div><p>Your answer: ${answerText}</p><p>Correct answer: ${escapeHtml(q.options[q.answer])}</p><small>${escapeHtml(q.explanation)}</small></article>`;}).join("");});
    $("testArea").scrollIntoView({behavior:"smooth",block:"start"});
  }
  function renderHistory() {
    const box=$("mockHistory"); if(!box)return;
    const filter=$("historyCategoryFilter");
    const selected=filter?filter.value:"All";
    const search=$("historySearch");
    const term=search?search.value.trim().toLowerCase():"";
    const sort=$("historySort");
    const from=$("historyDateFrom");
    const to=$("historyDateTo");
    const sortMode=sort?sort.value:"newest";
    if(!history.length){box.innerHTML='<p class="muted">No mock tests completed yet.</p>';return;}
    const fromDate=$("historyDateFrom")?.value||"";
    const toDate=$("historyDateTo")?.value||"";
    const filtered=history.filter(r=>{
      const testDate=new Date(r.date);
      const dateKey=r.date.slice(0,10);
      return (selected==="All"||r.category===selected)&&
        (!term||r.category.toLowerCase().includes(term)||testDate.toLocaleString().toLowerCase().includes(term))&&
        (!fromDate||dateKey>=fromDate)&&
        (!toDate||dateKey<=toDate);
    });
    filtered.sort((a,b)=>{
      if(sortMode==="oldest")return new Date(a.date)-new Date(b.date);
      if(sortMode==="highest")return b.percentage-a.percentage;
      if(sortMode==="lowest")return a.percentage-b.percentage;
      return new Date(b.date)-new Date(a.date);
    });
    if(!filtered.length){box.innerHTML='<p class="muted">No tests found for this category.</p>';return;}
    box.innerHTML=filtered.slice(0,10).map(r=>{
      const correctPct=r.total?Math.round(r.correct/r.total*100):0;
      return `<article class="history-item history-item-detailed"><div class="history-main"><strong>${escapeHtml(r.category)} test</strong><small>${new Date(r.date).toLocaleString()}</small><p class="history-counts"><span>${r.correct} correct</span><span>${r.wrong} incorrect</span><span>${r.skipped} skipped</span></p><div class="history-score-track"><div class="history-score-fill" style="width:${correctPct}%"></div></div><small>${correctPct}% correct - ${formatTime(r.timeTaken)} taken</small></div><div class="history-actions"><strong>${r.percentage}%</strong><span class="result-status ${r.passed?"passed":"failed"}">${r.passed?"PASS":"FAIL"}</span><button type="button" class="text-link" data-history="${escapeHtml(r.id)}">View result</button></div></article>`;
    }).join("");
    box.querySelectorAll("[data-history]").forEach(btn=>btn.addEventListener("click",()=>{
      const record=history.find(x=>x.id===btn.dataset.history);
      if(record)renderResult(record);
    }));
  }
  $("historyCategoryFilter")?.addEventListener("change",renderHistory);
  $("historySearch")?.addEventListener("input",renderHistory);
  $("historyDateFrom")?.addEventListener("change",renderHistory);
  $("historyDateTo")?.addEventListener("change",renderHistory);
  $("historySort")?.addEventListener("change",renderHistory);
  $("exportHistoryCSV")?.addEventListener("click",()=>{
    if(!history.length){
      alert("No test history available to export.");
      return;
    }
    const headers=["Date","Category","Total Questions","Correct","Incorrect","Skipped","Score (%)","Time Taken (seconds)","Result"];
    const rows=history.map(r=>[
      r.date,r.category,r.total,r.correct,r.wrong,r.skipped,
      r.percentage,r.timeTaken,r.passed?"PASS":"FAIL"
    ]);
    const csv=[headers,...rows].map(row=>
      row.map(value=>'"'+String(value??"").replace(/"/g,'""')+'"').join(",")
    ).join("\r\n");
    const blob=new Blob(["\\uFEFF"+csv],{type:"text/csv;charset=utf-8;"});
    const url=URL.createObjectURL(blob);
    const link=document.createElement("a");
    link.href=url;
    link.download="mock-test-history.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });
  $("clearHistoryFilters")?.addEventListener("click",()=>{
    const category=$("historyCategoryFilter");
    const search=$("historySearch");
    const sort=$("historySort");
    if(category)category.value="All";
    if(search)search.value="";
    if(sort)sort.value="newest";
    if(from)from.value="";
    if(to)to.value="";
    renderHistory();
  });
  function updateQuestionCountOptions() {
    const categorySelect = $("testCategory");
    const countSelect = $("questionCount");
    if (!categorySelect || !countSelect) return;
    const mixed = categorySelect.value === "Mixed";
    [...countSelect.options].forEach(option => { option.disabled = !mixed && Number(option.value) > 5; });
    if (!mixed && Number(countSelect.value) > 5) countSelect.value = "5";
  }
  document.addEventListener("DOMContentLoaded",()=>{
    const start=$("startTest");
    if(start)start.addEventListener("click",showInstructions);
    const categorySelect=$("testCategory");
    if(categorySelect)categorySelect.addEventListener("change",updateQuestionCountOptions);
    updateQuestionCountOptions();
    renderHistory();
  });
})();
