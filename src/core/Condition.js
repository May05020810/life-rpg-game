export function parseCondition(condition) {
  const conditions = [];
  const stack = [conditions];
  let cursor = 0;
  const len = condition.length;
  const flush = (i) => {
    const s = condition.substring(cursor, i).trim();
    cursor = i;
    if (s) stack[0].push(s);
  };
  for (let i = 0; i < len; i++) {
    const c = condition[i];
    if (c === '(') { flush(i); cursor++; const sub = []; stack[0].push(sub); stack.unshift(sub); }
    else if (c === ')') { flush(i); cursor++; stack.shift(); }
    else if (c === '|' || c === '&') { flush(i); flush(i + 1); }
  }
  flush(len);
  return conditions;
}

export function checkCondition(property, condition) {
  if (!condition) return true;
  return _check(property, parseCondition(condition));
}

function _check(property, node) {
  if (!Array.isArray(node)) return _eval(property, node);
  if (node.length === 0) return true;
  if (node.length === 1) return _check(property, node[0]);
  let ret = _check(property, node[0]);
  for (let i = 1; i < node.length; i += 2) {
    if (node[i] === '&') { if (!_check(property, node[i + 1])) ret = false; }
    else if (node[i] === '|') { if (_check(property, node[i + 1])) return true; }
  }
  return ret;
}

function _eval(property, expr) {
  const i = expr.search(/[><!\?=]/);
  if (i === -1) return true;
  const prop = expr.substring(0, i);
  let sym = expr[i];
  if (expr[i + 1] === '=') sym += '=';
  const raw = expr.substring(i + sym.length);
  const val = raw[0] === '[' ? JSON.parse(raw) : Number(raw);
  const data = property.get(prop);
  switch (sym) {
    case '>': return data > val;
    case '<': return data < val;
    case '>=': return data >= val;
    case '<=': return data <= val;
    case '=': return Array.isArray(data) ? data.includes(val) : data == val;
    case '!=': return Array.isArray(data) ? !data.includes(val) : data != val;
    case '?': return Array.isArray(data) ? data.some(p => val.includes(p)) : val.includes(data);
    case '!': return Array.isArray(data) ? !data.some(p => val.includes(p)) : !val.includes(data);
    default: return false;
  }
}
