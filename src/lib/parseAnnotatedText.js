const INLINE_REGEX = /#(napaka|slabo)#([\s\S]*?)#([\s\S]*?)#/g;

function normalize(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function cleanPlain(text) {
  return text
    .replace(/#(napaka|slabo)#/g, '')
    .replace(/#\*/g, '')
    .replace(/#/g, '');
}

function cleanComment(comment) {
  return String(comment)
    .trim()
    .replace(/^\*+/, '')
    .replace(/\*+$/, '')
    .trim();
}

// Varnostna mreža: če model kljub navodilom vrne inline oznake.
function parseInline(text) {
  const segments = [];
  let lastIndex = 0;
  let match;

  INLINE_REGEX.lastIndex = 0;

  while ((match = INLINE_REGEX.exec(text)) !== null) {
    const before = text.slice(lastIndex, match.index);
    const plain = cleanPlain(before);
    if (plain) {
      segments.push({ type: 'text', text: plain });
    }

    segments.push({
      type: 'annotation',
      kind: match[1] === 'slabo' ? 'slabo' : 'napaka',
      text: match[2].trim(),
      comment: cleanComment(match[3]),
    });

    lastIndex = INLINE_REGEX.lastIndex;
  }

  const after = text.slice(lastIndex);
  const tail = cleanPlain(after);
  if (tail) {
    segments.push({ type: 'text', text: tail });
  }

  return segments;
}

// Glavni pristop: model vrne ločen seznam annotations z natančnimi izseki.
function parseStructured(text, annotations) {
  const located = [];
  let searchFrom = 0;

  for (const ann of annotations) {
    const snippet = typeof ann.text === 'string' ? ann.text.trim() : '';
    if (!snippet) continue;

    const comment = typeof ann.comment === 'string' ? ann.comment.trim() : '';
    const kind = ann.type === 'slabo' ? 'slabo' : 'napaka';

    let index = text.indexOf(snippet, searchFrom);
    if (index === -1) {
      // Tolerira manjše razlike (npr. manjkajoče strešice).
      const normText = normalize(text);
      const normSnippet = normalize(snippet);
      index = normText.indexOf(normSnippet, searchFrom);
    }
    if (index === -1) continue;

    located.push({
      kind,
      start: index,
      end: index + snippet.length,
      comment,
    });
    searchFrom = index + snippet.length;
  }

  located.sort((a, b) => a.start - b.start);

  const segments = [];
  let cursor = 0;

  for (const loc of located) {
    if (loc.start < cursor) continue;
    if (loc.start > cursor) {
      segments.push({ type: 'text', text: text.slice(cursor, loc.start) });
    }
    segments.push({
      type: 'annotation',
      kind: loc.kind,
      text: text.slice(loc.start, loc.end),
      comment: loc.comment,
    });
    cursor = loc.end;
  }

  if (cursor < text.length) {
    segments.push({ type: 'text', text: text.slice(cursor) });
  }

  return segments.length > 0 ? segments : [{ type: 'text', text }];
}

export function parseAnnotatedText(annotatedText, annotations) {
  const text = typeof annotatedText === 'string' ? annotatedText : '';

  if (Array.isArray(annotations) && annotations.length > 0) {
    return parseStructured(text, annotations);
  }

  if (text && /#(napaka|slabo)#/.test(text)) {
    return parseInline(text);
  }

  return [{ type: 'text', text }];
}
