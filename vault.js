(() => {
  'use strict';

  // 同一个校验过程用于本地数据和备份。只复制约定字段，未知属性不会进入界面。
  class VaultError extends Error {}
  const need = (ok, message = '档案数据不完整，请检查后重试。') => {
    if (!ok) throw new VaultError(message);
  };
  const text = value => typeof value === 'string';
  const named = value => text(value) && !!value.trim();
  const id = value => text(value) && /^[a-zA-Z0-9_-]+$/.test(value);
  const image = value => value instanceof Blob && /^image\/[a-z0-9.+-]+$/i.test(value.type);
  const media = value => {
    need(value instanceof Blob, '档案中的附件无效。');
    return value;
  };

  function validate(data, decode = media) {
    need(data?.profile && Array.isArray(data.boards) && Array.isArray(data.entries));
    const { title, subtitle, hero, avatar } = data.profile;
    need(named(title) && text(subtitle), '请检查档案名称和简介。');
    function picture(raw) {
      const blob = decode(raw);
      need(image(blob), '图片格式无效，请重新选择图片。');
      return blob;
    }
    function noteBlock(block) {
      if (block?.type === 'text') {
        need(text(block.body), '笔记文字格式无效。');
        return { type: 'text', body: block.body };
      }
      need((block?.type === 'image' || block?.type === 'file') && named(block.filename),
        '笔记附件类型或文件名无效。');
      const blob = block.type === 'image' ? picture(block.blob) : decode(block.blob);
      const item = { type: block.type, filename: block.filename, blob };
      if (block.caption != null) {
        need(text(block.caption), '笔记附件说明格式无效。');
        item.caption = block.caption;
      }
      return item;
    }
    const profile = { title, subtitle, hero: hero == null ? null : picture(hero),
      avatar: avatar == null ? null : picture(avatar) };
    const boardIds = new Set();
    const entryIds = new Set();
    const boards = data.boards.map(board => {
      need(id(board?.id) && !boardIds.has(board.id) && named(board.name) &&
        text(board.icon) && /^[a-zA-Z][a-zA-Z0-9_-]*$/.test(board.icon), '板块信息无效或重复。');
      boardIds.add(board.id);
      const { cover, subtitle } = board;
      const item = { id: board.id, name: board.name, icon: board.icon,
        cover: Number.isInteger(cover) && cover >= 1 && cover <= 8 ? cover : picture(cover) };
      if (subtitle != null) {
        need(text(subtitle) && Array.from(subtitle).length <= 40, '板块英文名不能超过 40 个字符。');
        item.subtitle = subtitle;
      }
      return item;
    });
    const entries = data.entries.map(entry => {
      need(id(entry?.id) && !entryIds.has(entry.id) && boardIds.has(entry.boardId),
        '内容标识重复，或找不到所属板块。');
      entryIds.add(entry.id);
      const { type, updated, star = false } = entry;
      need(named(entry.title) && ['note', 'link', 'image', 'file'].includes(type) &&
        Number.isSafeInteger(updated) && Math.abs(updated) <= 8640000000000000 &&
        typeof star === 'boolean', '请检查内容标题、类型和更新时间。');
      const item = { id: entry.id, boardId: entry.boardId, title: entry.title, type, star, updated };
      // 分块笔记只以 blocks 为准，不保留旧正文和已移出笔记的顶层附件。
      if (type === 'note' && entry.blocks !== undefined) {
        need(Array.isArray(entry.blocks), '笔记内容格式无效。');
        item.blocks = Array.from(entry.blocks, noteBlock);
        return item;
      }
      for (const key of ['body', 'url', 'filename']) {
        need(entry[key] == null || text(entry[key]));
        if (entry[key] !== undefined) item[key] = entry[key];
      }
      if (type === 'link' || item.url) {
        let valid = false;
        try {
          const url = new URL(item.url);
          valid = ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password;
        } catch {}
        need(valid, '请使用不含用户名和密码的有效 HTTP 或 HTTPS 网址。');
      }
      if (entry.blob !== undefined) item.blob = entry.blob == null ? null : decode(entry.blob);
      if (type === 'image') need(image(item.blob), '图片附件缺失或无效。');
      if (type === 'file') need(item.blob instanceof Blob, '文件附件缺失或无效。');
      return item;
    });
    return { profile, boards, entries };
  }

  let revision;
  const conflict = '档案已在其他标签页更改，请刷新页面后重试。';
  function storageError(error) {
    if (error instanceof VaultError) return error;
    return new VaultError(error?.name === 'QuotaExceededError'
      ? '浏览器存储空间不足，请释放空间后重试。'
      : '无法读写本地档案，请检查浏览器的网站数据权限和剩余空间。');
  }

  // 版本读取、冲突判断与写入放在同一个读写事务中。只有提交成功才更新内存版本。
  function transact(input, initial) {
    const expected = revision;
    return new Promise((resolve, reject) => {
      let request, blocked = false;
      const fail = error => reject(storageError(error));
      try { request = indexedDB.open('edamoto-studio', 1); } catch (error) { return fail(error); }
      request.onupgradeneeded = () => request.result.createObjectStore('archive');
      request.onerror = () => fail(request.error);
      request.onblocked = () => {
        blocked = true;
        fail(new VaultError('请关闭其他档案标签页，刷新后重试。'));
      };
      request.onsuccess = () => {
        const db = request.result;
        if (blocked) return db.close();
        let tx, next, data, failure;
        try {
          tx = db.transaction('archive', 'readwrite');
          const store = tx.objectStore('archive');
          const read = store.get('current');
          tx.onabort = () => fail(failure || tx.error);
          tx.oncomplete = () => {
            revision = next;
            resolve(data);
          };
          read.onsuccess = () => {
            try {
              const previous = read.result;
              if (initial && previous !== undefined) {
                need(named(previous?.revision));
                next = previous.revision;
                data = validate(previous.data);
                return;
              }
              if (!initial) need(expected && previous?.revision === expected, conflict);
              data = validate(input);
              next = crypto.getRandomValues(new Uint32Array(4)).join('-');
              store.put({ revision: next, data }, 'current');
            } catch (error) {
              failure = error;
              tx.abort();
            }
          };
        } catch (error) {
          fail(error);
        } finally {
          db.close();
        }
      };
    });
  }

  // .frost = 8 字节格式标识 + 4 字节元数据长度 + 4 字节 CRC32 + JSON + 顺序排列的原始附件。
  const magic = 'FROST001';
  const headerSize = 16;
  const table = Uint32Array.from({ length: 256 }, (_, n) => {
    for (let i = 0; i < 8; i++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0);
    return n;
  });
  async function checksum(blob) {
    let crc = -1;
    const chunk = 4 * 1024 * 1024;
    for (let i = 0; i < blob.size; i += chunk) {
      const bytes = new Uint8Array(await blob.slice(i, i + chunk).arrayBuffer());
      for (let j = 0; j < bytes.length; j++) crc = (crc >>> 8) ^ table[(crc ^ bytes[j]) & 255];
    }
    return (crc ^ -1) >>> 0;
  }

  async function pack(data) {
    try {
      const clean = validate(data);
      const parts = [];
      const json = JSON.stringify(clean, (_, value) => {
        if (!(value instanceof Blob)) return value;
        parts.push(value);
        return { size: value.size, type: value.type };
      });
      const metadata = new Blob([json]);
      need(metadata.size <= 0xffffffff, '档案文字超过备份格式容量。');
      const content = new Blob([metadata, ...parts]);
      const header = new Uint8Array(headerSize);
      header.set(new TextEncoder().encode(magic));
      const fields = new DataView(header.buffer);
      fields.setUint32(8, metadata.size, true);
      fields.setUint32(12, await checksum(content), true);
      return new Blob([header, content], { type: 'application/octet-stream' });
    } catch (error) {
      if (error instanceof VaultError) throw error;
      throw new VaultError('备份生成失败，请检查附件是否仍可读取。');
    }
  }

  async function unpack(file) {
    const invalid = '备份不完整或格式错误，请选择有效的 .frost 文件。';
    try {
      need(file instanceof Blob && file.size > headerSize, invalid);
      const header = new DataView(await file.slice(0, headerSize).arrayBuffer());
      const decoder = new TextDecoder('utf-8', { fatal: true });
      need(decoder.decode(new Uint8Array(header.buffer, 0, 8)) === magic, invalid);
      let cursor = headerSize + header.getUint32(8, true);
      need(cursor <= file.size && await checksum(file.slice(headerSize)) === header.getUint32(12, true), invalid);
      const json = decoder.decode(await file.slice(headerSize, cursor).arrayBuffer());
      const data = validate(JSON.parse(json), ref => {
        need(Number.isSafeInteger(ref?.size) && ref.size >= 0 && ref.size <= file.size - cursor &&
          text(ref.type) && /^[\x20-\x7e]*$/.test(ref.type), invalid);
        const start = cursor;
        cursor += ref.size;
        return file.slice(start, cursor, ref.type);
      });
      need(cursor === file.size, invalid);
      return data;
    } catch (error) {
      if (error instanceof VaultError) throw error;
      throw new VaultError(invalid);
    }
  }

  window.Vault = Object.freeze({
    async normalize(data) { return validate(data); },
    async load(seed) { return transact(seed, true); },
    async save(data) { await transact(data, false); },
    pack, unpack
  });
})();
