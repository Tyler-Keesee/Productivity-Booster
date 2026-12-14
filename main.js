// Quotes array
const quotes = [
    "The only way to do great work is to love what you do.",
    "Every moment is a fresh beginning.",
    "Believe you can and you're halfway there.",
    "Make each day your masterpiece.",
    "Success is not final, failure is not fatal.",
    "Dream big and dare to fail.",
    "The future belongs to those who believe in the beauty of their dreams.",
    "Don't wait. The time will never be just right.",
    "Your time is limited, don't waste it living someone else's life.",
    "Stay hungry, stay foolish."
];

// Font sizes like Microsoft Word
const fontSizes = [11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];

// Clock functionality
function updateClock() {
    const now = new Date();
    document.getElementById('time').textContent = now.toLocaleTimeString();
    document.getElementById('date').textContent = now.toLocaleDateString();
}

// Quotes functionality
function updateQuote() {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    document.getElementById('quote').textContent = randomQuote;
}
// Dev Focus Zone Functionality
class DevFocusZone {
    constructor() {
        this.timeLeft = 25 * 60;
        this.isRunning = false;
        this.streak = parseInt(localStorage.getItem('codingStreak')) || 0;
        this.lastCoded = localStorage.getItem('lastCoded');
        this.progress = parseInt(localStorage.getItem('dailyProgress')) || 0;
        
        this.initializeTimers();
        this.updateStreak();
        this.updateProgress();
    }

    initializeTimers() {
        document.getElementById('startTimer').addEventListener('click', () => this.toggleTimer());
        document.getElementById('resetTimer').addEventListener('click', () => this.resetTimer());
        this.updateTimerDisplay();
    }

    toggleTimer() {
        if (this.isRunning) {
            clearInterval(this.interval);
            document.getElementById('startTimer').textContent = 'Start Focus';
        } else {
            this.interval = setInterval(() => this.updateTimer(), 1000);
            document.getElementById('startTimer').textContent = 'Pause';
        }
        this.isRunning = !this.isRunning;
    }

