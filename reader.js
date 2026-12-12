(() => {
  'use strict';

  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escape = value => value.replace(/[&<>"']/g, ch => entities[ch]);

  function link(label, address) {
    try {
      if (!/^https?:\/\//i.test(address) || /[\s\\\u0000-\u001f\u007f]/.test(address)) return '';
      const url = new URL(address);
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return '';
      return `<a href="${escape(url.href)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;
    } catch {
      return '';
    }
  }

  // 每次只解析原文中的标记，不再对生成的 HTML 执行替换。图片与不支持的链接保留为文字。
  const tokens = /`([^`]+)`|(!?)\[([^\[\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)|\*\*([^*]+)\*\*|__([^_]+)__|\*([^*]+)\*|\b_([^_]+)_\b/g;
  function inline(line) {
    let out = '', at = 0;
    for (const match of line.matchAll(tokens)) {
      const [raw, code, image, label, address, bold, strong, em, italic] = match;
      out += escape(line.slice(at, match.index));
      if (code) out += `<code>${escape(code)}</code>`;
      else if (label) out += (!image && link(label, address)) || escape(raw);
      else if (bold || strong) out += `<strong>${escape(bold || strong)}</strong>`;
      else out += `<em>${escape(em || italic)}</em>`;
      at = match.index + raw.length;
    }
    return out + escape(line.slice(at));
  }

  function render(text) {
    const lines = String(text ?? '').replace(/^\uFEFF/, '').split(/\r\n?|\n/);
    const result = [];
    let tag = '', group = [];
    function flush() {
      if (!tag) return;
      result.push(`<${tag}>${group.join(tag === 'p' || tag === 'blockquote' ? '<br>' : '')}</${tag}>`);
      tag = '';
      group = [];
    }
    function add(kind, line) {
      if (tag !== kind) flush();
      tag = kind;
      group.push(kind === 'ol' || kind === 'ul' ? `<li>${inline(line)}</li>` : inline(line));
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      let match;
      if (!line) flush();
      else if ((match = /^(`{3,}|~{3,})/.exec(line))) {
        flush();
        const fence = match[1], code = [];
        while (++i < lines.length) {
          const close = lines[i].trim();
          if (close.startsWith(fence) && (fence[0] === '`' ? /^`+$/ : /^~+$/).test(close)) break;
          code.push(lines[i]);
        }
        result.push(`<pre><code>${escape(code.join('\n'))}</code></pre>`);
      } else if ((match = /^(#{1,6})\s+(.+)$/.exec(line))) {
        flush();
        const n = match[1].length;
        result.push(`<h${n}>${inline(match[2])}</h${n}>`);
      } else if (/^(?:-(?:\s*-){2,}|\*(?:\s*\*){2,}|_(?:\s*_){2,})$/.test(line)) {
        flush();
        result.push('<hr>');
      } else if ((match = /^>\s?(.*)$/.exec(line))) add('blockquote', match[1]);
      else if ((match = /^[-+*]\s+(.+)$/.exec(line))) add('ul', match[1]);
      else if ((match = /^\d+[.)]\s+(.+)$/.exec(line))) add('ol', match[1]);
      else add('p', line);
    }
    flush();
    return result.join('\n');
  }

  window.Reader = Object.freeze({ render });
})();
