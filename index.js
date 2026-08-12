// Image URLs are stored in config.json and injected by the SDK
let images = ['', '', '', '', '', ''];

let gridSize = 3, pieces = [], moves = 0, timerInterval = null, seconds = 0, started = false, selectedIndex = null;
let currentImg = new Image();
let playerName = '';
let audioCtx = null, gainNode = null, musicPlaying = false;

function initAudio() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    gainNode = audioCtx.createGain();
    gainNode.gain.value = 0.15;
    gainNode.connect(audioCtx.destination);
    // Simple melody loop
    playMelody();
}

function playMelody() {
    const notes = [261.63, 329.63, 392, 523.25, 392, 329.63];
    let time = audioCtx.currentTime;
    function scheduleLoop() {
        notes.forEach((freq, i) => {
            const osc = audioCtx.createOscillator();
            const env = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            env.gain.setValueAtTime(0.3, time);
            env.gain.exponentialRampToValueAtTime(0.01, time + 0.45);
            osc.connect(env);
            env.connect(gainNode);
            osc.start(time);
            osc.stop(time + 0.5);
            time += 0.5;
        });
    }
    scheduleLoop();
    // Loop every 3s
    window._musicLoop = setInterval(() => { time = audioCtx.currentTime; scheduleLoop(); }, 3000);
}

function toggleMusic() {
    if (!audioCtx) { initAudio(); musicPlaying = true; }
    else if (musicPlaying) { gainNode.gain.value = 0; musicPlaying = false; if (window._musicLoop) clearInterval(window._musicLoop); }
    else { gainNode.gain.value = 0.15; musicPlaying = true; playMelody(); }
    document.getElementById('music-icon-on').classList.toggle('hidden', !musicPlaying);
    document.getElementById('music-icon-off').classList.toggle('hidden', musicPlaying);
}

function showScreen(id) {
    ['screen-welcome', 'screen-select', 'screen-game'].forEach(s => document.getElementById(s).classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
}

function goToSelect() {
    playerName = document.getElementById('player-name').value.trim() || 'Jogador';
    loadImages();
    document.getElementById('player-greeting').textContent = 'Olá, ' + playerName + '! Escolha uma imagem:';
    showScreen('screen-select');
    document.getElementById('success-modal').classList.add('hidden');
}

function loadImages() {
    images[0] = document.querySelector('[data-template-id="thumb-1"]')?.src || '';
    images[1] = document.querySelector('[data-template-id="thumb-2"]')?.src || '';
    images[2] = document.querySelector('[data-template-id="thumb-3"]')?.src || '';
    images[3] = document.querySelector('[data-template-id="thumb-4"]')?.src || '';
    images[4] = document.querySelector('[data-template-id="thumb-5"]')?.src || '';
    images[5] = document.querySelector('[data-template-id="thumb-6"]')?.src || '';
}

function selectImage(idx) {
    currentImg = new Image();
    currentImg.crossOrigin = 'anonymous';
    currentImg.onload = () => { newGame(); showScreen('screen-game'); };
    currentImg.src = images[idx];
    document.getElementById('ref-img-el').src = images[idx];
}

function setDifficulty(n) { gridSize = n; newGame(); }

function newGame() {
    moves = 0; seconds = 0; started = false; selectedIndex = null;
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
    document.getElementById('move-count').textContent = '0';
    document.getElementById('timer').textContent = '0:00';
    document.getElementById('success-modal').classList.add('hidden');
    pieces = Array.from({ length: gridSize * gridSize }, (_, i) => i);
    do { 
        for (let i = pieces.length - 1; i > 0; i--) { 
            const j = Math.floor(Math.random() * (i + 1)); 
            [pieces[i], pieces[j]] = [pieces[j], pieces[i]]; 
        } 
    } while (isSolved());
    render();
}

function isSolved() { return pieces.every((p, i) => p === i); }

function render() {
    const container = document.getElementById('puzzle-container');
    const size = container.clientWidth;
    const pieceSize = size / gridSize;
    container.innerHTML = '';
    pieces.forEach((p, i) => {
        const row = Math.floor(i / gridSize), col = i % gridSize;
        const srcRow = Math.floor(p / gridSize), srcCol = p % gridSize;
        const canvas = document.createElement('canvas');
        canvas.width = pieceSize * 2; canvas.height = pieceSize * 2;
        canvas.style.cssText = `width:${pieceSize}px;height:${pieceSize}px;position:absolute;left:${col*pieceSize}px;top:${row*pieceSize}px;`;
        canvas.className = 'puzzle-piece' + (selectedIndex === i ? ' selected' : '');
        const ctx = canvas.getContext('2d');
        const sw = currentImg.naturalWidth / gridSize, sh = currentImg.naturalHeight / gridSize;
        ctx.drawImage(currentImg, srcCol * sw, srcRow * sh, sw, sh, 0, 0, pieceSize * 2, pieceSize * 2);
        canvas.addEventListener('click', () => handleClick(i));
        container.appendChild(canvas);
    });
}

function handleClick(i) {
    if (!started) { 
        started = true; 
        timerInterval = setInterval(() => { 
            seconds++; 
            document.getElementById('timer').textContent = Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0'); 
        }, 1000); 
    }
    if (selectedIndex === null) { 
        selectedIndex = i; 
        render(); 
    } else if (selectedIndex === i) { 
        selectedIndex = null; 
        render(); 
    } else {
        [pieces[selectedIndex], pieces[i]] = [pieces[i], pieces[selectedIndex]];
        moves++;
        document.getElementById('move-count').textContent = moves;
        selectedIndex = null;
        render();
        if (isSolved()) { 
            clearInterval(timerInterval); 
            document.getElementById('success-stats').textContent = moves + ' movimentos • ' + Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0'); 
            document.getElementById('success-modal').classList.remove('hidden'); 
        }
    }
}

lucide.createIcons();