    updateTimer() {
        if (this.timeLeft > 0) {
            this.timeLeft--;
            this.updateTimerDisplay();
        }
        if (this.timeLeft === 0) this.completeSession();
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        document.getElementById('timer').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    completeSession() {
        this.progress += 25;
        localStorage.setItem('dailyProgress', this.progress);
        this.updateProgress();
        this.updateStreak();
        this.resetTimer();
    }

    resetTimer() {
        clearInterval(this.interval);
        this.timeLeft = 25 * 60;
        this.isRunning = false;
        document.getElementById('startTimer').textContent = 'Start Focus';
        this.updateTimerDisplay();
    }

    updateProgress() {
        const progress = Math.min(this.progress, 100);
        document.getElementById('progressFill').style.width = `${progress}%`;
    }

    updateStreak() {
        const today = new Date().toDateString();
        if (this.lastCoded !== today) {
            this.streak++;
            localStorage.setItem('codingStreak', this.streak);
            localStorage.setItem('lastCoded', today);
        }
        document.getElementById('streakCount').textContent = `${this.streak} days`;
    }
}

// Initialize Dev Focus Zone
const devFocus = new DevFocusZone();// Task functionality
let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');

function addTask() {
    const input = document.getElementById('taskInput');
    if (input.value.trim()) {
        tasks.push({ id: Date.now(), text: input.value, completed: false });
        localStorage.setItem('tasks', JSON.stringify(tasks));
        input.value = '';
        renderTasks();
    }
}

function renderTasks() {
    const taskList = document.getElementById('taskList');
    taskList.replaceChildren();
    for (const task of tasks) {
        const row = document.createElement('div');
        row.className = 'task';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = Boolean(task.completed);
        checkbox.addEventListener('change', () => toggleTask(task.id));
        const text = document.createElement('span');
        text.style.marginLeft = '8px';
        if (task.completed) text.style.textDecoration = 'line-through';
        text.textContent = task.text;
        const button = document.createElement('button');
        button.className = 'delete-btn';
        button.textContent = 'Delete';
        button.addEventListener('click', () => deleteTask(task.id));
        row.append(checkbox, text, button);
        taskList.append(row);
    }
}

function toggleTask(id) {
    tasks = tasks.map(task => 
        task.id === id ? {...task, completed: !task.completed} : task
    );
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
}

// Notes functionality with Word-like font size control
let notes = JSON.parse(localStorage.getItem('notes') || '[]');
let currentFontSize = localStorage.getItem('notepadFontSize') || '16';
let editingNoteId = null;

function initializeNotepad() {
    const notepad = document.getElementById('notepad');
    notepad.style.fontSize = `${currentFontSize}px`;
    notepad.style.minHeight = '300px';
    notepad.style.padding = '15px';
    notepad.style.lineHeight = '1.5';
    notepad.style.border = '1px solid #ddd';
    notepad.style.borderRadius = '5px';
    notepad.style.boxShadow = 'inset 0 1px 3px rgba(0,0,0,0.1)';
    notepad.style.fontFamily = "'Poppins', sans-serif";
    notepad.style.width = '100%';
    notepad.style.resize = 'vertical';
    
    // Add font size dropdown to the UI
    const controls = document.createElement('div');
    controls.innerHTML = `
        <div style="margin-bottom: 10px; display: flex; gap: 10px; align-items: center;">
            <select id="fontSizeSelect" onchange="changeFontSize(this.value)">
                ${fontSizes.map(size => 
                    `<option value="${size}" ${size == currentFontSize ? 'selected' : ''}>${size}</option>`
                ).join('')}
            </select>
            <span>Font Size</span>
        </div>
    `;
    notepad.parentNode.insertBefore(controls, notepad);
}

function changeFontSize(newSize) {
    const notepad = document.getElementById('notepad');
    currentFontSize = newSize;
    localStorage.setItem('notepadFontSize', currentFontSize);
    notepad.style.fontSize = `${currentFontSize}px`;
}

function createNote() {
    const notepad = document.getElementById('notepad');
    const noteText = notepad.value.trim();
    if (noteText) {
        const note = {
            id: editingNoteId ?? Date.now(),
            text: noteText,
            date: new Date().toLocaleString(),
            fontSize: currentFontSize
        };
        if (editingNoteId !== null) {
            notes = notes.map(item => item.id === editingNoteId ? note : item);
        } else {
            notes.unshift(note);
        }
        editingNoteId = null;
        localStorage.setItem('notes', JSON.stringify(notes));
        notepad.value = '';
        saveNote();
        renderNotes();
    }
}

function renderNotes() {
    const savedNotes = document.getElementById('savedNotes');
    savedNotes.replaceChildren();
    for (const note of notes) {
        const row = document.createElement('div');
        row.className = 'saved-note';
        const header = document.createElement('div');
        header.className = 'note-header';
        const date = document.createElement('span');
        date.textContent = note.date;
        const size = document.createElement('span');
        const fontSize = fontSizes.includes(Number(note.fontSize)) ? Number(note.fontSize) : 16;
        size.textContent = 'Font Size: ' + fontSize;
        header.append(date, size);
        const body = document.createElement('div');
        body.style.whiteSpace = 'pre-wrap';
        body.style.fontSize = fontSize + 'px';
        body.textContent = note.text;
        const actions = document.createElement('div');
        actions.className = 'note-actions';
        for (const [label, action] of [['Edit', editNote], ['Delete', deleteNote]]) {
            const button = document.createElement('button');
            button.className = label.toLowerCase() + '-btn';
            button.textContent = label;
            button.addEventListener('click', () => action(note.id));
            actions.append(button);
        }
        row.append(header, body, actions);
        savedNotes.append(row);
    }
}

function editNote(id) {
    const note = notes.find(n => n.id === id);
    if (note) {
        const notepad = document.getElementById('notepad');
        notepad.value = note.text;
        currentFontSize = note.fontSize;
        notepad.style.fontSize = `${currentFontSize}px`;
        document.getElementById('fontSizeSelect').value = currentFontSize;
        editingNoteId = id;
        saveNote();
        notepad.focus();
    }
}

function deleteNote(id) {
    if (editingNoteId === id) editingNoteId = null;
    notes = notes.filter(note => note.id !== id);
    localStorage.setItem('notes', JSON.stringify(notes));
    renderNotes();
}

function clearNoteForm() {
    editingNoteId = null;
    document.getElementById('notepad').value = '';
    saveNote();
}

function saveNote() {
    const notepad = document.getElementById('notepad');
    localStorage.setItem('currentNote', notepad.value);
}

// Initialize everything
window.onload = () => {
    setInterval(updateClock, 1000); // Clock updates every second
    setInterval(updateQuote, 30000); // Quotes update every 30 seconds
    updateClock();
    updateQuote();
    renderTasks();
    renderNotes();
    initializeNotepad();
    const savedNote = localStorage.getItem('currentNote');
    if (savedNote) {
        document.getElementById('notepad').value = savedNote;
    }
};
