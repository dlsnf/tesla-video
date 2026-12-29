'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const allowed = new Set(['/js/common.js','/js/player.js','/js/jsmpeg.min.js','/css/app.css']);
module.exports = function assets(root) {
  const entries = new Map();
  return function (req,res,next) {
    if (req.method!=='GET' || !allowed.has(req.path) || !/^\d+$/.test(String(req.query.v||'')) || req.headers.range) return next();
    const file = path.join(root,req.path);
    const st = fs.statSync(file);
    const stamp = [st.ino,st.mtimeMs,st.size].join('/');
    let entry = entries.get(file);
    if (!entry || entry.stamp!==stamp) {
      const raw = fs.readFileSync(file);
      entry={stamp,raw,gzip:zlib.gzipSync(raw,{level:4})};
      entries.set(file,entry);
    }
    res.vary('Accept-Encoding');
    res.type(path.extname(file));
    res.setHeader('Cache-Control','private, max-age=3600, must-revalidate');
    if (req.acceptsEncodings('gzip','identity')==='gzip') {
      res.setHeader('Content-Encoding','gzip');
      return res.send(entry.gzip);
    }
    return res.send(entry.raw);
  };
};
