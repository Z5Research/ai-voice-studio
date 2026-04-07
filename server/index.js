/**
 * AI Voice Studio - Server
 * @version 0.1.0
 * @license MIT
 * 
 * A lightweight voice synthesis management system
 * Built with Express.js and SQLite
 */
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const initSqlJs = require('sql.js');

const app = express();
const PORT = process.env.PORT || 3097;
const DASHSCOPE_API_KEY = process.env.DASHSCOPE_API_KEY || '';

if (!DASHSCOPE_API_KEY) {
  console.warn('⚠️  Warning: DASHSCOPE_API_KEY environment variable not set');
}

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, '../public')));

const DATA_DIR = path.join(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'voice_studio.db');
const AUDIO_DIR = path.join(__dirname, '../public/audio');
const SCRIPTS_DIR = path.join(__dirname, '../scripts');

[DATA_DIR, AUDIO_DIR, SCRIPTS_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

let db;

function saveDatabase() {
  fs.writeFileSync(DB_FILE, Buffer.from(db.export()));
}

function generateId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

async function initDatabase() {
  const SQL = await initSqlJs();
  db = fs.existsSync(DB_FILE) ? new SQL.Database(fs.readFileSync(DB_FILE)) : new SQL.Database();

  db.run(`CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY, 
    name TEXT, 
    description TEXT, 
    cover TEXT, 
    created_at TEXT, 
    updated_at TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS courses (
    id TEXT PRIMARY KEY, 
    project_id TEXT, 
    title TEXT, 
    script TEXT, 
    word_count INTEGER, 
    voice_id TEXT, 
    audio_status TEXT, 
    audio_file TEXT, 
    audio_duration INTEGER, 
    audio_progress INTEGER, 
    audio_error TEXT, 
    created_at TEXT, 
    updated_at TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS voices (
    id TEXT PRIMARY KEY, 
    name TEXT, 
    model TEXT, 
    price REAL, 
    sample_audio TEXT, 
    is_default INTEGER, 
    created_at TEXT
  )`);

  const count = db.exec("SELECT COUNT(*) FROM voices")[0]?.values[0][0] || 0;
  if (count === 0) {
    // Sample voices - replace with your own voice IDs
    const defaultVoices = [
      ['your-voice-id-1', 'Default Voice (v3.5)', 'cosyvoice-v3.5-flash', 0.8, '', 1],
    ];
    defaultVoices.forEach(v => {
      db.run(`INSERT INTO voices VALUES (?,?,?,?,?,?,datetime('now'))`, v);
    });
    console.log('🎤 Initialized default voices');
  }
  saveDatabase();
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const results = [];
  while (stmt.step()) results.push(stmt.getAsObject());
  stmt.free();
  return results;
}

function queryOne(sql, params = []) {
  return queryAll(sql, params)[0] || null;
}

function runSql(sql, params = []) {
  db.run(sql, params);
  saveDatabase();
}

/**
 * Speech synthesis using DashScope API
 */
function synthesizeSpeech(text, voiceId, outputFile, model = 'cosyvoice-v3.5-flash') {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(SCRIPTS_DIR, 'generate_audio.py');

    const pythonScript = `#!/usr/bin/env python3
import os
import sys

os.environ['DASHSCOPE_API_KEY'] = '${DASHSCOPE_API_KEY}'

try:
    from dashscope.audio.tts_v2 import SpeechSynthesizer, AudioFormat

    text = """${text.replace(/"/g, '\\"')}"""
    voice_id = "${voiceId}"
    output_file = "${outputFile}"

    audio_format = AudioFormat.MP3_16000HZ_MONO_128KBPS

    synthesizer = SpeechSynthesizer(model="${model}", voice=voice_id, format=audio_format)
    audio = synthesizer.call(text)

    if audio is None:
        print("ERROR: No audio returned")
        sys.exit(1)

    if hasattr(audio, 'audio'):
        audio_data = audio.audio
    elif isinstance(audio, bytes):
        audio_data = audio
    else:
        audio_data = getattr(audio, 'data', None) or getattr(audio, 'content', None) or audio

    if isinstance(audio_data, bytes):
        with open(output_file, "wb") as f:
            f.write(audio_data)
        print("SUCCESS")
    else:
        print(f"ERROR: Unexpected audio type: {type(audio)}")
        sys.exit(1)

except Exception as e:
    import traceback
    print(f"ERROR: {e}")
    traceback.print_exc()
    sys.exit(1)
`;
    fs.writeFileSync(scriptPath, pythonScript);

    const py = spawn('python3', [scriptPath], {
      env: { ...process.env, DASHSCOPE_API_KEY }
    });

    let output = '';
    let error = '';

    py.stdout.on('data', data => output += data.toString());
    py.stderr.on('data', data => error += data.toString());

    py.on('close', code => {
      if (code === 0 && output.includes('SUCCESS')) {
        resolve(true);
      } else {
        reject(new Error(error || output || 'Speech synthesis failed'));
      }
    });

    py.on('error', err => reject(err));
  });
}

