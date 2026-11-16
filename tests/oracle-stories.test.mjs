import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const worker = readFileSync(join(root, '_worker.js'), 'utf8');
const html = readFileSync(join(root, 'index.html'), 'utf8');

function extractStoryBuilder(source) {
  const start = source.indexOf('function buildSajuStories(p){');
  assert.notEqual(start, -1, 'missing story builder');
  const end = source.indexOf('\n}\n', start);
  assert.notEqual(end, -1, 'missing story builder end');
  return source.slice(start, end + 2);
}

const paidStoryCode = extractStoryBuilder(worker);
const freeStoryCode = extractStoryBuilder(html);
const makeStories = new Function(paidStoryCode + '\nreturn buildSajuStories;')();
const makeReport = new Function(
  worker.replace('export default {', 'const handler = {') + '\nreturn report;'
)();

const pillar = (i) => ({ s: i % 10, b: i % 12 });
const example = (i) => ({
  year: pillar(i),
  month: pillar(i + 9),
  day: pillar(i + 23),
  hour: i % 3 === 0 ? null : pillar(i + 37)
});

const makeFreeStories = new Function(freeStoryCode + '\nreturn buildSajuStories;')();

test('public teaser matches each paid chapter lead but contains no paid continuation', () => {
  assert.doesNotMatch(freeStoryCode, /continuation\\s*:/);
  assert.doesNotMatch(freeStoryCode, /relationReading|crossScene|hourFocus|\\[명식의 실마리\\]/);
  for (let i = 0; i < 120; i++) {
    const p = example(i);
    const visible = makeFreeStories(p);
    const paid = makeStories(p);
    assert.equal(visible.length, 4);
    for (let j = 0; j < 4; j++) {
      assert.equal(visible[j].lead, paid[j].lead);
      assert.equal(visible[j].title, paid[j].title);
      assert.equal(visible[j].continuation, undefined);
      assert.ok(paid[j].continuation.length > 150);
      assert.ok(!freeStoryCode.includes(paid[j].continuation));
    }
  }
});

test('120 chart/profile combinations preserve four stories and seventeen chapters', () => {
  const differentLeads = [new Set(), new Set(), new Set(), new Set()];
  for (let i = 0; i < 120; i++) {
    const p = example(i);
    const stories = makeStories(p);
    const report = makeReport(p, {
      year: 1900 + i,
      sex: 'unspecified',
      concern: ['general', 'money', 'career', 'family', 'relationships', 'later'][i % 6],
      storyTopic: stories[i % 4]?.key || 'shadow'
    });
    assert.equal(stories.length, 4);
    assert.equal(report.sections.length, 17);
    for (let j = 0; j < 4; j++) {
      assert.ok(report.sections[j].text.startsWith(stories[j].lead));
      assert.ok(stories[j].continuation.includes('[명식의 실마리]'));
      assert.ok(!/혹시|상상해 보세요|undefined|NaN/.test(stories[j].lead + stories[j].continuation));
      differentLeads[j].add(stories[j].lead);
    }
    for (const section of report.sections) {
      assert.ok(section.text.length > 100, section.title);
      assert.ok(!/undefined|\[object Object\]|NaN/.test(section.text), section.title);
    }
  }
  for (const distinct of differentLeads) {
    assert.ok(distinct.size >= 10, 'not enough chart-dependent variation');
  }
});

test('unknown birth hour stays supported', () => {
  const p = example(0);
  assert.equal(p.hour, null);
  const report = makeReport(p, { concern: 'general' });
  assert.equal(report.sections.length, 17);
  assert.match(report.sections[0].text, /명식의 실마리/);
});

test('2027 ten-god statement derives from the day stem', () => {
  const p = example(0);
  p.day.s = 2; // 병화 vs 2027 정화 = 겁재
  assert.match(makeStories(p)[2].lead, /관계는 겁재/);
});

test('paid first story opens with a chart-specific choice rather than repeating the free public/private scene', () => {
  const original = example(18);
  const changed = structuredClone(original);
  changed.day.b = (changed.day.b + 1) % 12;
  const a = makeStories(original);
  const b = makeStories(changed);
  assert.match(a[0].lead, /일지 .*정기에 놓인 .*선택의 갈림길/);
  assert.doesNotMatch(a[0].lead, /월지 .*바깥 얼굴.*일지/);
  assert.match(a[1].lead, /월간 .*일간 기준/);
  assert.match(a[3].lead, /일지 .*본기 .*입니다/);
  assert.notEqual(a[0].lead, b[0].lead, 'a distinct day branch must alter the first reading');
  assert.notEqual(a[3].lead, b[3].lead, 'a distinct day branch must alter the relationship reading');
  assert.match(a[2].lead, /2027년.*원국에서|2027년.*대표적인 육합·충/s);
});
