const { jsPDF } = window.jspdf;

// AUTH
const user = JSON.parse(localStorage.getItem("quizUser"));
if (!user) location.href = "login.html";
$("#userName").text(user.name);

// DARK MODE
if (localStorage.getItem("dark") === "true")
  document.documentElement.classList.add("dark");

$("#darkToggle").click(() => {
  document.documentElement.classList.toggle("dark");
  localStorage.setItem("dark",
    document.documentElement.classList.contains("dark"));
});

// SOUNDS
const sCorrect = new Audio("sounds/correct.mp3");
const sWrong = new Audio("sounds/wrong.mp3");
const sClick = new Audio("sounds/click.mp3");

// QUESTIONS
let quizData = [
  {q:"Which language runs in browser?",o:["Java","C","JavaScript","Python"],a:[2]},
  {q:"JS frameworks?",o:["React","Angular","HTML","CSS"],a:[0,1]},
  {q:"Who created JavaScript?",o:["Tim","Brendan Eich","Dennis","Guido"],a:[1]},
  {q:"CSS frameworks?",o:["Bootstrap","Tailwind","Node","jQuery"],a:[0,1]},
  {q:"CSS ID selector?",o:[".","#","*","&"],a:[1]}
];

quizData.sort(()=>Math.random()-0.5);

let i=0,score=0;
let attended=[],notAttended=[];
let time=10,timer;

// TIMER
function startTimer(){
  clearInterval(timer);
  time=10;
  $("#time").text(time);
  timer=setInterval(()=>{
    time--;
    $("#time").text(time);
    if(time===0) timeout();
  },1000);
}

// LOAD QUESTION
function loadQ(){
  $("#options").empty();
  $("#question").text(quizData[i].q);

  quizData[i].o.forEach((opt,idx)=>{
    $("#options").append(`
      <div class="option" data-i="${idx}">
        <input type="checkbox"> ${opt}
      </div>
    `);
  });

  $(".progress-bar").css("width",(i/quizData.length)*100+"%");
  startTimer();
}

// TIMEOUT
function timeout(){
  notAttended.push(quizData[i].q);
  $(".option").each(function(){
    if(quizData[i].a.includes($(this).data("i")))
      $(this).addClass("correct");
  });
  setTimeout(nextQ,800);
}

// NEXT
$("#nextBtn").click(()=>{
  sClick.play();
  clearInterval(timer);

  let selected=[];
  $(".option input:checked").each((_,e)=>{
    selected.push($(e).parent().data("i"));
  });

  let correct=quizData[i].a;

  if(selected.length){
    attended.push(quizData[i].q);

    $(".option").each(function(){
      let idx=$(this).data("i");
      if(correct.includes(idx)) $(this).addClass("correct");
      else if(selected.includes(idx)) $(this).addClass("wrong");
    });

    if(selected.sort().toString()===correct.sort().toString()){
      score++;
      sCorrect.play();
      confetti({particleCount:120,spread:70});
    } else sWrong.play();
  } else notAttended.push(quizData[i].q);

  setTimeout(nextQ,900);
});

// NEXT QUESTION
function nextQ(){
  i++;
  i<quizData.length?loadQ():showResult();
}

// RESULT
function showResult(){
  $("#question,#options,#nextBtn,.timer").hide();
  $("#result-box").removeClass("hidden");
  $("#score").text(`Score: ${score}/${quizData.length}`);

  attended.forEach(q=>$("#attended").append(`<li>${q}</li>`));
  notAttended.forEach(q=>$("#notAttended").append(`<li>${q}</li>`));

  saveLeaderboard();
}

// LEADERBOARD
function saveLeaderboard(){
  let board=JSON.parse(localStorage.getItem("leaderboard"))||[];
  board.push({name:user.name,score});
  board.sort((a,b)=>b.score-a.score);
  localStorage.setItem("leaderboard",JSON.stringify(board.slice(0,5)));

  board.slice(0,5).forEach(p=>{
    $("#leaderboard").append(`<li>${p.name} - ${p.score}</li>`);
  });
}

// PDF
function downloadPDF(){
  const pdf=new jsPDF();
  pdf.text(`Quiz Result`,10,10);
  pdf.text(`Name: ${user.name}`,10,20);
  pdf.text(`Score: ${score}/${quizData.length}`,10,30);
  pdf.save("quiz-result.pdf");
}

loadQ();
