const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { parseHTML } = require('linkedom');

test('Edge manifest packages Chromium worker, content scripts and accessible Legacy assets', () => {
    const manifest = JSON.parse(fs.readFileSync('manifest.edge.json'));
    assert.equal(manifest.manifest_version, 3);
    assert.equal(manifest.browser_specific_settings, undefined);
    assert.deepEqual(manifest.permissions, ['storage']);
    const files = [manifest.background.service_worker, manifest.action.default_popup,
        ...manifest.content_scripts.flatMap(s => [...s.js, ...s.css])];
    for (const file of files) assert.ok(fs.existsSync(file), file);
    for (const host of ['*://fcbarca.com/*', '*://www.fcbarca.com/*']) {
        assert.ok(manifest.host_permissions.includes(host));
        assert.ok(manifest.content_scripts[0].matches.includes(host));
        assert.ok(manifest.web_accessible_resources[0].matches.includes(host));
    }
});

test('Edge Legacy fonts and stadium resolve through chrome.runtime without duplicate styles', async () => {
    const { document } = parseHTML('<html><head></head><body></body></html>');
    const values = { legacyModeEnabled: true };
    const prefix = 'chrome-extension://edge-test/';
    const context = vm.createContext({ document, URL, console, chrome: {
        runtime: { id: 'edge-test', getURL: path => prefix + path, sendMessage: async () => ({}) },
        storage: { local: { get: async key => ({ [key]: values[key] }), set: async () => {} } }
    }});
    const source = fs.readFileSync('src/content.js', 'utf8');
    vm.runInContext(source.slice(0, source.indexOf('if (document.readyState')), context);
    await context.processComments();
    await context.processComments();
    assert.equal(document.querySelectorAll('#lrc-legacy-assets').length, 1);
    const style = document.getElementById('lrc-legacy-assets').textContent;
    for (const path of ['fonts/ubuntu-regular.ttf', 'fonts/rajdhani-semibold.ttf', 'images/legacy-stadium.png']) {
        assert.ok(style.includes(prefix + 'src/' + path), path);
    }
    values.legacyModeEnabled = false;
    await context.processComments();
    assert.equal(document.documentElement.hasAttribute('data-lrc-legacy'), false);
});

test('Edge exposes Polish and English store metadata through localized manifest references', () => {
    const manifest = JSON.parse(fs.readFileSync('manifest.edge.json'));
    assert.equal(manifest.default_locale, 'pl');
    for (const locale of ['pl', 'en_US']) {
        const messages = JSON.parse(fs.readFileSync(`_locales/${locale}/messages.json`, 'utf8'));
        for (const field of ['name', 'description']) {
            const key = /^__MSG_(\w+)__$/.exec(manifest[field])?.[1];
            assert.ok(key, `${field} must use a message reference`);
            assert.ok(messages[key]?.message.trim(), `${locale}: ${key}`);
            assert.ok(messages[key].message.length <= (field === 'name' ? 75 : 132));
        }
    }
});
