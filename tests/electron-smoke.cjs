"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const { app, BrowserWindow } = require("electron");
app.setPath("userData", fs.mkdtempSync(path.join(os.tmpdir(), "deskwidgets-test-")));
const timeout = setTimeout(() => { console.error("Widget smoke test timed out"); app.exit(1); }, 60000);
app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: {
    nodeIntegration: false, contextIsolation: true, sandbox: true
  }});
  try {
    win.webContents.session.webRequest.onBeforeRequest({urls:["http://*/*","https://*/*"]}, (_, callback) => callback({cancel:true}));
    await win.loadFile(path.join(__dirname, "..", "index.html"));
    const result = await win.webContents.executeJavaScript(`(() => {
      const input = document.getElementById('taskInput');
      const note = document.getElementById('notepad');
      const tasks = document.getElementById('taskList');
      const saved = document.getElementById('savedNotes');
      const text = '<b>literal text</b>';
      const initial = Boolean(document.getElementById('time').textContent &&
        document.getElementById('fontSizeSelect') &&
        document.getElementById('timer').textContent === '25:00');
      input.value = text;
      addTask();
      const taskSafe = tasks.querySelector('span').textContent === text && !tasks.querySelector('b');
      tasks.querySelector('input').click();
      const toggled = tasks.querySelector('input').checked;
      note.value = text;
      saveNote();
      createNote();
      const noteSafe = saved.textContent.includes(text) && !saved.querySelector('b');
      saved.querySelector('.edit-btn').click();
      const editPreserved = saved.querySelectorAll('.saved-note').length === 1;
      note.value = 'edited note';
      createNote();
      const edited = saved.querySelectorAll('.saved-note').length === 1 && saved.textContent.includes('edited note');
      const draftCleared = localStorage.getItem('currentNote') === '';
      document.getElementById('startTimer').click();
      const started = document.getElementById('startTimer').textContent === 'Pause';
      document.getElementById('resetTimer').click();
      const reset = document.getElementById('timer').textContent === '25:00';
      return {initial, taskSafe, toggled, noteSafe, editPreserved, edited, draftCleared, started, reset};
    })()`);
    for (const [name, value] of Object.entries(result)) assert.equal(value, true, name);
    await win.loadFile(path.join(__dirname, "..", "index.html"));
    const persisted = await win.webContents.executeJavaScript(`(() => ({
      task: document.getElementById('taskList').textContent.includes('<b>literal text</b>'),
      checked: document.querySelector('#taskList input').checked,
      note: document.getElementById('savedNotes').textContent.includes('edited note'),
      draft: document.getElementById('notepad').value === ''
    }))()`);
    for (const [name, value] of Object.entries(persisted)) assert.equal(value, true, name);
    console.log("DeskWidgets functional smoke test passed");
    clearTimeout(timeout);
    app.exit(0);
  } catch (error) {
    console.error(error);
    clearTimeout(timeout);
    app.exit(1);
  }
}).catch(error => { console.error(error); app.exit(1); });
