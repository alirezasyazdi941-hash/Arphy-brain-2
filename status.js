/* نوار مغزی پروژه: node status.js ← architecture.html
   وضعیت‌ها حدس زده نمی‌شوند: سبز = فایلش وجود دارد و یک آزمون موفق آن را بارگذاری می‌کند
   زرد = بخشی از قابلیت (~ در فهرست) یا بی‌آزمون · خاکستری = هنوز ساخته نشده.
   «نام=فایل» یا «نام=~فایل» (پوشش ناقص) یا فقط «نام» (پیشنهادی). */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const at = f => path.join(__dirname, f);

// گروه | مسئولیت | ورودی → خروجی | حالت شکست | ماژول‌ها
const G = `
L|Language & Grammar|interpret Persian text|text → tokens, parse|unparsed sentence returns null|Unicode Normalizer=norm;Persian Language Core=fa-lex;Tokenizer=tokenizer;Morphology Engine=fa-lex;Grammar Parser=grammar;Semantic Parser=fa-parse;Coreference Resolver=~fa-parse;Entity Resolver;Discourse Analyzer=~condense;Terminology Manager=~translator
L|Logic & Reasoning|formal inference|statements → proof|unsupported construction|Logic Engine=logic-engine;Formal Reasoner=logic-solve;Causal Reasoner=~fa-logic;Argument Mapper;Hypothesis Engine;Uncertainty Engine=~assistant;Evidence Analyzer=evidence;Counterexample Generator=~logic-solve
L|Mathematics|exact computation|expression → result|unsupported problem type|Arithmetic Engine=mathx;Algebra Solver=~mathx;Calculus Engine;Statistics Engine=~wordmath;Probability Engine=planner;Optimization Engine=~exam-solvers;Constraint Solver=~logic-solve;Numerical Validation=~planner
L|Engineering|code assistance|request → files|template not matched|Code Reasoner=~coder;Algorithm Analyzer=~coder-lib;Debugging Assistant=~coder-fix;Software Architecture Assistant;Test Generator;API and Tool Interpreter;Technical Documentation Reader=~reader
L|Data|tables and quality|data → findings|no table understanding|Data Ingestion=~sources;Data Cleaning=~monitor;Table Analyzer;Statistical Analysis;Visualization Engine;Anomaly Detection;Data Quality Auditor=~quality
L|Planning|split and order tasks|request → DAG|wrong split|Task Decomposition=task-planner;Dependency Graph=router;DAG Planner=router;Scheduling Engine=~agent-executor;Resource Manager=~storage;Execution Monitor=~agent-executor;Recovery Manager
R|Narrative|coherent conversation|context → prose|template repetition|Story Structure Analyzer;Narrative Generator=~skills;Conversation Continuity=conversation-manager;Dialogue Manager=chat-controller;Explanation Builder=~logic-engine;Analogy Engine;Example Generator
R|Style & Tone|match the speaker|reply → restyled reply|tone misread|Style Engine=tone;Tone Controller=tone;Formality Controller=~tone;Verbosity Controller=~condense;Emotional Context Analyzer=~tone;Persona Manager;Response Naturalizer=natural
R|Contextual Association|related meaning|query → neighbours|lexical match only|Concept Association=~scales;Semantic Similarity=~semantic;Analogy Discovery;Contextual Inference=~fusion;Implicit Meaning Analysis;Topic Continuity=~session-memory
R|Multimodal|read non-text input|file or audio → text|OCR noise, no audio|Image Input Adapter=~attach;OCR Engine=~attach;Chart and Diagram Reader;Audio Input Adapter;Speech Recognition;Voice Output;Multimodal Context Fusion
R|Creative|new alternatives|brief → draft|limited to templates|Creative Generator=~skills;Idea Exploration;Design Assistant=~coder-site;Visual Concept Builder=~canvas;Alternative Generation;Divergent Thinking
R|Human Interaction|intent and care|message → intent|unknown phrasing|User Intent Understanding=brain-intent;Conversational Adaptation=~natural;Empathy-aware Language=~tone;Social Context=~chat-intents;Interaction Feedback;Consistent Personality=~natural
C|Cognitive Orchestrator|route, run, monitor|message → answer|no expert confident|Cognitive Orchestrator=brain;Intent Router=brain-intent;Expert Router=brain;Task Planner=task-planner;Scheduler=~agent-executor;Context Manager=conversation-manager;Resource Manager=~model-manager;Event Bus;Metacognitive Supervisor=~monitor;Decision Controller=~brain;Recovery Controller=~cortex
M|Memory: six layers|keep and recall|turns → records|layer limit reached|Conversation Memory=memory-manager;Knowledge Memory=memory-manager;Episodic Memory=memory-manager;Semantic Memory=memory-manager;Preference Memory=memory-manager;Procedural and Tool Memory=memory-manager
M|Memory services|index and maintain|records → ranked recall|stale or conflicting facts|Memory Indexer=~bm25;Memory Retriever=fusion;Memory Consolidator=~session-memory;Memory Auditor;Deduplication Engine=~memory-manager;Forgetting Policy=~memory-manager;Provenance Tracker=~evidence;Conflict Resolver
D|Document Intelligence|deep reading|file → answers with page|scanned or broken PDF|Document Intake=~attach;Document Parser=reader;Document Segmenter=reader;Semantic Chunker=semantic;Hierarchical Context Builder=~reader;Semantic Map;Cross-Reference Resolver;Coreference Resolver=~fa-parse;Narrative Tracker;Attention Manager=~focus;Multi-Hop Retrieval;Contradiction Detector;Comprehension Monitor;Document Episodic Memory=~book;Memory Consolidator;Deep Reading Agent=reader
K|Retrieval & Web|find and verify|query → passages|source missing or offline|BM25=bm25;BM25+=semantic;TF-IDF;Trigram Similarity=fusion;Embedding Retrieval=~hybrid;Hybrid Retrieval=hybrid;Reciprocal Rank Fusion=fusion;Reranker=~fusion;Query Decomposition=~router;Graph Retrieval;Multi-Hop Retrieval;MinHash and Deduplication;Source Verification=~evidence;Citation Manager=~sources;Web Research Agent=web;External Data Connectors=~web;Data Provenance=~evidence
V|Validation, Trust & Safety|block or flag|draft → checked reply|keyword safety is incomplete|Claim Validator=evidence;Evidence Checker=evidence;Contradiction Detector;Hallucination Monitor=~quality;Confidence Calibrator=assistant;Unknown Detection=~hybrid;Safety Policy Engine=safety;Permission Manager;Privacy Guard=~research;Prompt Injection Guard;Audit Logger;Regression Test Suite=test
`.trim().split('\n').map(l => { const [side, name, job, io, fail, mods] = l.split('|'); return { side, name, job, io, fail, mods: mods.split(';') }; });

