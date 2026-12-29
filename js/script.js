const $ = (id) => document.getElementById(id);
let category = "Technical";
let questionIndex = 0;
let stats = JSON.parse(localStorage.getItem("prepReadyStats")) || {answered:0,correct:0,tests:0};
let activities = JSON.parse(localStorage.getItem("prepReadyActivity")) || [];
const savedPractice = JSON.parse(localStorage.getItem("prepReadyPractice")) || {};
const practiceState = {
  bookmarks: Array.isArray(savedPractice.bookmarks) ? savedPractice.bookmarks : [],
  answers: savedPractice.answers && typeof savedPractice.answers === "object" ? savedPractice.answers : {},
  search: "",
  difficulty: "All",
  topic: "All",
  bookmarkedOnly: false,
  visible: []
};
let selectedAnswer = null;

function persistPractice() {
  localStorage.setItem("prepReadyPractice", JSON.stringify({
    bookmarks: practiceState.bookmarks,
    answers: practiceState.answers
  }));
}
function addActivity(message) {
  activities.unshift({message, time:new Date().toLocaleString()});
  activities = activities.slice(0,5);
  localStorage.setItem("prepReadyActivity", JSON.stringify(activities));
  renderActivity();
}
function renderActivity() {
  const list = $("activityList");
  if (!list) return;
  list.innerHTML = "";
  if (!activities.length) {
    const empty = document.createElement("p");
    empty.className = "activity-empty";
    empty.textContent = "No activity yet. Start practising!";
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
    item.append(message,time);
    list.appendChild(item);
  });
}
function saveStats() {
  localStorage.setItem("prepReadyStats",JSON.stringify(stats));
  updateDashboard();
}
function updateDashboard() {
  if ($("answeredCount")) $("answeredCount").textContent = stats.answered;
  if ($("correctCount")) $("correctCount").textContent = stats.correct;
  if ($("testsCount")) $("testsCount").textContent = stats.tests;
  if ($("accuracyCount")) $("accuracyCount").textContent = stats.answered ? Math.round(stats.correct/stats.answered*100)+"%" : "0%";
  if ($("heroAnswered")) $("heroAnswered").textContent = stats.answered;
  if ($("heroProgress")) $("heroProgress").style.width = (stats.answered ? Math.min(stats.answered/30*100,100) : 0)+"%";
}
function allQuestions() {
  return Object.entries(questionBank).flatMap(([group,items]) => items.map(q => ({...q,category:group})));
}
function currentQuestions() {
  const items = (questionBank[category] || []).filter(q => {
    const matchesSearch = (q.question+" "+q.topic+" "+q.options.join(" ")).toLowerCase().includes(practiceState.search);
    const matchesDifficulty = practiceState.difficulty === "All" || q.difficulty === practiceState.difficulty;
    const matchesTopic = practiceState.topic === "All" || q.topic === practiceState.topic;
    const matchesBookmark = !practiceState.bookmarkedOnly || practiceState.bookmarks.includes(q.id);
    return matchesSearch && matchesDifficulty && matchesTopic && matchesBookmark;
  });
  practiceState.visible = items;
  return items;
}
function currentQuestion() { return practiceState.visible[questionIndex]; }
function renderQuestion() {
  const list = currentQuestions();
  const question = list[questionIndex];
  const options = $("answerOptions");
  if (!question) {
    $("categoryLabel").textContent = category.toUpperCase()+" PRACTICE";
    $("categoryPill").textContent = category;
    $("questionProgress").textContent = "0 questions available";
    $("questionText").textContent = list.length ? "No question at this position." : "No questions match these filters.";
    options.innerHTML = '<p class="practice-empty" role="status">Try another search term or change the selected filters.</p>';
    $("feedback").textContent = "";
    $("explanation").textContent = "";
    $("explanation").classList.add("hidden");
    $("nextQuestion").disabled = true;
    $("previousQuestion").disabled = true;
    $("retryQuestion").hidden = true;
    $("bookmarkQuestion").disabled = true;
    $("questionNavigation").innerHTML = "";
    updatePracticeSummary();
    return;
  }
  selectedAnswer = null;
  const saved = practiceState.answers[question.id];
  $("categoryLabel").textContent = category.toUpperCase()+" PRACTICE";
  $("categoryPill").textContent = category;
  $("questionProgress").textContent = `Question ${questionIndex+1} of ${list.length} · ${question.topic} · ${question.difficulty}`;
  $("questionText").textContent = question.question;
  $("feedback").textContent = saved ? (saved.correct ? "Correct answer saved." : "Previously answered incorrectly. Retry to improve your result.") : "";
  $("feedback").className = "feedback"+(saved ? (saved.correct ? " good" : " bad") : "");
  $("explanation").textContent = "";
  $("explanation").classList.add("hidden");
  options.innerHTML = "";
  question.options.forEach((option,index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option";
    button.textContent = String.fromCharCode(65+index)+". "+option;
    if (saved && saved.selected === index) button.classList.add(saved.correct ? "correct" : "wrong");
    if (saved && index === question.answer) button.classList.add("correct");
    button.disabled = Boolean(saved && saved.correct);
    button.addEventListener("click",() => chooseAnswer(index,button));
    options.appendChild(button);
  });
  $("previousQuestion").disabled = questionIndex === 0;
  $("nextQuestion").disabled = questionIndex >= list.length-1;
  $("retryQuestion").hidden = !(saved && !saved.correct);
  $("bookmarkQuestion").disabled = false;
  $("bookmarkQuestion").textContent = practiceState.bookmarks.includes(question.id) ? "★ Remove bookmark" : "☆ Bookmark";
  $("showAnswer").textContent = "Show explanation";
  renderQuestionNavigation();
  updatePracticeSummary();
}
function chooseAnswer(index,button) {
  const question = currentQuestion();
  if (!question) return;
  const previous = practiceState.answers[question.id];
  if (previous && previous.correct) return;
  selectedAnswer = index;
  const correct = index === question.answer;
  practiceState.answers[question.id] = {selected:index,correct,attempts:(previous?.attempts || 0)+1};
  persistPractice();
  [...$("answerOptions").children].forEach((option,i) => {
    option.disabled = correct;
    if (i === question.answer) option.classList.add("correct");
  });
  if (correct) {
    if (!previous) stats.answered++;
    if (!previous || !previous.correct) stats.correct++;
    $("feedback").textContent = "Correct! Well done.";
    $("feedback").className = "feedback good";
    $("retryQuestion").hidden = true;
  } else {
    if (!previous) stats.answered++;
    button.classList.add("wrong");
    $("feedback").textContent = "Not quite. Review the explanation, then retry.";
    $("feedback").className = "feedback bad";
    $("retryQuestion").hidden = false;
  }
  addActivity((correct ? "Correctly answered " : "Attempted ") + category + " practice question");
  saveStats();
  updatePracticeSummary();
  renderQuestionNavigation();
}
function retryCurrentQuestion() {
  const question = currentQuestion();
  if (!question) return;
  const saved = practiceState.answers[question.id];
  if (saved && !saved.correct) {
    practiceState.answers[question.id] = {...saved, selected:null, retrying:true};
    persistPractice();
    renderQuestion();
    $("feedback").textContent = "Try again. Choose an answer.";
    $("feedback").className = "feedback";
  }
}
function renderQuestionNavigation() {
  const nav = $("questionNavigation");
  nav.innerHTML = "";
  practiceState.visible.forEach((question,index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "question-number";
    button.textContent = String(index+1);
    button.setAttribute("aria-label","Go to question "+(index+1));
    if (index === questionIndex) button.classList.add("current");
    const answer = practiceState.answers[question.id];
    if (answer) button.classList.add(answer.correct ? "answered-correct" : "answered-wrong");
    button.addEventListener("click",() => {questionIndex=index;renderQuestion();});
    nav.appendChild(button);
  });
}
function updatePracticeSummary() {
  const questions = allQuestions().filter(q => q.category === category);
  const completed = questions.filter(q => practiceState.answers[q.id]).length;
  const correct = questions.filter(q => practiceState.answers[q.id]?.correct).length;
  const unanswered = questions.length-completed;
  $("bookmarkCount").textContent = practiceState.bookmarks.length;
  $("categoryProgress").textContent = `${completed}/${questions.length} completed · ${correct} correct · ${unanswered} unanswered`;
  $("categoryProgressFill").style.width = (questions.length ? completed/questions.length*100 : 0)+"%";
  $("practiceCompletionMessage").textContent = completed === questions.length ? "🎉 Category completed! Great work." : `${unanswered} question(s) left in this category.`;
  $("practiceCompletionMessage").hidden = completed !== questions.length;
}
function updateTopics() {
  const select = $("topicFilter");
  const topics = [...new Set((questionBank[category] || []).map(q => q.topic))].sort();
  const current = practiceState.topic;
  select.innerHTML = '<option value="All">All topics</option>';
  topics.forEach(topic => {
    const option = document.createElement("option");
    option.value = topic;
    option.textContent = topic;
    select.appendChild(option);
  });
  practiceState.topic = topics.includes(current) ? current : "All";
  select.value = practiceState.topic;
}
function setCategory(nextCategory,card) {
  category = nextCategory;
  questionIndex = 0;
  document.querySelectorAll(".category-card").forEach(item => item.classList.toggle("selected",item.dataset.category === category));
  if ($("testCategory")) $("testCategory").value = category;
  practiceState.topic = "All";
  updateTopics();
  renderQuestion();
}
function resetFilters() {
  practiceState.search = "";
  practiceState.difficulty = "All";
  practiceState.topic = "All";
  practiceState.bookmarkedOnly = false;
  $("questionSearch").value = "";
  $("difficultyFilter").value = "All";
  $("topicFilter").value = "All";
  $("showBookmarksOnly").setAttribute("aria-pressed","false");
  $("showBookmarksOnly").textContent = "Show bookmarks";
  questionIndex = 0;
  renderQuestion();
}

