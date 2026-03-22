const audioFiles = {
  correct: new Audio('audio/correct.wav'),
  wrong: new Audio('audio/incorrect.wav'),
  win: new Audio('audio/victory.wav'),
  line: null // Removing line sound matching 'correct' wave might be weird, but user didn't provide line.wav. I'll leave it empty or fallback? 
  // User didn't ask for line sound replacement, so I will comment it out or leave synth?
  // User request: "pick this and victory popucom so victory.wav and also correct sequnce so correct.wav and incorrect selction so incorrect.wav"
  // Does not mention line.
};

// Pre-load
Object.values(audioFiles).forEach(audio => {
  if(audio) audio.load();
});

let bgmAudio = new Audio('audio/bgm.wav');
bgmAudio.loop = true;
bgmAudio.volume = 0.1; // Reduced to 10% (User requested down 70% from default or previous)

export const playBGM = () => {
  bgmAudio.play().catch(e => console.log("Audio play failed (user interaction needed):", e));
};

export const stopBGM = () => {
  bgmAudio.pause();
  bgmAudio.currentTime = 0;
};

export const pauseBGM = () => {
    bgmAudio.pause();
};

export const playTone = (type) => {
    if (audioFiles[type]) {
        // Clone to allow overlapping sounds (fast clicks)
        const sound = audioFiles[type].cloneNode();
        sound.volume = type === 'win' ? 0.6 : 0.8;
        sound.play().catch(e => console.error("Sound error:", e));
        return;
    }

    // Fallback for types not in WAV (like 'line') or standard synth
    // Keeping 'line' as synth for now as no file provided
    if (type === 'line') {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(200, audioCtx.currentTime);
        oscillator.frequency.linearRampToValueAtTime(600, audioCtx.currentTime + 0.3);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
    }
};
  
  export const speak = (text) => {
    if (!window.speechSynthesis) return;
    
    // Cancel any current speech
    window.speechSynthesis.cancel();
  
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Voice Selection Logic: Prioritize Indian English FEMALE
    const voices = window.speechSynthesis.getVoices();
    
    // 1. Look for specific known Indian Female voices or any "India" + "Female" combo
    // "Microsoft Heera", "Veena", "Google English (India)" (often female default but need to check)
    let selectedVoice = voices.find(v => 
        (v.lang === 'en-IN' || v.name.includes('India')) && 
        (v.name.includes('Female') || v.name.includes('Heera') || v.name.includes('Veena') || v.name.includes('Kalpana'))
    );
    
    // 2. Fallback: Look for ANY Indian voice that is NOT explicitly marked Male (if possible) 
    // or just default to Google English India if it exists (usually female-sounding)
    if (!selectedVoice) {
         // Some browsers just have "Google English (India)" which is female
         selectedVoice = voices.find(v => v.name === 'Google English (India)' || v.name === 'English (India)');
    }

    // 3. Fallback: Any Female voice (better than Indian Male if user wants Female)
    if (!selectedVoice) {
        selectedVoice = voices.find(v => v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Zira'));
    }

    if (selectedVoice) utterance.voice = selectedVoice;
    
    utterance.rate = 0.8; // Slow pace as requested
    utterance.pitch = 1.1; // Slightly higher/friendly
    
    window.speechSynthesis.speak(utterance);
  };
