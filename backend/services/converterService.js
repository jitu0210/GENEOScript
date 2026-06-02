function normalise(text) {
  return text.replace(/^﻿/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
}

function modelToGENEOScript(model) {
  const lines = [];
  for (const n of model.nodes) {
    lines.push('PERSON ' + n.id);
    if (n.name)        lines.push('NAME '   + n.name);
    if (n.age != null) lines.push('AGE '    + n.age);
    if (n.gender)      lines.push('GENDER ' + n.gender);
    if (n.generation)  lines.push('GEN '    + n.generation);
    if (n.status)      lines.push('STATUS ' + n.status);
    lines.push('');
  }
  for (const r of model.relations) lines.push(`RELATION ${r.from} ${r.type} ${r.to}`);
  return lines.join('\n').trim();
}

function parseJsonInput(text) {
  const obj = JSON.parse(text);
  let model;
  if (Array.isArray(obj.nodes)) model = obj;
  else if (obj.groom && Array.isArray(obj.groom.nodes)) model = obj.groom;
  else throw new Error('JSON must have a "nodes" array. Use the JSON Project export first.');
  return { ...model, relations: Array.isArray(model.relations) ? model.relations : [] };
}

module.exports = { normalise, modelToGENEOScript, parseJsonInput };
