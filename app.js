const scenarios = [
    { animal: "🐵", animalName: "ลิงจ๋อ", food: "🍌", foodName: "กล้วย", winMsg: "เจี๊ยกๆ อร่อยจัง!" },
    { animal: "🐰", animalName: "น้องกระต่าย", food: "🥕", foodName: "แครอท", winMsg: "หงุบหงับ อิ่มแล้ว!" },
    { animal: "🐻", animalName: "พี่หมี", food: "🍎", foodName: "แอปเปิ้ล", winMsg: "โฮก... สบายพุง!" },
    { animal: "🐱", animalName: "น้องแมว", food: "🐟", foodName: "ปลา", winMsg: "เมี้ยว~ รักเลย!" },
    { animal: "🐼", animalName: "แพนด้า", food: "🍃", foodName: "ใบไผ่", winMsg: "กร้วมๆ อร่อยมาก!" },
    { animal: "🐶", animalName: "น้องหมา", food: "🦴", foodName: "กระดูก", winMsg: "โฮ่งๆ ขอบใจนะ!" }
];

let targetNumber = 0;
let currentCount = 0;
let currentScenario = {};
let stars = 0; 

// --- ตัวแปรสำหรับจับเวลา ---
let timeLeft = 10;
let timerInterval;
let gameActive = false; // เอาไว้เช็คว่าเกมกำลังเล่นอยู่ไหม

const targetNumDisplay = document.getElementById('targetNumDisplay');
const foodNameDisplay = document.getElementById('foodName');
const animalNameDisplay = document.getElementById('animalName');
const animalEmojiDisplay = document.getElementById('animalEmoji');
const counterDisplay = document.getElementById('counterDisplay');
const groundZone = document.getElementById('groundZone');
const foodsInBelly = document.getElementById('foodsInBelly');
const winOverlay = document.getElementById('winOverlay');
const animalZone = document.getElementById('animalZone');
const starCountDisplay = document.getElementById('starCount');
const winTitle = document.getElementById('winTitle');
const winEmoji = document.getElementById('winEmoji');
const winDesc = document.getElementById('winDesc');
const playAgainBtn = document.getElementById('playAgainBtn');

// ดึง Elements เวลา
const timeDisplay = document.getElementById('timeDisplay');
const timerBoard = document.getElementById('timerBoard');

// ระบบเสียง
let availableVoices = [];
window.speechSynthesis.onvoiceschanged = () => availableVoices = window.speechSynthesis.getVoices();

function getBestFemaleVoice(langCode) {
    let langVoices = availableVoices.filter(v => v.lang.includes(langCode));
    if (langVoices.length === 0) return null;
    let preferredNames = ['Premwadee', 'Google ภาษาไทย', 'Pattara'];
    for (let name of preferredNames) {
        let found = langVoices.find(v => v.name.includes(name));
        if (found) return found;
    }
    return langVoices.find(v => v.name.includes('Female') || v.name.includes('female')) || langVoices[0];
}

function speak(text, rate = 0.9) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'th-TH';
    utterance.rate = rate; 
    const femaleVoice = getBestFemaleVoice('th');
    if (femaleVoice) utterance.voice = femaleVoice;
    window.speechSynthesis.speak(utterance);
}

function shootConfetti() {
    const colors = ['#f43f5e', '#3b82f6', '#10b981', '#fbbf24', '#a855f7'];
    for (let i = 0; i < 60; i++) {
        const conf = document.createElement('div');
        conf.classList.add('confetti');
        conf.style.left = Math.random() * 100 + 'vw';
        conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        conf.style.animationDuration = (Math.random() * 2 + 2) + 's';
        conf.style.opacity = Math.random() + 0.5;
        document.body.appendChild(conf);
        setTimeout(() => conf.remove(), 4000);
    }
}

// --- ฟังก์ชันเริ่มจับเวลา ---
function startTimer() {
    clearInterval(timerInterval);
    timeLeft = 10;
    timeDisplay.innerText = timeLeft;
    timerBoard.classList.remove('timer-warning');

    timerInterval = setInterval(() => {
        timeLeft--;
        timeDisplay.innerText = timeLeft;

        // ถ้าเหลือ 3 วิสุดท้าย ให้กะพริบสีแดงเตือน
        if (timeLeft <= 3 && timeLeft > 0) {
            timerBoard.classList.add('timer-warning');
        }

        // หมดเวลา (แพ้)
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            loseGame();
        }
    }, 1000); // 1000ms = 1 วินาที
}

