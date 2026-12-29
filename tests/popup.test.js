const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { parseHTML } = require('linkedom');

for (const browser of ['firefox', 'chrome']) {
    test(`${browser} popup keeps saved preferences and category identifiers with translated labels`, async () => {
        const saved = { ignoredCategories: ['football', 'inny_sport'], categorizationEnabled: true,
            legacyModeEnabled: true, mentionIgnoreEnabled: false, hideXPostsEnabled: true, borneoTranslatorEnabled: false };
        const messages = [];
        const api = {
            storage: { local: {
                async get(key) { return { [key]: saved[key] }; },
                async set(values) { Object.assign(saved, values); }
            } },
            tabs: {
                query(_options, callback) { const tabs = [{ id: 7 }]; return callback ? callback(tabs) : Promise.resolve(tabs); },
                async sendMessage(id, message) { messages.push({ id, type: message.type }); }
            }
        };
        async function openPopup() {
            const { document } = parseHTML(fs.readFileSync('popup/popup.html', 'utf8'));
            const context = vm.createContext({ document, console, [browser === 'firefox' ? 'browser' : 'chrome']: api });
            await vm.runInContext(fs.readFileSync('popup/popup.js', 'utf8'), context);
            return document;
        }
        let document = await openPopup();
        const rows = [...document.querySelectorAll('.category-row')];
        assert.equal(rows.length, 9);
        assert.equal(rows[2].textContent, 'Piłka nożna');
        assert.equal(rows[4].textContent, 'Inny sport');
        assert.equal(rows[2].querySelector('input').checked, true);
        assert.equal(document.getElementById('toggleLegacyMode').checked, true);
        const film = rows[7].querySelector('input');
        film.checked = true;
        await film.onchange();
        assert.deepEqual([...saved.ignoredCategories], ['football', 'inny_sport', 'film']);
        const categoryToggle = document.getElementById('toggleCategorization');
        categoryToggle.checked = false;
        await categoryToggle.onchange();
        assert.equal(document.getElementById('categoryFilters').hidden, true);
        for (const [id, key] of Object.entries({ toggleLegacyMode: 'legacyModeEnabled', toggleMentionIgnore: 'mentionIgnoreEnabled', toggleHideXPosts: 'hideXPostsEnabled', toggleBorneoTranslator: 'borneoTranslatorEnabled' })) {
            const toggle = document.getElementById(id);
            toggle.checked = !toggle.checked;
            await toggle.onchange();
            assert.equal(saved[key], toggle.checked);
        }
        document = await openPopup();
        assert.equal(document.getElementById('categoryFilters').hidden, true);
        assert.equal(document.querySelectorAll('.category-row input')[7].checked, true);
        assert.equal(document.getElementById('toggleLegacyMode').checked, false);
        assert.equal(messages.length, 6);
        assert.ok(messages.every(message => message.id === 7 && message.type === 'updateFilters'));
    });
}
