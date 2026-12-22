// Sample practice questions for the three categories.
const questionBank = {
  Technical: [
    {question:"What does HTML stand for?",options:["HyperText Markup Language","HighText Machine Language","Hyper Transfer Main Language","Home Tool Markup Language"],answer:0,explanation:"HTML stands for HyperText Markup Language. It defines the structure of web pages."},
    {question:"Which CSS property changes the text colour?",options:["font-style","text-color","color","background"],answer:2,explanation:"The CSS color property sets the foreground colour of text."},
    {question:"Which keyword declares a block-scoped variable in JavaScript?",options:["var","let","define","dim"],answer:1,explanation:"let declares a block-scoped variable. const is also block-scoped."},
    {question:"What does DNS do?",options:["Encrypts files","Translates domain names to IP addresses","Creates web pages","Blocks all network traffic"],answer:1,explanation:"DNS resolves human-readable domain names to IP addresses."},
    {question:"Which HTML element is used for the largest heading by default?",options:["<heading>","<h6>","<head>","<h1>"],answer:3,explanation:"The h1 element represents the highest-level heading."}
  ],
  Aptitude: [
    {question:"What is 15% of 200?",options:["15","20","30","35"],answer:2,explanation:"15% of 200 = 0.15 × 200 = 30."},
    {question:"Find the next number: 2, 4, 8, 16, __",options:["18","24","30","32"],answer:3,explanation:"Each number is multiplied by 2, so the next number is 32."},
    {question:"A product costs ₹500 after a ₹100 discount. What was its original price?",options:["₹400","₹500","₹600","₹700"],answer:2,explanation:"Original price = selling price + discount = ₹500 + ₹100 = ₹600."},
    {question:"If 5 workers finish a task in 10 days, how many worker-days are needed?",options:["15","25","50","100"],answer:2,explanation:"5 workers × 10 days = 50 worker-days."},
    {question:"Which is the odd one out?",options:["Square","Triangle","Circle","Rectangle"],answer:2,explanation:"A circle has no straight sides; the others are polygons."}
  ],
  HR: [
    {question:"What is the best approach when answering 'Tell me about yourself'?",options:["Share unrelated personal details","Give a brief education, skills and goal summary","Read your entire resume","Only discuss salary"],answer:1,explanation:"Give a concise professional introduction covering education, relevant skills and career goals."},
    {question:"What should you do if you do not know an interview answer?",options:["Make up an answer","Stay silent","Be honest and explain how you would learn or investigate","Blame someone"],answer:2,explanation:"Honesty and a clear problem-solving approach are better than guessing."},
    {question:"Which is a good example of teamwork?",options:["Taking all credit","Sharing information and supporting teammates","Ignoring feedback","Avoiding responsibilities"],answer:1,explanation:"Teamwork includes communication, shared responsibility and supporting others."},
    {question:"How should you respond to constructive feedback?",options:["Argue immediately","Ignore it","Listen, clarify and identify improvements","Leave the discussion"],answer:2,explanation:"Listen openly, ask questions if needed and turn feedback into an improvement plan."},
    {question:"Why should you research a company before an interview?",options:["To avoid answering questions","To understand its work and show informed interest","To memorize every employee","It is never useful"],answer:1,explanation:"Research helps you connect your skills and interests to the role and company."}
  ]
};
