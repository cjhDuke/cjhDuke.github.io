'use strict';

const { escapeHTML } = require('hexo-util');

// Hexo caches rendered posts independently of changes to renderer scripts.
hexo.extend.filter.register('before_generate', function () {
  const invalidations = [];

  for (const modelName of ['Post', 'Page']) {
    for (const document of this.model(modelName).toArray()) {
      if (document.content && document.content.includes('HEXOMATHPROTECTED')) {
        delete document.content;
        invalidations.push(document.save());
      }
    }
  }

  return Promise.all(invalidations);
}, 1);

function hasOddTrailingBackslashes(str, endIdx) {
  let count = 0;
  for (let k = endIdx - 1; k >= 0 && str[k] === '\\'; k--) {
    count++;
  }
  return count % 2 === 1;
}

function toSafeSlug(raw) {
  return raw
    .replace(/^\$+|\$+$/g, '')
    .replace(/[^a-zA-Z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

hexo.extend.filter.register('before_post_render', function (data) {
  const mathjaxConfig = hexo.config.mathjax || {};
  const isEnabled = data.mathjax === true || (mathjaxConfig.every_page === true && data.mathjax !== false);
  if (!isEnabled) return;

  const content = data.content;
  if (!content) return;

  const singleDollarsEnabled = mathjaxConfig.single_dollars !== false;
  const preservedMath = [];

  let i = 0;
  const len = content.length;
  let result = '';

  while (i < len) {
    // 1. Fenced code blocks (3+ backticks or tildes at line start after 0-3 spaces)
    if (i === 0 || content[i - 1] === '\n') {
      const fenceMatch = content.slice(i).match(/^[ \t]{0,3}(`{3,}|~{3,})[^\n]*\r?\n[\s\S]*?\r?\n[ \t]{0,3}\1[ \t]*(?=\r?\n|$)/);
      if (fenceMatch) {
        result += fenceMatch[0];
        i += fenceMatch[0].length;
        continue;
      }
    }

    // 2. Inline code (1 or more matching backticks)
    if (content[i] === '`') {
      const codeMatch = content.slice(i).match(/^(`+)([\s\S]*?)\1/);
      if (codeMatch) {
        result += codeMatch[0];
        i += codeMatch[0].length;
        continue;
      }
    }

    // 3. Escaped dollar
    if (content.startsWith('\\$', i)) {
      result += '\\$';
      i += 2;
      continue;
    }

    // 4. Display math $$...$$
    if (content.startsWith('$$', i)) {
      const endIdx = content.indexOf('$$', i + 2);
      if (endIdx !== -1) {
        const raw = content.slice(i, endIdx + 2);
        const index = preservedMath.length;
        preservedMath.push({ raw, isDisplay: true });
        result += `HEXOMATHPROTECTED${index}TOKEN`;
        i = endIdx + 2;
        continue;
      }
    }

    // 5. Inline math $...$
    if (singleDollarsEnabled && content[i] === '$') {
      if (i + 1 < len && !/\s/.test(content[i + 1])) {
        let foundClose = -1;
        let j = i + 1;
        while (j < len) {
          if (content[j] === '$') {
            const substring = content.slice(i, j + 1);
            if (/\r?\n[ \t]*\r?\n/.test(substring)) {
              break;
            }
            const prevChar = content[j - 1];
            if (!/\s/.test(prevChar) && !hasOddTrailingBackslashes(content, j)) {
              const nextChar = j + 1 < len ? content[j + 1] : '';
              if (!/[0-9]/.test(nextChar)) {
                foundClose = j;
                break;
              }
            }
          }
          j++;
        }

        if (foundClose !== -1) {
          const raw = content.slice(i, foundClose + 1);
          const index = preservedMath.length;
          preservedMath.push({ raw, isDisplay: false });
          result += `HEXOMATHPROTECTED${index}TOKEN`;
          i = foundClose + 1;
          continue;
        }
      }
    }

    result += content[i];
    i++;
  }

  data.content = result;
  if (preservedMath.length > 0) {
    data._preservedMath = preservedMath;
  }
}, 5);

hexo.extend.filter.register('after_post_render', function (data) {
  if (!data._preservedMath || !Array.isArray(data._preservedMath)) return;

  const preservedMath = data._preservedMath;
  let content = data.content;

  // Restore placeholders inside heading id / href attributes as safe slugs first
  content = content.replace(/\b(id|href)="([^"]*HEXOMATHPROTECTED\d+TOKEN[^"]*)"/g, (_, attr, val) => {
    const restored = val.replace(/HEXOMATHPROTECTED(\d+)TOKEN/g, (m, idx) => {
      const item = preservedMath[Number(idx)];
      return item ? toSafeSlug(item.raw) : m;
    });
    return `${attr}="${restored}"`;
  });

  for (let i = 0; i < preservedMath.length; i++) {
    const placeholder = `HEXOMATHPROTECTED${i}TOKEN`;
    const { raw, isDisplay } = preservedMath[i];
    const renderedMath = escapeHTML(raw);

    if (isDisplay) {
      content = content.split(`<p>${placeholder}</p>`).join(renderedMath);
    }
    content = content.split(placeholder).join(renderedMath);
  }

  data.content = content;
  delete data._preservedMath;
}, 1);
