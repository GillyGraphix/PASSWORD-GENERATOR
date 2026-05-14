const resultEl = document.getElementById('result');
const lengthEl = document.getElementById('length');
const lengthSliderEl = document.getElementById('length-slider');
const uppercaseEl = document.getElementById('uppercase');
const lowercaseEl = document.getElementById('lowercase');
const numbersEl = document.getElementById('numbers');
const symbolsEl = document.getElementById('symbols');
const ambiguousEl = document.getElementById('ambiguous');
const generateEl = document.getElementById('generate');
const clipboardEl = document.getElementById('clipboard');
const strengthMsgEl = document.getElementById('strength-msg');
const qrContainerEl = document.getElementById('qrcode-container');
const qrCodeEl = document.getElementById('qrcode');
const themeBtn = document.getElementById('theme-btn');

const moonIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4b5563" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
const sunIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f3f4f6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;

function playSwitchSound() {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.05);
        
        gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
        
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
    } catch (e) {
        console.log("Audio API haijakubali kwenye hii browser");
    }
}

themeBtn.addEventListener('click', () => {
    playSwitchSound(); 
    document.body.classList.toggle('dark-mode'); 
    
    if(document.body.classList.contains('dark-mode')) {
        themeBtn.innerHTML = sunIcon;
        themeBtn.title = 'Switch to Light Mode';
    } else {
        themeBtn.innerHTML = moonIcon;
        themeBtn.title = 'Switch to Dark Mode';
    }
});

lengthSliderEl.addEventListener('input', (e) => {
    lengthEl.value = e.target.value;
});
lengthEl.addEventListener('input', (e) => {
    lengthSliderEl.value = e.target.value;
});

generateEl.addEventListener('click', () => {
    const length = +lengthEl.value;
    const hasLower = lowercaseEl.checked;
    const hasUpper = uppercaseEl.checked;
    const hasNumber = numbersEl.checked;
    const hasSymbol = symbolsEl.checked;
    const excludeAmbiguous = ambiguousEl.checked; 

    const password = generatePassword(hasLower, hasUpper, hasNumber, hasSymbol, excludeAmbiguous, length);
    
    if (password === 'Select options!') return;

    resultEl.innerText = password;
    
    evaluateStrength(length, hasLower, hasUpper, hasNumber, hasSymbol);
    generateQRCode(password);
});

function generatePassword(lower, upper, number, symbol, excludeAmbiguous, length) {
    let generatedPassword = '';
    let allowedChars = '';

    if (lower) allowedChars += 'abcdefghijklmnopqrstuvwxyz';
    if (upper) allowedChars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (number) allowedChars += '0123456789';
    if (symbol) allowedChars += '!@#$%^&*(){}[]=<>/,.';

    if (excludeAmbiguous) {
        allowedChars = allowedChars.replace(/[ilI1L0oO]/g, '');
    }

    if(allowedChars.length === 0) {
        strengthMsgEl.style.display = 'flex';
        strengthMsgEl.className = 'strength-msg weak';
        strengthMsgEl.innerText = "Error";
        qrContainerEl.style.display = 'none';
        return 'Select options!';
    }

    for(let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * allowedChars.length);
        generatedPassword += allowedChars[randomIndex];
    }

    return generatedPassword;
}

function evaluateStrength(length, lower, upper, number, symbol) {
    strengthMsgEl.style.display = 'flex';
    strengthMsgEl.className = 'strength-msg'; 

    let score = 0;
    if (lower) score++;
    if (upper) score++;
    if (number) score++;
    if (symbol) score++;

    if (length < 8 || score === 1) {
        strengthMsgEl.innerText = "Weak";
        strengthMsgEl.classList.add('weak');
    } else if (length >= 12 && score === 4) {
        strengthMsgEl.innerText = "Very Strong";
        strengthMsgEl.classList.add('very-strong');
    } else if (length >= 8 && score >= 3) {
        strengthMsgEl.innerText = "Strong";
        strengthMsgEl.classList.add('strong');
    } else {
        strengthMsgEl.innerText = "Moderate";
        strengthMsgEl.classList.add('moderate');
    }
}

function generateQRCode(text) {
    qrContainerEl.style.display = 'flex';
    qrCodeEl.innerHTML = ''; 
    new QRCode(qrCodeEl, {
        text: text,
        width: 100,
        height: 100,
        colorDark : "#111827",
        colorLight : "#ffffff",
        correctLevel : QRCode.CorrectLevel.H
    });
}

clipboardEl.addEventListener('click', () => {
    const password = resultEl.innerText;
    if (!password || password === '---' || password === 'Select options!') return;
    
    navigator.clipboard.writeText(password).then(() => {
        const originalText = clipboardEl.innerText;
        clipboardEl.innerText = 'Copied!';
        clipboardEl.style.backgroundColor = '#059669'; 
        
        setTimeout(() => {
            clipboardEl.innerText = originalText;
            clipboardEl.style.backgroundColor = '#3b82f6';
        }, 2000);
    });
});