// เริ่มเกมใหม่
function startNewGame() {
    winOverlay.classList.remove('show');
    clearInterval(timerInterval); // เคลียร์เวลาเก่าทิ้ง
    
    currentCount = 0;
    counterDisplay.innerText = "0";
    foodsInBelly.innerHTML = '';
    groundZone.innerHTML = '';
    
    // รีเซ็ตหน้าปัดเวลา
    timeLeft = 10;
    timeDisplay.innerText = timeLeft;
    timerBoard.classList.remove('timer-warning');

    currentScenario = scenarios[Math.floor(Math.random() * scenarios.length)];
    targetNumber = Math.floor(Math.random() * 10) + 1; 

    targetNumDisplay.innerText = targetNumber;
    foodNameDisplay.innerText = currentScenario.foodName;
    animalNameDisplay.innerText = currentScenario.animalName;
    animalEmojiDisplay.innerText = currentScenario.animal;

    // อ่านโจทย์ และพออ่านจบ (ประมาณ 1.5 วิ) ให้เริ่มจับเวลา
    setTimeout(() => {
        speak(`ป้อน ${currentScenario.foodName} ${targetNumber} ชิ้น ให้ ${currentScenario.animalName} หน่อยจ้า`);
        gameActive = true;
        startTimer(); // เริ่มจับเวลา 10 วิ ตรงนี้!
    }, 500);

    for (let i = 0; i < 10; i++) {
        const foodEl = document.createElement('div');
        foodEl.classList.add('food-item');
        foodEl.innerText = currentScenario.food;
        foodEl.style.animationDelay = `${Math.random() * 2}s`;

        foodEl.addEventListener('click', (e) => {
            // เช็คว่าเกมยังเล่นอยู่และยังป้อนไม่ครบ
            if (gameActive && currentCount < targetNumber && !foodEl.classList.contains('hidden')) {
                feedAnimal(foodEl, e.clientX, e.clientY);
            }
        });
        groundZone.appendChild(foodEl);
    }
}

function feedAnimal(foodEl, clickX, clickY) {
    foodEl.classList.add('hidden');
    currentCount++;
    counterDisplay.innerText = currentCount;

    const plusText = document.createElement('div');
    plusText.classList.add('plus-one');
    plusText.innerText = "+1";
    plusText.style.left = `${clickX - 15}px`;
    plusText.style.top = `${clickY - 20}px`;
    document.body.appendChild(plusText);
    setTimeout(() => plusText.remove(), 1000);

    const miniFood = document.createElement('span');
    miniFood.classList.add('food-mini');
    miniFood.innerText = currentScenario.food;
    foodsInBelly.appendChild(miniFood);

    animalEmojiDisplay.classList.remove('eat-action');
    void animalEmojiDisplay.offsetWidth; 
    animalEmojiDisplay.classList.add('eat-action');

    speak(currentCount.toString(), 1.2);

    if (currentCount === targetNumber) {
        gameActive = false; // ปิดระบบกดจิ้มอาหาร
        clearInterval(timerInterval); // หยุดเวลา!
        setTimeout(winGame, 800);
    }
}

// ชนะ! (ทันเวลา)
function winGame() {
    stars++; 
    starCountDisplay.innerText = stars;
    
    winTitle.innerText = currentScenario.winMsg;
    winTitle.style.color = "#10b981"; // สีเขียว
    winEmoji.innerText = currentScenario.animal;
    winDesc.innerText = "หนูนับเลขเก่งมากๆ เลยจ้า";
    playAgainBtn.innerText = "👉 เล่นด่านต่อไป 👈";
    
    speak(currentScenario.winMsg + " เก่งมากเลยจ้า");
    shootConfetti(); 
    winOverlay.classList.add('show');
}

// แพ้! (หมดเวลา)
function loseGame() {
    gameActive = false; // ห้ามจิ้มอาหารต่อ
    
    winTitle.innerText = "หมดเวลา!";
    winTitle.style.color = "#ef4444"; // สีแดง
    winEmoji.innerText = "⏰";
    winDesc.innerText = "ไม่เป็นไรนะจ๊ะ มาพยายามกันใหม่!";
    playAgainBtn.innerText = "🔄 ลองใหม่อีกครั้ง";
    
    speak("หมดเวลาแล้วจ้า ลองใหม่นะ");
    winOverlay.classList.add('show');
}

window.onload = () => {
    setTimeout(startNewGame, 800); 
};