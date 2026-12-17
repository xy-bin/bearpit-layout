/* 极简 Markdown 解析：输出小程序 WXML 可直接渲染的块数组 */

function inline(text) {
  var s = String(text == null ? '' : text);
  s = s.replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1');
  s = s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  s = s.replace(/\*\*([^*]+)\*\*/g, '$1');
  s = s.replace(/__([^_]+)__/g, '$1');
  s = s.replace(/`([^`]+)`/g, '$1');
  s = s.replace(/~~([^~]+)~~/g, '$1');
  return s.trim();
}

function isTableLine(line) {
  return /^\s*\|.*\|\s*$/.test(line || '');
}

function splitTableRow(line) {
  return String(line).trim().replace(/^\||\|$/g, '').split('|').map(function (cell) {
    return inline(cell);
  });
}

function isSeparatorRow(cells) {
  return cells.every(function (c) {
    return /^:?-{2,}:?$/.test(String(c).trim());
  });
}

function parse(body) {
  var lines = String(body || '').split(/\r?\n/);
  var blocks = [];
  var i = 0;

  while (i < lines.length) {
    var raw = lines[i];
    var line = String(raw || '').trim();

    if (!line) {
      i++;
      continue;
    }

    var image = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (image) {
      blocks.push({ type: 'image', alt: inline(image[1]), url: image[2] });
      i++;
      continue;
    }

    var heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      blocks.push({
        type: 'heading',
        level: heading[1].length,
        text: inline(heading[2])
      });
      i++;
      continue;
    }

    if (/^>/.test(line)) {
      var quoteLines = [];
      while (i < lines.length && /^\s*>/.test(lines[i] || '')) {
        quoteLines.push(String(lines[i]).replace(/^\s*>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'quote', text: inline(quoteLines.join(' ')) });
      continue;
    }

    if (isTableLine(line)) {
      var tableRows = [];
      while (i < lines.length && isTableLine(lines[i])) {
        var cells = splitTableRow(lines[i]);
        if (!isSeparatorRow(cells)) tableRows.push(cells);
        i++;
      }
      if (tableRows.length) {
        blocks.push({ type: 'table', rows: tableRows });
      }
      continue;
    }

    if (/^---+$/.test(line) || /^===+$/.test(line)) {
      blocks.push({ type: 'divider' });
      i++;
      continue;
    }

    var ordered = line.match(/^\d+[.、]\s+(.*)$/);
    if (ordered) {
      blocks.push({ type: 'list', ordered: true, text: inline(ordered[1]) });
      i++;
      continue;
    }

    var unordered = line.match(/^[-*+]\s+(.*)$/);
    if (unordered) {
      blocks.push({ type: 'list', ordered: false, text: inline(unordered[1]) });
      i++;
      continue;
    }

    var paraLines = [line];
    i++;
    while (i < lines.length) {
      var next = String(lines[i] || '').trim();
      if (!next) break;
      if (/^(!\[|#{1,4}\s|>|\||\d+[.、]\s|[-*+]\s|---+$|===+$)/.test(next)) break;
      paraLines.push(next);
      i++;
    }
    blocks.push({ type: 'para', text: inline(paraLines.join(' ')) });
  }

  return blocks;
}

module.exports = { parse: parse, inline: inline };
