// Reading what people post, and small bits of wording the bot, the board and the commands share.
export const CHEAPER_COMMAND = /^\/cheaper\b/im, BREAK_COMMAND = /^\/break\b/im;
export const ada = (lovelace) => `${(lovelace / 1e6).toFixed(4)} ₳`;

/** The compiled contract in some text: the longest run of hex, or null. */
export const findHex = (text) => {
  const runs = String(text).replace(/([0-9a-f])\r?\n(?=[0-9a-f])/gi, '$1').match(/[0-9a-f]{100,}/gi);
  return runs ? runs.sort((a, b) => b.length - a.length)[0].toLowerCase() : null;
};

const MAX = 2000;
/** The transaction in some text: { tx } or { bad } with a message for the person who wrote it. */
export const findTx = (text) => {
  const t = String(text), from = t.indexOf('{'), to = t.lastIndexOf('}');
  if (from < 0 || to < from) return { bad: "I couldn't find a transaction in that. Put it on the line after `/break`, starting with `{`." };
  // Anything written after the transaction may have brackets of its own, so stop where the first one closes.
  let depth = 0, quoted = false, end = -1;
  for (let i = from; i <= to && end < 0; i++) {
    const c = t[i];
    if (quoted) { if (c === '\\') i++; else if (c === '"') quoted = false; } else if (c === '"') quoted = true;
    else if (c === '{') depth++; else if (c === '}' && --depth === 0) end = i;
  }
  try {
    const tx = JSON.parse(t.slice(from, end + 1));
    return JSON.stringify(tx).length > MAX ? { bad: `That transaction is over ${MAX} characters. Can you make the same thing happen with a smaller one?` } : { tx };
  } catch { return { bad: "I couldn't read that transaction. It has to be JSON: names and words in \"double quotes\", and no comma after the last thing in a list." }; }
};

/** A transaction in a code block, with one line for each thing it spends. */
export const show = (tx) => {
  const line = (x) => JSON.stringify(x).replace(/([:,])(?=["{[\d])/g, '$1 ');
  const parts = Object.entries(tx).map(([k, v]) => (k === 'spend' && Array.isArray(v) ? `  "spend": [\n${v.map((x) => `    ${line(x)}`).join(',\n')}\n  ]` : `  "${k}": ${line(v)}`));
  return `\`\`\`json\n{\n${parts.join(',\n')}\n}\n\`\`\``;
};
