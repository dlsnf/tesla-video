'use strict';

const { spawn } = require('child_process');
const { AsyncLocalStorage } = require('async_hooks');

const requestContext = new AsyncLocalStorage();

function abortedError() {
  return Object.assign(new Error('aborted'), { aborted: true });
}

function currentSignal() {
  const store = requestContext.getStore();
  return store && store.signal;
}

function clientGone() {
  const signal = currentSignal();
  return !!(signal && signal.aborted);
}

function run(cmd, args, opts) {
  opts = opts || {};
  const timeoutMs = opts.timeout || 25000;
  const signal = opts.signal || currentSignal();
  return new Promise(function (resolve, reject) {
    if (signal && signal.aborted) {
      reject(abortedError());
      return;
    }
    const child = spawn(cmd, args, {
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: process.env,
    });
    const out = [];
    const err = [];
    let done = false;

    const timer = setTimeout(function () {
      if (done) return;
      done = true;
      if (signal) signal.removeEventListener('abort', onAbort);
      try { killTree(child); } catch (e) {}
      reject(new Error(cmd + ' timeout'));
    }, timeoutMs);

    function onAbort() {
      if (done) return;
      done = true;
      if (signal) signal.removeEventListener('abort', onAbort);
      clearTimeout(timer);
      try { killTree(child); } catch (e) {}
      reject(abortedError());
    }
    if (signal) signal.addEventListener('abort', onAbort);

    child.stdout.on('data', function (d) { if (!done) out.push(d); });
    child.stderr.on('data', function (d) { if (!done) err.push(d); });
    child.on('error', function (e) {
      if (done) return;
      done = true;
      if (signal) signal.removeEventListener('abort', onAbort);
      clearTimeout(timer);
      reject(e);
    });
    child.on('close', function (code) {
      if (done) return;
      done = true;
      if (signal) signal.removeEventListener('abort', onAbort);
      clearTimeout(timer);
      const stdout = Buffer.concat(out).toString('utf8');
      const stderr = Buffer.concat(err).toString('utf8');
      if (code === 0 || stdout.trim()) {
        resolve({ stdout: stdout, stderr: stderr, code: code });
        return;
      }
      const msg = stderr.replace(/Deprecated Feature:[\s\S]*?(?=\n[A-Z]|\n$|$)/g, '').trim()
        || stderr.trim().slice(0, 400)
        || (cmd + ' exit ' + code);
      reject(Object.assign(new Error(msg.slice(0, 400)), {
        stdout: stdout,
        stderr: stderr,
        code: code,
      }));
    });
  });
}

function killTree(child) {
  if (!child || !child.pid) return;
  var pid = child.pid;
  try {
    process.kill(-pid, 'SIGKILL');
  } catch (eGroup) {}
  try {
    var killer = spawn('pkill', ['-9', '-P', String(pid)], { stdio: 'ignore' });
    killer.on('error', function () {});
    if (killer.unref) killer.unref();
  } catch (e0) {}
  try { child.kill('SIGKILL'); } catch (e1) {}
  try { process.kill(pid, 'SIGKILL'); } catch (e2) {}
}

module.exports = { run, killTree, requestContext, currentSignal, clientGone, abortedError };
