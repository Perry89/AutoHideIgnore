const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

test('Opera Chromium worker loads its imports and answers messages without a browser global', async () => {
    let listener;
    const imports = [];
    const context = vm.createContext({
        chrome: {
            runtime: { onMessage: { addListener(fn) { listener = fn; } } },
            storage: { local: { async get() { return { categoryDictionaryCache: { checkedAt: Date.now(), data: null } }; } } }
        },
        fetch() { assert.fail('Fresh dictionary cache and unconfigured translation must not fetch'); },
        AbortSignal, setTimeout, Date
    });
    context.importScripts = (...names) => {
        for (const name of names) {
            imports.push(name);
            vm.runInContext(fs.readFileSync(`src/${name}`, 'utf8'), context);
        }
    };
    vm.runInContext(fs.readFileSync('src/background.js', 'utf8'), context);
    assert.deepEqual(imports, ['translation-config.js', 'keyword-cache.js']);
    const sender = { tab: { id: 1 }, url: 'https://www.fcbarca.com/la-rambla' };
    const dictionary = await new Promise(resolve => {
        assert.equal(listener({ type: 'getCategoryDictionary' }, sender, resolve), true);
    });
    assert.equal(dictionary.dictionary, null);
    const correction = await new Promise(resolve => {
        assert.equal(listener({ type: 'translateBorneo', commentId: 'comment-123', text: 'tekst' }, sender, resolve), true);
    });
    assert.match(correction.error, /konfigurację Firebase/);
});