// ==================== REST API ====================

// Projects
app.get('/api/projects', (req, res) => {
  res.json(queryAll(`SELECT p.*,
    (SELECT COUNT(*) FROM courses WHERE project_id = p.id) as course_count,
    COALESCE((SELECT SUM(audio_duration) FROM courses WHERE project_id = p.id), 0) as total_duration
    FROM projects p ORDER BY created_at DESC`));
});

app.post('/api/projects', (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Project name is required' });
  const id = generateId('proj');
  const now = new Date().toISOString();
  runSql(`INSERT INTO projects VALUES (?, ?, ?, ?, ?, ?)`, [id, name, description || '', '', now, now]);
  res.json(queryOne('SELECT * FROM projects WHERE id = ?', [id]));
});

app.get('/api/projects/:id', (req, res) => {
  const p = queryOne(`SELECT p.*,
    (SELECT COUNT(*) FROM courses WHERE project_id = p.id) as course_count
    FROM projects p WHERE p.id = ?`, [req.params.id]);
  if (!p) return res.status(404).json({ error: 'Project not found' });
  res.json(p);
});

app.delete('/api/projects/:id', (req, res) => {
  queryAll('SELECT audio_file FROM courses WHERE project_id = ?', [req.params.id]).forEach(c => {
    if (c.audio_file) {
      const f = path.join(AUDIO_DIR, c.audio_file);
      fs.existsSync(f) && fs.unlinkSync(f);
    }
  });
  runSql('DELETE FROM courses WHERE project_id = ?', [req.params.id]);
  runSql('DELETE FROM projects WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

// Courses
app.get('/api/courses', (req, res) => {
  const sql = req.query.project_id
    ? 'SELECT * FROM courses WHERE project_id = ? ORDER BY created_at'
    : 'SELECT * FROM courses ORDER BY created_at DESC';
  res.json(queryAll(sql, req.query.project_id ? [req.query.project_id] : []));
});

app.post('/api/courses', (req, res) => {
  const { project_id, title, script, voice_id } = req.body;
  if (!project_id || !title) return res.status(400).json({ error: 'Project ID and title are required' });
  if (script?.length > 10000) return res.status(400).json({ error: 'Script exceeds 10000 characters' });

  const id = generateId('course');
  const now = new Date().toISOString();
  runSql(`INSERT INTO courses VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, project_id, title, script || '', (script || '').length, voice_id || null, 'pending', null, 0, 0, null, now, now]);
  res.json(queryOne('SELECT * FROM courses WHERE id = ?', [id]));
});

app.get('/api/courses/:id', (req, res) => {
  const c = queryOne('SELECT * FROM courses WHERE id = ?', [req.params.id]);
  if (!c) return res.status(404).json({ error: 'Course not found' });
  res.json(c);
});

app.put('/api/courses/:id', (req, res) => {
  const { title, script, voice_id } = req.body;
  const c = queryOne('SELECT * FROM courses WHERE id = ?', [req.params.id]);
  if (!c) return res.status(404).json({ error: 'Course not found' });

  runSql(`UPDATE courses SET title = ?, script = ?, word_count = ?, voice_id = ?, updated_at = ? WHERE id = ?`,
    [title || c.title, script ?? c.script, (script || c.script || '').length, voice_id || c.voice_id, new Date().toISOString(), req.params.id]);
  res.json(queryOne('SELECT * FROM courses WHERE id = ?', [req.params.id]));
});

app.delete('/api/courses/:id', (req, res) => {
  const c = queryOne('SELECT audio_file FROM courses WHERE id = ?', [req.params.id]);
  if (c?.audio_file) {
    const f = path.join(AUDIO_DIR, c.audio_file);
    fs.existsSync(f) && fs.unlinkSync(f);
  }
  runSql('DELETE FROM courses WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

app.get('/api/courses/:id/status', (req, res) => {
  const c = queryOne('SELECT audio_status, audio_progress, audio_error, audio_file, audio_duration FROM courses WHERE id = ?', [req.params.id]);
  if (!c) return res.status(404).json({ error: 'Course not found' });
  res.json(c);
});

// Voices
app.get('/api/voices', (req, res) => {
  res.json(queryAll('SELECT * FROM voices ORDER BY is_default DESC'));
});

app.post('/api/voices', (req, res) => {
  const { id, name, model, price, sample_audio } = req.body;
  const vid = id || generateId('voice');
  runSql(`INSERT INTO voices VALUES (?, ?, ?, ?, ?, 0, datetime('now'))`,
    [vid, name, model || 'cosyvoice-v3.5-flash', price || 0.8, sample_audio || '']);
  res.json(queryOne('SELECT * FROM voices WHERE id = ?', [vid]));
});

app.delete('/api/voices/:id', (req, res) => {
  runSql('DELETE FROM voices WHERE id = ? AND is_default = 0', [req.params.id]);
  res.json({ success: true });
});

// Audio Generation
const tasks = new Map();

app.post('/api/generate/:courseId', async (req, res) => {
  const { courseId } = req.params;
  const { voice_id } = req.body;

  const course = queryOne('SELECT * FROM courses WHERE id = ?', [courseId]);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  if (!course.script) return res.status(400).json({ error: 'Script is empty' });

  let voice = voice_id ? queryOne('SELECT * FROM voices WHERE id = ?', [voice_id]) : null;
  if (!voice) voice = queryOne('SELECT * FROM voices WHERE is_default = 1');
  if (!voice) return res.status(400).json({ error: 'No voice selected' });

  const taskId = generateId('task');
  tasks.set(taskId, { id: taskId, course_id: courseId, status: 'processing', progress: 0 });
  runSql(`UPDATE courses SET audio_status = 'processing', voice_id = ?, audio_progress = 0, audio_error = NULL WHERE id = ?`,
    [voice.id, courseId]);

  res.json({ task_id: taskId, status: 'processing' });

  // Background processing
  (async () => {
    try {
      runSql(`UPDATE courses SET audio_progress = 20 WHERE id = ?`, [courseId]);

      const audioFile = `${courseId}.mp3`;
      const outputPath = path.join(AUDIO_DIR, audioFile);

      await synthesizeSpeech(course.script, voice.id, outputPath, voice.model);

      runSql(`UPDATE courses SET audio_progress = 80 WHERE id = ?`, [courseId]);

      const stats = fs.statSync(outputPath);
      const duration = Math.ceil(course.word_count / 200 * 60);

      runSql(`UPDATE courses SET audio_status = 'completed', audio_file = ?, audio_duration = ?, audio_progress = 100 WHERE id = ?`,
        [audioFile, duration, courseId]);

      tasks.set(taskId, { ...tasks.get(taskId), status: 'completed', progress: 100, audio_file: audioFile });
      console.log(`✅ Audio generated: ${course.title} (${stats.size} bytes)`);

    } catch (error) {
      console.error(`❌ Audio generation failed:`, error.message);
      runSql(`UPDATE courses SET audio_status = 'failed', audio_error = ?, audio_progress = 0 WHERE id = ?`,
        [error.message, courseId]);
      tasks.set(taskId, { ...tasks.get(taskId), status: 'failed', error: error.message });
    }
  })();
});

app.get('/api/status/:taskId', (req, res) => {
  const t = tasks.get(req.params.taskId);
  if (!t) return res.status(404).json({ error: 'Task not found' });
  res.json(t);
});

// Audio Download
app.get('/api/audio/download/:filename', (req, res) => {
  const f = path.join(AUDIO_DIR, req.params.filename);
  if (!fs.existsSync(f)) return res.status(404).json({ error: 'File not found' });
  res.download(f);
});

// Stats & Health
app.get('/api/stats', (req, res) => {
  res.json({
    projects: queryOne('SELECT COUNT(*) as c FROM projects').c,
    courses: queryOne('SELECT COUNT(*) as c FROM courses').c,
    completed: queryOne("SELECT COUNT(*) as c FROM courses WHERE audio_status = 'completed'").c,
    total_words: queryOne('SELECT COALESCE(SUM(word_count), 0) as t FROM courses').t
  });
});

app.get('/api/health', (req, res) => res.json({ status: 'ok', version: '0.1.0' }));

// Start server
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`🎙️ AI Voice Studio running at http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
