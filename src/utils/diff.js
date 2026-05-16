// Line-level diff via LCS, returned as aligned rows for a two-column view.
// Each row: { type: 'equal'|'mod'|'del'|'add', left, right, ln, rn }
// left/right are line strings (or null for a blank cell); ln/rn are 1-based
// line numbers (or null).

const MAX_CELLS = 4_000_000; // guard the O(n*m) table on huge files

function lcsOps(a, b) {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] =
        a[i] === b[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const ops = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      ops.push({ op: 'eq', a: a[i], b: b[j] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ op: 'del', a: a[i] });
      i++;
    } else {
      ops.push({ op: 'add', b: b[j] });
      j++;
    }
  }
  while (i < n) ops.push({ op: 'del', a: a[i++] });
  while (j < m) ops.push({ op: 'add', b: b[j++] });
  return ops;
}

export function diffLines(textA, textB) {
  const a = textA.split('\n');
  const b = textB.split('\n');

  let ops;
  if (a.length * b.length > MAX_CELLS) {
    // Fallback: index alignment (no LCS) for very large inputs.
    ops = [];
    const max = Math.max(a.length, b.length);
    for (let k = 0; k < max; k++) {
      if (k < a.length && k < b.length) {
        ops.push(
          a[k] === b[k]
            ? { op: 'eq', a: a[k], b: b[k] }
            : { op: 'del', a: a[k] }
        );
        if (a[k] !== b[k]) ops.push({ op: 'add', b: b[k] });
      } else if (k < a.length) {
        ops.push({ op: 'del', a: a[k] });
      } else {
        ops.push({ op: 'add', b: b[k] });
      }
    }
  } else {
    ops = lcsOps(a, b);
  }

  const rows = [];
  let ln = 1;
  let rn = 1;
  let delBuf = [];
  let addBuf = [];

  const flush = () => {
    const pairs = Math.min(delBuf.length, addBuf.length);
    for (let k = 0; k < pairs; k++) {
      rows.push({
        type: 'mod',
        left: delBuf[k],
        right: addBuf[k],
        ln: ln++,
        rn: rn++,
      });
    }
    for (let k = pairs; k < delBuf.length; k++) {
      rows.push({ type: 'del', left: delBuf[k], right: null, ln: ln++, rn: null });
    }
    for (let k = pairs; k < addBuf.length; k++) {
      rows.push({ type: 'add', left: null, right: addBuf[k], ln: null, rn: rn++ });
    }
    delBuf = [];
    addBuf = [];
  };

  for (const o of ops) {
    if (o.op === 'eq') {
      flush();
      rows.push({ type: 'equal', left: o.a, right: o.b, ln: ln++, rn: rn++ });
    } else if (o.op === 'del') {
      delBuf.push(o.a);
    } else {
      addBuf.push(o.b);
    }
  }
  flush();

  const changed = rows.filter((r) => r.type !== 'equal').length;
  return { rows, changed, total: rows.length };
}
