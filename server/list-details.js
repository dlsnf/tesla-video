'use strict';
const {randomBytes} = require('crypto');
// A ticket refers only to rows already returned to this logged-in session.
const buckets = new WeakMap();
function sendList(req, res, session, data) {
  if (!session || req.query.fast !== '1' || !data.items || !data.items.length) return res.json(data);
  let bucket = buckets.get(session);
  if (!bucket) buckets.set(session, bucket = new Map());
  const now = Date.now();
  for (const [key, value] of bucket) if (now >= value.until) bucket.delete(key);
  if (bucket.size >= 8) bucket.delete(bucket.keys().next().value);
  const token = randomBytes(16).toString('hex');
  const rows = data.items.slice(0,40).map(({id,views,uploaded,ts,members}) => ({id,views,uploaded,ts,members}));
  bucket.set(token,{rows,until:now+90000});
  res.setHeader('Cache-Control','private, no-store');
  return res.json({...data,quick:false,details:token});
}
function take(session, token) {
  const bucket = buckets.get(session);
  const job = bucket && bucket.get(token);
  if (!job) return null;
  bucket.delete(token);
  return Date.now()<job.until ? job.rows : null;
}
module.exports={sendList,take};
