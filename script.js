// Data Configuration
const OPTIONS = [
    "Sleep", "Study", "Gym", "Eat", "Scroll TikTok", 
    "Read a Book", "Go Outside", "Text Them", "Buy It", "Do Nothing"
];

const COLORS = [
    "#ff0055", "#00d4ff", "#ffb300", "#00ff66", "#b000ff", 
    "#ff3300", "#ff00d4", "#2979ff", "#ff6a00", "#a2ff00"  
];

const genZMessages = [
    "The math is mathing, you need a nap.",
    "Plot twist: the correct answer was sleep.",
    "It's the main character energy for me.",
    "No thoughts, just vibes and pillows.",
    "Delusion is the solution, go to bed.",
    "Go off bestie, do absolutely nothing.",
    "Literally obsessed with this outcome for you."
];

// State & Elements
const SEGMENT_ANGLE = 360 / OPTIONS.length;
const wheel = document.getElementById('wheel');
const spinBtn = document.getElementById('spin-btn');
const resultCardContainer = document.getElementById('result-card-container');
const resultText = document.getElementById('result-text');
const roastText = document.getElementById('roast-text');
const shareBtn = document.getElementById('share-btn');
const shareText = document.getElementById('share-text');

let currentRotation = -(SEGMENT_ANGLE / 2); // Offset so segment 0 is perfectly top-centered initially
let isSpinning = false;

// Initialize the wheel rendering
function initWheel() {
    let conicGradient = [];
    
    OPTIONS.forEach((option, index) => {
        const startAngle = index * SEGMENT_ANGLE;
        const endAngle = (index + 1) * SEGMENT_ANGLE;
        
        // Construct the conic gradient segment
        conicGradient.push(`${COLORS[index]} ${startAngle}deg ${endAngle}deg`);
        
        // Add the text label
        const wrapper = document.createElement('div');
        wrapper.className = 'segment-wrapper';
        const rotation = startAngle + (SEGMENT_ANGLE / 2);
        wrapper.style.transform = `rotate(${rotation}deg)`;
        
        const label = document.createElement('div');
        label.className = 'segment-label';
        label.innerText = option;
        
        wrapper.appendChild(label);
        wheel.appendChild(wrapper);
    });

    // Apply gradient and initial setup rotation
    wheel.style.background = `conic-gradient(${conicGradient.join(', ')})`;
    wheel.style.transform = `rotate(${currentRotation}deg)`;
}

// Handle the spin action
function spinWheel() {
    if (isSpinning) return;
    isSpinning = true;
    
    // UI state
    spinBtn.disabled = true;
    spinBtn.innerText = "Spinning...";
    resultCardContainer.classList.remove('active');
    
    // Calculate robust rotations that ALWAYS land on Sleep (Index 0)
    const minSpins = 5;
    const maxSpins = 9;
    const randomSpins = Math.floor(Math.random() * (maxSpins - minSpins + 1)) + minSpins;
    
    // To ensure we stay on index 0 ("Sleep"), we jitter slightly around a full 360deg rotation
    // +/- 10 degrees from the center position guarantees it looks completely real but stays within Sleep
    const randomJitter = Math.floor(Math.random() * 20) - 10; 
    
    const addedRotation = (randomSpins * 360) + randomJitter;
    currentRotation += addedRotation;
    
    // Ensure smooth animated transition
    wheel.style.transition = 'transform 5s cubic-bezier(0.2, 0.9, 0.3, 1)';
    wheel.style.transform = `rotate(${currentRotation}deg)`;

    // Wait for rotation to finish
    setTimeout(() => {
        isSpinning = false;
        spinBtn.disabled = false;
        spinBtn.innerText = "Spin Again";

        calculateAndShowResult();
    }, 5000); 
}

// Process logic to find matching segment
function calculateAndShowResult() {
    // Actual position mapping it down to one revolution 0-359
    const actualRotation = (currentRotation % 360 + 360) % 360;
    // The needle is fixed at 0 degrees. So relative inverse rotation gives where the needle points
    const pointerAngle = (360 - actualRotation) % 360; 
    const segmentIndex = Math.floor(pointerAngle / SEGMENT_ANGLE);
    
    const selectedOption = OPTIONS[segmentIndex];
    const selectedColor = COLORS[segmentIndex];
    const randomRoast = genZMessages[Math.floor(Math.random() * genZMessages.length)];
    
    // Populating DOM elements
    resultText.innerText = selectedOption;
    resultText.style.color = selectedColor;
    roastText.innerText = `"${randomRoast}"`;
    
    // Show Card Container nicely
    resultCardContainer.classList.add('active');

    // Trigger Confetti!
    triggerConfetti(selectedColor);
}

// Confetti visual effects
function triggerConfetti(color) {
    if (typeof confetti !== 'undefined') {
        const duration = 2000;
        const end = Date.now() + duration;

        (function frame() {
            confetti({
                particleCount: 5,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: [color, '#ffffff']
            });
            confetti({
                particleCount: 5,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: [color, '#ffffff']
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());
    }
}

// Share capability
async function handleShare() {
    const cleanRoast = roastText.innerText.replace(/"/g, ''); // Clear quotes for pure clipboard
    const textToShare = `🎡 Life Decision Wheel Result\n${resultText.innerText}\n"${cleanRoast}"\nTry it yourself 👉 ${window.location.href}`;
    
    if (navigator.share) {
        try {
            await navigator.share({
                title: 'My Life Decision',
                text: textToShare
            });
        } catch (err) {
            console.log('Share canceled or failed', err);
        }
    } else {
        try {
            await navigator.clipboard.writeText(textToShare);
            const originalHTML = shareText.innerText;
            shareText.innerText = 'Copied to clipboard! ✅';
            setTimeout(() => {
                shareText.innerText = originalHTML;
            }, 2000);
        } catch (err) {
            alert('Could not copy text to clipboard.');
        }
    }
}

// Listeners
spinBtn.addEventListener('click', spinWheel);
shareBtn.addEventListener('click', handleShare);

// Run
initWheel();
