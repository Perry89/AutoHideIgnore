const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const { parseHTML } = require('linkedom');

test('continuous page changes cannot defer filtering; edited text is filtered without the popup', async () => {
    const { document } = parseHTML('<html><body><div id="comment-1"><div class="comment__content">Barcelona mecz gol</div></div></body></html>');
    const timers = new Map();
    let nextTimer = 0, observe, observerOptions, observedRoot;
    const values = { ignoredCategories: ['polityka'], borneoTranslatorEnabled: false };
    const context = vm.createContext({ document, URL, console,
        setTimeout(fn) { const id = ++nextTimer; timers.set(id, fn); return id; },
        clearTimeout(id) { timers.delete(id); },
        MutationObserver: class {
            constructor(callback) { observe = callback; }
            observe(root, options) { observedRoot = root; observerOptions = options; }
        },
        chrome: {
            runtime: { id: 'test', sendMessage: async () => ({}), onMessage: { addListener() {} } },
            storage: { local: { get: async key => ({ [key]: values[key] }), set: async data => Object.assign(values, data) }, onChanged: { addListener() {} } }
        }
    });
    vm.runInContext(fs.readFileSync('src/content.js', 'utf8'), context);
    await context.processComments();
    const comment = document.getElementById('comment-1');
    assert.equal(comment.style.display, '');
    const text = comment.querySelector('.comment__content').firstChild;
    text.textContent = 'Trump i Putin';
    observe([{ type: 'characterData', target: text }]);
    assert.equal(timers.size, 1, 'text edits schedule an automatic pass');
    const firstDeadline = [...timers.keys()][0];
    for (let i = 0; i < 50; i++) observe([{ type: 'childList', target: document.body }]);
    assert.ok(timers.has(firstDeadline), 'incoming changes preserve the first deadline');
    assert.equal(timers.size, 1);
    timers.get(firstDeadline)();
    timers.delete(firstDeadline);
    // Drain the asynchronous storage reads in the scheduled processing pass.
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(comment.style.display, 'none');
    assert.equal(observedRoot, document.documentElement);
    assert.equal(observerOptions.characterData, true);
    text.textContent = 'Barcelona mecz gol';
    observe([{ type: 'characterData', target: text }]);
    [...timers.values()][0]();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(comment.style.display, '', 'edits restore posts automatically too');
});

test('blocked notices hide before storage resolves, after page load, and when hydration restores styles', () => {
    const { document } = parseHTML('<html><body><div class="flex-col"><div><div id="comment-1">Post zablokowanego użytkownika Odblokuj <a>@Test</a>, aby zobaczyć treść.</div></div></div></body></html>');
    const events = {};
    let observe, options;
    const context = vm.createContext({ document, URL, console,
        addEventListener: (name, callback) => { events[name] = callback; },
        setTimeout() { return 1; },
        MutationObserver: class {
            constructor(callback) { observe = callback; }
            observe(root, settings) { options = settings; }
        },
        chrome: {
            runtime: { id: 'test', sendMessage: () => new Promise(() => {}), onMessage: { addListener() {} } },
            storage: { local: { get: () => new Promise(() => {}), set: async () => {} }, onChanged: { addListener() {} } }
        }
    });
    vm.runInContext(fs.readFileSync('src/content.js', 'utf8'), context);
    const card = document.getElementById('comment-1');
    const row = card.parentElement;
    assert.equal(card.style.display, 'none', 'initial hiding does not await storage');
    assert.equal(row.style.display, 'none');
    assert.ok(options.attributeFilter.includes('style'));
    card.style.display = '';
    row.style.display = '';
    observe([{ type: 'attributes', attributeName: 'style', target: card }]);
    assert.equal(card.style.display, 'none', 'hydration reset is immediately corrected');
    assert.equal(row.style.display, 'none');
    for (const event of ['load', 'pageshow']) {
        card.style.display = '';
        events[event]();
        assert.equal(card.style.display, 'none', event);
    }
});