const AGENTS = [['Deep Reading', 'reader'], ['Reasoning', 'logic-engine'], ['Knowledge', 'hybrid'], ['Memory', 'memory-manager'], ['Language', 'expert-lang'], ['Research', 'web'], ['Narrative', '~skills'], ['Engineering', 'coder'], ['Scientific', '~mathx'], ['Multimodal', '~attach'], ['Metacognitive', '~monitor']];
const PIPE = ['Input', 'Safety reflex', 'Normalization', 'Intent', 'Orchestration', 'Memory + Retrieval', 'Specialist + Reasoning', 'Evidence check', 'Confidence', 'Response', 'Output', 'Feedback → Memory'];

// آزمون‌ها واقعاً اجرا می‌شوند؛ فقط فایل‌هایی که آزمون موفق بارگذاری می‌کند «آزموده» حساب می‌شوند
const tests = fs.readdirSync(__dirname).filter(f => /^test.*\.js$/.test(f) && f !== 'test-html.js');
const tested = new Set(), passed = [];
const walk = f => {
  if (tested.has(f) || !fs.existsSync(at(f))) return;
  tested.add(f);
  for (const m of fs.readFileSync(at(f), 'utf8').matchAll(/require\(\s*['"]\.\/([\w.-]+?)(?:\.js)?['"]\s*\)/g)) walk(m[1] + '.js');
};
for (const t of tests) if (spawnSync(process.execPath, [at(t)], { timeout: 60000 }).status === 0) { passed.push(t); walk(t); }

const count = { ok: 0, part: 0, plan: 0 };
function state(file) {
  if (!file) return ['plan', ''];
  const f = file.replace('~', '') + '.js';
  if (!fs.existsSync(at(f))) throw new Error('فایل نیست: ' + f);
  return [!file.startsWith('~') && tested.has(f) ? 'ok' : 'part', f];
}
const chip = m => { const [n, file] = m.split('='), [s, f] = state(file); count[s]++; return `<li class="${s}">${n}<small>${f}</small></li>`; };
const card = g => `<section class="g ${g.side}"><h3>${g.name}</h3><ul>${g.mods.map(chip).join('')}</ul></section>`;
const side = s => G.filter(g => g.side === s).map(card).join('');
const [L, R, C, M, rest] = ['L', 'R', 'C', 'M'].map(side).concat([['D', 'K', 'V'].map(side).join('')]);
const agents = AGENTS.map(([n, f]) => { const [s, file] = state(f); return `<li class="${s}">${n} Agent<small>${file}</small></li>`; }).join('');
const panel = G.map(g => {
  const files = [...new Set(g.mods.map(m => m.split('=')[1]).filter(Boolean).map(f => f.replace('~', '')))];
  const n = g.mods.filter(m => state(m.split('=')[1])[0] === 'ok').length;
  return `<tr><td>${g.name}</td><td>${{ L: 'Left hemisphere', R: 'Right hemisphere', C: 'Center', M: 'Memory', D: 'Documents', K: 'Retrieval', V: 'Trust' }[g.side]}</td><td>${g.job}</td><td>${g.io}</td><td>${files.join(', ')}</td><td>${g.fail}</td><td>${n}/${g.mods.length}</td></tr>`;
}).join('');
const total = count.ok + count.part + count.plan;

fs.writeFileSync(at('architecture.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Yazdi LM architecture</title>
<style>
:root{--ok:#2ee6a6;--part:#ffc857;--plan:#6b7590}*{box-sizing:border-box;margin:0;padding:0}
body{background:radial-gradient(circle at 50% 25%,#0d1836,#04060e 70%);color:#e8eeff;font:14px/1.35 system-ui,DejaVu Sans,sans-serif;padding:24px}
header{text-align:center}h1{font-size:34px;letter-spacing:1px}header p{color:#9fb0d8}
.legend{display:flex;gap:18px;justify-content:center;flex-wrap:wrap;margin:12px}.legend b{border-left-width:10px;border-left-style:solid;padding-left:6px}
main{display:grid;grid-template-columns:1fr 1.25fr 1fr;gap:14px}.col{display:flex;flex-direction:column;gap:10px}
.g,.box{border:1px solid #2a3a66;border-radius:12px;background:#0b1228cc;padding:10px}.L{border-color:#2bb8ff}.R{border-color:#b77cff}.C{border-color:#ffc857}.M{border-color:#2ee6d0}
h2{font-size:17px;text-align:center;margin:6px}h3{font-size:15px;margin-bottom:6px}ul{list-style:none;display:flex;flex-wrap:wrap;gap:4px}
li{border-left:5px solid;border-radius:4px;background:#111b38;padding:3px 7px;font-size:12.5px}li small{display:block;color:#8091bb;font-size:10px}
.ok{border-color:var(--ok)}.part{border-color:var(--part)}.plan{border-color:var(--plan);border-style:dashed;color:#a9b3cc}
.brain{display:block;width:100%;max-width:620px;margin:auto;border-radius:50%;mix-blend-mode:screen;-webkit-mask:radial-gradient(circle,#000 62%,#0000 71%);mask:radial-gradient(circle,#000 62%,#0000 71%)}
.wide{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:14px}.wide h3{font-size:16px}
.flow{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:14px 0}.flow span{border:1px solid #38e1ff;border-radius:20px;padding:5px 11px}
table{width:100%;border-collapse:collapse;font-size:12px}td,th{border:1px solid #263255;padding:4px 7px;text-align:left}.scroll{overflow-x:auto}
footer{text-align:center;font-size:20px;letter-spacing:3px;color:#ffc857;margin-top:16px}
@media(max-width:900px){body{padding:16px}main,.wide{grid-template-columns:1fr}h1{font-size:24px}}
</style>
<header><h1>YAZDI LM — COMPLETE COGNITIVE ARCHITECTURE</h1><p>From input perception to understanding, reasoning, memory and expression · Alireza Pourhossein Yazdi · NONONICK Digital Experience Studio</p>
<div class="legend"><b class="ok">IMPLEMENTED ${count.ok}: file exists and a passing test loads it</b><b class="part">PARTIAL ${count.part}: limited scope or untested</b><b class="plan">PROPOSED ${count.plan}: not built</b><span>of ${total} modules · ${passed.length}/${tests.length} test files passing</span></div></header>
<main><div class="col"><h2>◀ LEFT · Analytical cortex</h2>${L}</div>
<div class="col"><img class="brain" src="data:image/jpeg;base64,${fs.readFileSync(at('brain.jpg')).toString('base64')}" alt="Glass brain with two hemispheres joined by a bridge"><h2>▲ Both hemispheres ⇄ bridge ⇄ orchestrator ▼</h2>${C}<section class="g C"><h3>Specialist agents ⇄ orchestrator</h3><ul>${agents}</ul></section>${M}<p style="color:#8091bb;font-size:12px;text-align:center">Six memory layers are logical categories, not separate storage engines. Hemisphere split is an engineering metaphor, not neuroscience.</p></div>
<div class="col"><h2>RIGHT · Creative and contextual cortex ▶</h2>${R}</div></main>
<div class="flow">${PIPE.map(p => `<span>${p}</span>`).join('➜')}<span>↺ Evaluation</span></div>
<p style="text-align:center;color:#9fb0d8">Document hierarchy (target): Document → Chapter → Section → Paragraph → Sentence → Claim → Evidence (source, page, location, context)</p>
<div class="wide">${rest}</div>
<div class="box scroll" style="margin-top:14px"><h3>Engineering panel · performance metrics: not yet measured per module</h3><table><tr><th>Group</th><th>Parent</th><th>Responsibility</th><th>Input → Output</th><th>Dependencies</th><th>Failure condition</th><th>Validated</th></tr>${panel}</table></div>
<footer>UNDERSTAND — REMEMBER — REASON — VERIFY — COMMUNICATE — LEARN</footer></html>`);
console.log({ ...count, total, tests: passed.length + '/' + tests.length });
