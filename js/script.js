const $ = (id) => document.getElementById(id);
let category = "Technical";
let questionIndex = 0;
let selectedAnswer = null;
let stats = JSON.parse(localStorage.getItem("prepReadyStats")) || {answered:0,correct:0,tests:0};


// PR 10: Recent Activity Tracker
let activities = JSON.parse(localStorage.getItem("prepReadyActivity")) || [];

function addActivity(message) {
  activities.unshift({
    message: message,
    time: new Date().toLocaleString()
  });

  activities = activities.slice(0, 5);
  localStorage.setItem("prepReadyActivity", JSON.stringify(activities));
  renderActivity();
}

function renderActivity() {
  const list = activityList;
  if (!list) return;

  list.innerHTML = "";

  if (activities.length === 0) {
    const empty = document.createElement("p");
    empty.className = "activity-empty";
    empty.textContent = "No activity yet. Start practicing!";
    list.appendChild(empty);
    return;
  }

  activities.forEach(activity => {
    const item = document.createElement("div");
    item.className = "activity-item";

    const message = document.createElement("strong");
    message.textContent = activity.message;

    const time = document.createElement("small");
    time.textContent = activity.time;

    item.append(message, time);
    list.appendChild(item);
  });
}
function saveStats(){ localStorage.setItem("prepReadyStats", JSON.stringify(stats)); updateDashboard(); }
function updateDashboard(){
  $("answeredCount").textContent = stats.answered;
  $("correctCount").textContent = stats.correct;
  $("testsCount").textContent = stats.tests;
  $("accuracyCount").textContent = stats.answered ? Math.round(stats.correct/stats.answered*100)+"%" : "0%";
  $("heroAnswered").textContent = stats.answered;
  $("heroProgress").style.width = (stats.answered ? Math.min(stats.answered/30*100,100) : 0)+"%";
}
function renderQuestion(){
  const list = questionBank[category];
  const q = list[questionIndex % list.length];
  selectedAnswer = null;
  $("categoryLabel").textContent = category.toUpperCase()+" PRACTICE";
  $("categoryPill").textContent = category;
  $("questionProgress").textContent = `Question ${(questionIndex % list.length)+1} of ${list.length}`;
  $("questionText").textContent = q.question;
  $("feedback").textContent = "";
  $("feedback").className = "feedback";
  $("explanation").textContent = "";
  $("explanation").classList.add("hidden");
  $("nextQuestion").disabled = true;
  $("answerOptions").innerHTML = "";
  q.options.forEach((option,index)=>{
    const button=document.createElement("button");
    button.className="option";
    button.textContent=String.fromCharCode(65+index)+". "+option;
    button.addEventListener("click",()=>chooseAnswer(index,button));
    $("answerOptions").appendChild(button);
  });
}
function chooseAnswer(index,button){
  if(selectedAnswer!==null)return;
  selectedAnswer=index;
  const q=questionBank[category][questionIndex % questionBank[category].length];
  [...$("answerOptions").children].forEach((el,i)=>{
    el.disabled=true;
    if(i===q.answer)el.classList.add("correct");
  });
  if(index===q.answer){
    stats.correct++; $("feedback").textContent="Correct! Well done."; $("feedback").classList.add("good");
  }else{
    button.classList.add("wrong"); $("feedback").textContent="Not quite. Review the explanation."; $("feedback").classList.add("bad");
  }
  stats.answered++; addActivity("Answered a " + category + " practice question"); saveStats(); $("nextQuestion").disabled=false;
}
$("nextQuestion").addEventListener("click",()=>{questionIndex++;renderQuestion();});
$("showAnswer").addEventListener("click",()=>{
  const q=questionBank[category][questionIndex % questionBank[category].length];
  $("explanation").textContent="Explanation: "+q.explanation;
  $("explanation").classList.remove("hidden");
});
document.querySelectorAll(".category-card").forEach(card=>{
  card.addEventListener("click",()=>{
    category=card.dataset.category; questionIndex=0;
    document.querySelectorAll(".category-card").forEach(c=>c.classList.remove("selected"));
    card.classList.add("selected"); $("testCategory").value=category; renderQuestion();
  });
});

$("startTest").addEventListener("click",()=>{
  const testCategory=$("testCategory").value;
  const questions=questionBank[testCategory].slice(0,5);
  const area=$("testArea"); area.classList.remove("hidden"); area.innerHTML="";
  const title=document.createElement("h3"); title.textContent=testCategory+" mock test"; area.appendChild(title);
  const form=document.createElement("form");
  questions.forEach((q,i)=>{
    const wrap=document.createElement("div"); wrap.className="test-question";
    const p=document.createElement("p"); p.textContent=`${i+1}. ${q.question}`; wrap.appendChild(p);
    q.options.forEach((option,j)=>{
      const label=document.createElement("label");
      const radio=document.createElement("input"); radio.type="radio"; radio.name="q"+i; radio.value=j; radio.required=true;
      label.append(radio,document.createTextNode(" "+option)); wrap.appendChild(label);
    });
    form.appendChild(wrap);
  });
  const submit=document.createElement("button"); submit.type="submit"; submit.className="primary-btn"; submit.textContent="Submit test"; form.appendChild(submit);
  form.addEventListener("submit",event=>{
    event.preventDefault(); let score=0;
    questions.forEach((q,i)=>{const picked=form.querySelector(`input[name="q${i}"]:checked`);if(picked&&Number(picked.value)===q.answer)score++;});
    stats.tests++; stats.answered+=questions.length; stats.correct+=score; addActivity("Completed " + testCategory + " mock test - Score: " + score + "/" + questions.length); saveStats();
    const result=document.createElement("p"); result.className="test-result"; result.textContent=`Your score: ${score} / ${questions.length}`;
    form.replaceWith(result);
  });
  area.appendChild(form);
});
updateDashboard(); renderActivity(); renderQuestion();