$("nextQuestion").addEventListener("click",() => {if(questionIndex < practiceState.visible.length-1){questionIndex++;renderQuestion();}});
$("previousQuestion").addEventListener("click",() => {if(questionIndex > 0){questionIndex--;renderQuestion();}});
$("showAnswer").addEventListener("click",() => {
  const question = currentQuestion();
  if (!question) return;
  $("explanation").textContent = "Explanation: "+question.explanation;
  $("explanation").classList.remove("hidden");
});
$("retryQuestion").addEventListener("click",retryCurrentQuestion);
$("bookmarkQuestion").addEventListener("click",() => {
  const question = currentQuestion();
  if (!question) return;
  const index = practiceState.bookmarks.indexOf(question.id);
  if (index >= 0) practiceState.bookmarks.splice(index,1);
  else practiceState.bookmarks.push(question.id);
  persistPractice();
  renderQuestion();
});
$("questionSearch").addEventListener("input",event => {practiceState.search=event.target.value.trim().toLowerCase();questionIndex=0;renderQuestion();});
$("difficultyFilter").addEventListener("change",event => {practiceState.difficulty=event.target.value;questionIndex=0;renderQuestion();});
$("topicFilter").addEventListener("change",event => {practiceState.topic=event.target.value;questionIndex=0;renderQuestion();});
$("showBookmarksOnly").addEventListener("click",() => {
  practiceState.bookmarkedOnly=!practiceState.bookmarkedOnly;
  $("showBookmarksOnly").setAttribute("aria-pressed",String(practiceState.bookmarkedOnly));
  $("showBookmarksOnly").textContent=practiceState.bookmarkedOnly ? "Show all questions" : "Show bookmarks";
  questionIndex=0;renderQuestion();
});
$("randomQuestion").addEventListener("click",() => {
  const list=currentQuestions();
  if(list.length){questionIndex=Math.floor(Math.random()*list.length);renderQuestion();}
});
$("clearPracticeFilters").addEventListener("click",resetFilters);
document.querySelectorAll(".category-card").forEach(card => card.addEventListener("click",() => setCategory(card.dataset.category,card)));
document.addEventListener("keydown",event => {
  if (event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) return;
  if (event.key === "ArrowRight" && questionIndex < practiceState.visible.length-1) {questionIndex++;renderQuestion();}
  if (event.key === "ArrowLeft" && questionIndex > 0) {questionIndex--;renderQuestion();}
});

updateDashboard();
renderActivity();
updateTopics();
renderQuestion();
