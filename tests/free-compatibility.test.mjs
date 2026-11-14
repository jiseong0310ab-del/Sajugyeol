import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'compatibility.html'), 'utf8');
const start = html.indexOf('<script>\n(function(){');
const end = html.indexOf('</script>', start);
assert.ok(start > 0 && end > start, 'missing free compatibility engine');
const script = html.slice(start + '<script>'.length, end);

function reading(a, b) {
  const nodes = new Map();
  const makeNode = () => ({
    textContent: '', className: '', style: {}, children: [],
    append(...items) { this.children.push(...items); },
    addEventListener(event, handler) { if (event === 'submit') this.submitHandler = handler; },
    scrollIntoView() {},
    classList: { add() {} }
  });
  const document = {
    getElementById(id) {
      if (!nodes.has(id)) nodes.set(id, makeNode());
      return nodes.get(id);
    },
    createElement: makeNode
  };
  for (const [prefix, dob] of [['a', a], ['b', b]]) {
    for (const [key, value] of [['y', dob[0]], ['m', dob[1]], ['d', dob[2]]]) {
      document.getElementById(prefix + key).value = String(value);
    }
  }
  const { submit } = new Function('document', 'alert',
    script + '\nreturn {submit: document.getElementById("form").submitHandler};'
  )(document, message => { throw Error(message); });
  submit({ preventDefault() {} });
  return {
    title: document.getElementById('result-title').textContent,
    lead: document.getElementById('result-lead').textContent,
    chapters: document.getElementById('chapters').children.map(
      section => ({title: section.children[0].textContent, text: section.children[1].textContent})
    ),
    close: document.getElementById('last-line').textContent
  };
}

test('free compatibility interprets both directional ten-gods, not generic questions', () => {
  const pairs = [
    [[2004, 3, 10], [2005, 8, 1]],
    [[1992, 12, 30], [1998, 5, 4]],
    [[2000, 1, 1], [2004, 3, 10]]
  ];
  for (const [a,b] of pairs) {
    const result = reading(a,b);
    assert.equal(result.chapters.length, 4);
    assert.match(result.lead, /첫째의 눈에 둘째의 일간은.+둘째의 눈에 첫째는/);
    assert.match(result.chapters[0].text, /첫째가 둘째를 읽는 십성.+반대로 둘째가 첫째를 읽는 십성/s);
    assert.match(result.chapters[1].text, /생\(生\)|극\(剋\)|같은 오행/);
    assert.match(result.chapters[2].text, /일지/);
    assert.doesNotMatch(result.lead + result.chapters.map(x=>x.text).join('') + result.close,
      /undefined|NaN|상상해 보세요|적어 보세요|재으로|화을|토이|수을|계과/);
  }
});
