(() => {
  'use strict';

  const maxBytes = 24 * 1024 * 1024;
  const large = '公开内容超过 24 MiB。请少选几个附件、压缩图片，或把大文件改成链接。';
  const invalid = '公开内容格式无效，请检查发布文件。';
  const privateFile = '选中的附件含有私有档案备份，请取消勾选该附件后再发布。';
  const binary = 'application/octet-stream';
  function need(ok, message = invalid) {
    if (!ok) throw new Error(message);
  }

  function base64(bytes) {
    if (bytes.toBase64) return bytes.toBase64();
    const chunks = [];
    // 每段取 3 的倍数，只有最后一段会产生补位符号。
    for (let i = 0; i < bytes.length; i += 24576) {
      chunks.push(btoa(String.fromCharCode(...bytes.subarray(i, i + 24576))));
    }
    return chunks.join('');
  }

  function fromBase64(encoded) {
    need(typeof encoded === 'string' && encoded.length % 4 === 0);
    try {
      if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded, { lastChunkHandling: 'strict' });
      const raw = atob(encoded);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      return bytes;
    } catch {
      throw new Error(invalid);
    }
  }

  // 仅识别常见的位图文件头。其他附件保留原字节，统一按二进制文件下载。
  function attachmentType(bytes, name, mayPreview) {
    const prefix = String.fromCharCode(...bytes.subarray(0, 12));
    need(!/\.frost\s*$/i.test(name || '') && !prefix.startsWith('FROST001'), privateFile);
    if (!mayPreview) return binary;
    if (prefix.startsWith('\xff\xd8\xff')) return 'image/jpeg';
    if (prefix.startsWith('\x89PNG\r\n\x1a\n')) return 'image/png';
    if (/^GIF8[79]a/.test(prefix)) return 'image/gif';
    if (prefix.startsWith('RIFF') && prefix.slice(8) === 'WEBP') return 'image/webp';
    if (/^ftypavi[fs]$/.test(prefix.slice(4))) return 'image/avif';
    return binary;
  }

  function publicText(value) {
    need(typeof value === 'string');
    need(!value.trimStart().startsWith('FROST001'), privateFile);
    return value;
  }

  function publicBlock(block) {
    if (block?.type === 'text') return { type: 'text', body: publicText(block.body) };
    need((block?.type === 'image' || block?.type === 'file') && block.blob);
    const item = { type: block.type, filename: block.filename, blob: block.blob };
    if (block.caption != null) item.caption = publicText(block.caption);
    return item;
  }

  // 顶层附件和分块笔记中的附件共用大小限制、文件头识别和备份拦截。
  function* attachments(snapshot) {
    for (const item of snapshot.entries) {
      if (item.blob) yield item;
      if (item.blocks) {
        for (const block of item.blocks) if (block.blob) yield block;
      }
    }
  }

  // 从零构建公开字段，任何未列出的私有字段都不会被序列化。
  function project(data, selection) {
    need(data?.profile && Array.isArray(data.boards) && Array.isArray(data.entries));
    const boards = [], entries = [], selected = new Set();
    const boardIds = selection && new Set(selection.boardIds);
    const entryIds = selection && new Set(selection.entryIds);
    for (const board of data.boards) {
      if (boardIds && !boardIds.has(board?.id)) continue;
      need(board);
      const { id, name, icon, subtitle } = board;
      const cover = selection && board.cover instanceof Blob ? 1 : board.cover;
      need(Number.isInteger(cover));
      const item = { id, name, icon, cover };
      if (subtitle != null) item.subtitle = subtitle;
      boards.push(item);
      selected.add(id);
    }
    for (const entry of data.entries) {
      // 只有所属板块和内容本身都被勾选时，才读取条目正文及附件。
      if (entryIds && (!entryIds.has(entry?.id) || !selected.has(entry?.boardId))) continue;
      need(entry && selected.has(entry.boardId));
      const { id, boardId, title, type, updated } = entry;
      const item = { id, boardId, title, type, updated };
      if (type === 'note' && entry.blocks !== undefined) {
        need(Array.isArray(entry.blocks));
        item.blocks = Array.from(entry.blocks, publicBlock);
      } else if (entry.body != null) item.body = publicText(entry.body);
      if (type === 'link') item.url = entry.url;
      if (type === 'file' || type === 'image') {
        need(entry.blob);
        if (entry.filename != null) item.filename = entry.filename;
        item.blob = entry.blob;
      }
      entries.push(item);
    }
    const { title, subtitle } = data.profile;
    return { version: 1, profile: { title, subtitle }, boards, entries };
  }

  async function encode(data, selection) {
    need(Array.isArray(selection?.boardIds) && Array.isArray(selection.entryIds),
      '请明确选择需要公开的板块和内容。');
    const snapshot = project(data, selection);
    // 在读取文件前先校验字段和预计的 Base64 长度，避免为超大附件分配内存。
    await window.Vault.normalize(snapshot);
    let total = 0;
    for (const item of attachments(snapshot)) {
      total += 4 * Math.ceil(item.blob.size / 3);
      need(total <= maxBytes, large);
      need(!/\.frost\s*$/i.test(item.blob.name || ''), privateFile);
    }
    for (const item of attachments(snapshot)) {
      const bytes = new Uint8Array(await item.blob.arrayBuffer());
      const type = attachmentType(bytes, item.filename, item.type === 'image');
      if (type === binary) item.type = 'file';
      item.blob = { type, data: base64(bytes) };
    }
    const file = new Blob([JSON.stringify(snapshot)], { type: 'application/json' });
    need(file.size <= maxBytes, large);
    return file;
  }

  async function decode(jsonText) {
    need(typeof jsonText === 'string');
    need(jsonText.length <= maxBytes && new Blob([jsonText]).size <= maxBytes, large);
    let raw;
    try { raw = JSON.parse(jsonText); } catch { throw new Error(invalid); }
    need(raw?.version === 1);
    const snapshot = project(raw);
    for (const item of attachments(snapshot)) {
      need(typeof item.blob.type === 'string');
      const bytes = fromBase64(item.blob.data);
      const type = attachmentType(bytes, item.filename, item.type === 'image');
      if (type === binary) item.type = 'file';
      item.blob = new Blob([bytes], { type });
    }
    return window.Vault.normalize(snapshot);
  }

  window.Release = Object.freeze({ encode, decode });
})();
