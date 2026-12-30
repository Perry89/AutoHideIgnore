const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { parseHTML } = require('linkedom');

// Structure observed on La Rambla and article discussions after the redesign.
function post(id, user, text, replies = '') {
    return `<div id="comment-${id}"><span id="discussion-${id}"></span><div class="contents"><div class="flex">
    <a href="/users/${user}"><img alt="${user}"></a><div class="min-w-0">
    <div class="mb-2 flex"><div class="flex"><div class="relative"><a class="font-semibold" href="/users/${user}">${user}</a></div><div><a href="/la-rambla/discussion/${id}"><time>1 min temu</time></a></div></div><button aria-label="Więcej"></button></div>
    <div><div class="overflow-hidden"><p class="font-reading">${text}</p></div></div></div></div></div>${replies}</div>`;
}
function setup(html, settings = {}, api = "chrome") {
    const { document } = parseHTML(`<html><body>${html}</body></html>`);
    const values = { borneoTranslatorEnabled: true, ...settings };
    const context = vm.createContext({ document, URL, console, [api]: {
        runtime: { id: 'test', sendMessage: async () => ({ translation: 'Poprawiony tekst @Test' }) },
        storage: { local: { get: async key => ({ [key]: values[key] }), set: async data => Object.assign(values, data) } }
    }});
    const source = fs.readFileSync('src/content.js', 'utf8');
    vm.runInContext(source.slice(0, source.indexOf('if (document.readyState')), context);
    return { document, context, values, process: () => context.processComments() };
}

test('new blocked notice is hidden, cached for mentions, and restored after unblock without detaching React nodes', async () => {
    const fixture = setup(`<div id="comment-1"><div>Post zablokowanego użytkownika</div><div>Odblokuj <button>@Luciano99</button>, aby zobaczyć treść.</div></div>` + post(2, 'Reader', '<a href="/users/Luciano99">@Luciano99</a> hej'), { mentionIgnoreEnabled: true });
    await fixture.process();
    assert.equal(fixture.document.getElementById('comment-1').style.display, 'none');
    assert.equal(fixture.document.getElementById('comment-2').style.display, 'none');
    assert.ok(fixture.values.ignoredUsernames.includes('luciano99'));
    fixture.document.getElementById('comment-1').innerHTML = post(3, 'Luciano99', 'Już odblokowany').replace('id="comment-3"', 'id="other"');
    await fixture.process();
    assert.equal(fixture.document.getElementById('comment-1').style.display, '');
    assert.equal(fixture.document.getElementById('comment-2').style.display, '');
});

test('quoted blocking notices remain visible and nested reply authors, labels and X embeds stay isolated', async () => {
    const quote = 'Post zablokowanego użytkownika Odblokuj @Luciano99, aby zobaczyć treść.';
    const fixture = setup(post(1, 'Reader', quote, post(2, 'Borneo', 'Trump i Putin', post(3, 'Other', '<a href="https://x.com/test/status/123">X</a>'))), { hideXPostsEnabled: true });
    await fixture.process();
    assert.equal(fixture.document.getElementById('comment-1').style.display, '');
    assert.equal(fixture.document.getElementById('comment-2').style.display, '');
    assert.equal(fixture.document.getElementById('comment-3').style.display, 'none');
    assert.equal(fixture.document.getElementById('comment-1').querySelector('.la-rambla-cleaner-category-label').textContent, 'inny');
    assert.equal(fixture.document.getElementById('comment-2').querySelector('.la-rambla-cleaner-category-label').textContent, 'polityka');
    assert.equal(fixture.document.querySelectorAll('.borneo-translator').length, 1);
    assert.equal(fixture.document.querySelector('.borneo-translator').closest('[id^="comment-"]').id, 'comment-2');
    fixture.values.hideXPostsEnabled = false;
    await fixture.process();
    assert.equal(fixture.document.getElementById('comment-3').style.display, '');
});

test('categories filter dynamically loaded redesigned posts and toggles restore them', async () => {
    const fixture = setup(post(1, 'Reader', 'mecz Barcelona gol'), { ignoredCategories: ['polityka'] });
    await fixture.process();
    fixture.document.body.insertAdjacentHTML('beforeend', post(2, 'Other', 'Trump i Putin'));
    await fixture.process();
    assert.equal(fixture.document.getElementById('comment-2').style.display, 'none');
    fixture.values.categorizationEnabled = false;
    await fixture.process();
    assert.equal(fixture.document.getElementById('comment-2').style.display, '');
    assert.equal(fixture.document.querySelectorAll('.la-rambla-cleaner-category-label').length, 0);
});

test('new hot discussion cards hide cached blocked authors and restore after unblock', async () => {
    const fixture = setup(`<a href="https://www.fcbarca.com/news/test#comment-123"><div><img alt="Luciano99"><span>Luciano99</span></div><blockquote>tekst</blockquote></a>`);
    vm.runInContext('ignoredUsernamesCache.add("luciano99")', fixture.context);
    await fixture.process();
    assert.equal(fixture.document.querySelector('a').style.display, 'none');
    vm.runInContext('ignoredUsernamesCache.clear()', fixture.context);
    await fixture.process();
    assert.equal(fixture.document.querySelector('a').style.display, '');
});

test('Borneo correction preserves new profile links, creates current URLs, and restores original content', async () => {
    const fixture = setup(post(1, 'Borneo', 'oryginalny <a href="/users/Test">@Test</a>'));
    await fixture.process();
    const content = fixture.context.commentContent(fixture.document.getElementById('comment-1'));
    fixture.context.renderBorneoCorrection(content, 'Poprawiony tekst @Test @Nowy https://example.com.');
    assert.equal(content.querySelector('a').getAttribute('href'), '/users/Test');
    assert.equal(content.querySelectorAll('a')[1].getAttribute('href'), '/users/Nowy');
    fixture.values.borneoTranslatorEnabled = false;
    await fixture.process();
    assert.match(content.textContent, /oryginalny/);
    assert.equal(fixture.document.querySelector('.borneo-translator'), null);
});


test('blocked reply notices use Komentarz and do not hide unrelated parent authors', async () => {
    const fixture = setup(post(1, 'Reader', 'Zwykły rodzic',
        `<div id="comment-2"><div>Komentarz zablokowanego użytkownika</div><div>Odblokuj <a href="/users/Borneo">@Borneo</a>, aby zobaczyć treść.</div></div>` +
        post(3, 'Other', '<a href="/users/Borneo">@Borneo</a> odpowiedź')), { mentionIgnoreEnabled: true });
    await fixture.process();
    assert.equal(fixture.document.getElementById('comment-1').style.display, '');
    assert.equal(fixture.document.getElementById('comment-2').style.display, 'none');
    assert.equal(fixture.document.getElementById('comment-3').style.display, 'none');
});

test('category filters collapse feed padding and restore the row without hiding shared reply lists', async () => {
    const fixture = setup(`<div class="flex flex-col"><div class="py-8 border-t">${post(1, 'Reader', 'Trump Putin')}</div><div class="py-8">${post(2, 'Other', 'hej')}</div></div>`, { ignoredCategories: ['polityka'] });
    await fixture.process();
    const row = fixture.document.getElementById('comment-1').parentElement;
    assert.equal(row.style.display, 'none');
    fixture.values.ignoredCategories = [];
    await fixture.process();
    assert.equal(row.style.display, '');
    assert.equal(fixture.document.getElementById('comment-2').style.display, '');
});


test('a reused feed row is restored when React replaces its hidden comment', async () => {
    const fixture = setup(`<div class="flex flex-col"><div class="py-8">${post(1, 'Reader', 'Trump Putin')}</div></div>`, { ignoredCategories: ['polityka'] });
    await fixture.process();
    const row = fixture.document.getElementById('comment-1').parentElement;
    assert.equal(row.style.display, 'none');
    row.innerHTML = post(2, 'Other', 'Widoczny komentarz');
    await fixture.process();
    assert.equal(row.style.display, '');
});

test('Legacy Mode preserves site nodes, survives new comments, and switches off without touching filters', async () => {
    const fixture = setup(`<header data-site-header="true"><nav><a href="/la-rambla">La Rambla</a></nav></header>
        <main><div class="container"><div><div><div><h1><a href="/la-rambla">La Rambla</a></h1></div></div></div>
        <div class="grid"><aside>Sidebar</aside><section><div><textarea>Draft</textarea><div><div class="feed-items"><div class="flex flex-col"><div class="py-8">${post(1, 'Reader', 'Trump Putin', post(2, 'Other', 'hej'))}</div></div></div></div></div></section></div></div></main>`, { ignoredCategories: ['polityka'] });
    const comment = fixture.document.getElementById('comment-1');
    const editor = fixture.document.querySelector('textarea');
    await fixture.process();
    assert.equal(fixture.document.documentElement.hasAttribute('data-lrc-legacy'), false);
    fixture.values.legacyModeEnabled = true;
    await fixture.process();
    assert.equal(fixture.document.documentElement.getAttribute('data-lrc-legacy'), 'true');
    assert.equal(fixture.document.documentElement.hasAttribute('data-lrc-rambla'), true);
    assert.equal(fixture.document.getElementById('comment-1'), comment);
    assert.equal(fixture.document.querySelector('textarea'), editor);
    assert.equal(editor.textContent, 'Draft');
    assert.equal(comment.getAttribute('data-lrc-card'), 'top');
    assert.equal(fixture.document.getElementById('comment-2').getAttribute('data-lrc-card'), 'reply');
    assert.equal(comment.parentElement.style.display, 'none');
    fixture.document.querySelector('.feed-items > div').insertAdjacentHTML('beforeend', `<div class="py-8">${post(3, 'New', 'Nowy wpis')}</div>`);
    await fixture.process();
    assert.equal(fixture.document.getElementById('comment-3').getAttribute('data-lrc-card'), 'top');
    const author = fixture.document.getElementById('comment-3').querySelector('a.font-semibold');
    author.classList.add('text-brand-navy');
    await fixture.process();
    assert.equal(fixture.document.getElementById('comment-3').getAttribute('data-lrc-theme'), 'light');
    fixture.values.legacyModeEnabled = false;
    await fixture.process();
    assert.equal(fixture.document.documentElement.hasAttribute('data-lrc-legacy'), false);
    assert.equal(comment.parentElement.style.display, 'none');
    assert.equal(fixture.document.querySelector('textarea'), editor);
});

test('Legacy distinguishes feed articles from centered article pages and refreshes the preview theme', async () => {
    const fixture = setup(`<main><h1><a href="/la-rambla">La Rambla</a></h1><div class="feed-items"><div class="flex flex-col"><div class="py-8"><article><div><a class="font-semibold text-brand-navy" href="/users/Editor">Editor</a></div><div><a href="/news/123-story"><h3>Story</h3></a><button aria-label="Polub artykuł">Like</button></div></article></div></div></div></main>`, { legacyModeEnabled: true });
    const article = fixture.document.querySelector('article');
    const like = article.querySelector('button');
    await fixture.process();
    assert.equal(article.getAttribute('data-lrc-card'), 'article');
    assert.equal(article.getAttribute('data-lrc-theme'), 'light');
    assert.ok(article.firstElementChild.hasAttribute('data-lrc-article-header'));
    assert.ok(article.parentElement.hasAttribute('data-lrc-row'));
    article.querySelector('a').classList.remove('text-brand-navy');
    await fixture.process();
    assert.equal(article.getAttribute('data-lrc-theme'), 'dark');
    assert.equal(article.querySelector('button'), like);
    fixture.values.legacyModeEnabled = false;
    await fixture.process();
    assert.equal(fixture.document.documentElement.hasAttribute('data-lrc-legacy'), false);
    fixture.document.querySelector('main').innerHTML = '<div class="container"><article><div class="flex"><div><h1>Full article</h1><div class="prose">Body</div></div><div>Sidebar</div></div></article></div>';
    fixture.values.legacyModeEnabled = true;
    await fixture.process();
    assert.ok(fixture.document.querySelector('article > div').hasAttribute('data-lrc-article-layout'));
    assert.equal(fixture.document.querySelector('article').hasAttribute('data-lrc-card'), false);
    assert.equal(fixture.document.documentElement.hasAttribute('data-lrc-rambla'), false);
});

function hotCard(id, preview, extra = '') {
    return `<a class="block border-b pb-4" href="/la-rambla/discussion/${id}" ${extra}><blockquote class="mb-3"><p>${preview}</p></blockquote><div class="counters">5 polubień · 27 odpowiedzi</div></a>`;
}

test('Hot X filtering restores real post content and embed nodes when disabled', async () => {
    const fixture = setup(`<aside><div class="space-y-4">` +
        hotCard(20, '<span>@Reader: </span>Pełna treść <twitter-widget>Post z X</twitter-widget>', 'style="display:flex"') +
        hotCard(21, '<span>@Reader: </span>Zwykły wpis') +
        hotCard(22, '<span>@Other: </span>https://x.com/club/status/123.') +
        hotCard(23, '<span>@Other: </span><twitter-widget>Tweet</twitter-widget>') +
        hotCard(24, '<span>@Other: </span>https://x.com/club') +
        hotCard(25, '<span>@Other: </span>https://x.com.evil.test/club/status/123') +
        hotCard(26, '<span>@: </span><img src="photo.jpg" alt="Zdjęcie">') + '</div></aside>', { hideXPostsEnabled: true });
    const cards = [...fixture.document.querySelectorAll('aside a')];
    const html = cards.map(card => card.innerHTML);
    const embed = cards[3].querySelector('twitter-widget');
    const originalXPost = cards[0].querySelector('twitter-widget');
    await fixture.process();
    for (const index of [0, 2, 3]) assert.equal(cards[index].style.display, 'none');
    for (const index of [1, 4, 5, 6]) assert.notEqual(cards[index].style.display, 'none');
    cards.forEach((card, i) => assert.equal(card.innerHTML, html[i]));
    assert.equal(fixture.document.querySelectorAll('aside a').length, 7, 'React nodes stay attached');
    fixture.values.hideXPostsEnabled = false;
    await fixture.process();
    assert.equal(cards[0].style.display, 'flex');
    for (const index of [2, 3]) assert.equal(cards[index].style.display, '');
    assert.equal(cards[3].querySelector('twitter-widget'), embed);
    assert.equal(cards[0].querySelector('twitter-widget'), originalXPost);
    assert.match(cards[0].textContent, /Pełna treść.*Post z X/);
});

test('Hot X filtering follows source posts without hiding parent discussions for an X reply or feed permalinks', async () => {
    const fixture = setup(post(30, 'Reader', 'Opis <a href="https://twitter.com/club/status/123">Tweet</a>') +
        post(31, 'Other', 'Zwykły rodzic', post(32, 'Reply', '<a href="https://x.com/club/status/456">Tweet</a>')) +
        '<aside>' + hotCard(30, '<span>@Reader: </span>Opis bez adresu') +
        hotCard(31, '<span>@Other: </span>Zwykły rodzic') +
        hotCard(32, '<span>@Reply: </span>Odpowiedź bez adresu') + '</aside>', { hideXPostsEnabled: true });
    const cards = [...fixture.document.querySelectorAll('aside a')];
    await fixture.process();
    assert.equal(cards[0].style.display, 'none');
    assert.notEqual(cards[1].style.display, 'none');
    assert.equal(cards[2].style.display, 'none');
    assert.equal(fixture.document.getElementById('comment-31').style.display, '');
    assert.notEqual(fixture.document.querySelector('#comment-31 a[href="/la-rambla/discussion/31"]').style.display, 'none');
    fixture.values.hideXPostsEnabled = false;
    await fixture.process();
    cards.forEach(card => assert.notEqual(card.style.display, 'none'));
});

test('Hot X filtering restores reused cards and keeps independently blocked sources hidden', async () => {
    const fixture = setup('<aside>' + hotCard(40, '<span>@Visible: </span>Tweet https://x.com/test/status/123') + hotCard(41, '<span>@: </span>') + '</aside>' +
        '<div id="comment-41"><div>Post zablokowanego użytkownika</div><div>Odblokuj <button>@Blocked</button>, aby zobaczyć treść.</div></div>', { hideXPostsEnabled: true });
    const cards = [...fixture.document.querySelectorAll('aside a')];
    await fixture.process();
    cards.forEach(card => assert.equal(card.style.display, 'none'));
    cards[0].querySelector('p').textContent = '@Visible: Nowy zwykły wpis';
    fixture.values.hideXPostsEnabled = false;
    await fixture.process();
    assert.equal(cards[0].style.display, '');
    assert.equal(cards[1].style.display, 'none');
    fixture.document.getElementById('comment-41').innerHTML = post(41, 'Blocked', 'Odblokowany').replace('id="comment-41"', 'id="unblocked-body"');
    cards[1].querySelector('p').textContent = '@Blocked: Odblokowany';
    await fixture.process();
    assert.equal(cards[1].style.display, '');
    fixture.values.hideXPostsEnabled = true;
    cards[0].querySelector('p').textContent = '@Visible: Tweet https://x.com/test/status/123';
    await fixture.process();
    assert.equal(cards[0].style.display, 'none');
});


test('Hot blocked-user metadata hides redacted cards independently of X and refreshes after unblock', async () => {
    const payload = { props: { hot_discussions: [{ id: 50, is_blocked: true }, { id: 51, is_blocked: false }] } };
    const fixture = setup('<div id="app"></div><aside>' + hotCard(50, '<span>@: </span>') +
        hotCard(51, '<span>@Reader: </span>Treść <twitter-widget>Oryginalny post X</twitter-widget>') + '</aside>', { hideXPostsEnabled: true });
    const root = fixture.document.getElementById('app');
    root.setAttribute('data-page', JSON.stringify(payload));
    const cards = [...fixture.document.querySelectorAll('aside a')];
    await fixture.process();
    cards.forEach(card => assert.equal(card.style.display, 'none'));
    fixture.values.hideXPostsEnabled = false;
    await fixture.process();
    assert.equal(cards[0].style.display, 'none', 'blocked placeholder must not reappear when X filtering is off');
    assert.equal(cards[1].style.display, '');
    assert.match(cards[1].textContent, /Treść.*Oryginalny post X/);
    payload.props.hot_discussions[0].is_blocked = false;
    root.setAttribute('data-page', JSON.stringify(payload));
    cards[0].querySelector('p').textContent = '@Unblocked: Przywrócony wpis';
    await fixture.process();
    assert.equal(cards[0].style.display, '');
});


for (const api of ['browser', 'chrome']) {
    test(`mobile Legacy keeps compact-heading feed text visible and finds a reordered sidebar (${api})`, async () => {
        const fixture = setup(`<header data-site-header><div><div class="container"><div><div class="logo-wrapper">Logo</div><nav aria-label="Menu główne"><a href="/la-rambla">La Rambla</a></nav><div><button aria-label="Menu">Menu</button></div></div></div></div></header>
            <main><div class="container"><h1>La Rambla</h1><div class="grid"><section id="mobile-feed"><div><div class="feed-items"><div class="flex flex-col"><div class="py-8">${post(60, 'Reader', 'Treść wpisu na telefonie', post(61, 'Reply', 'Odpowiedź'))}</div></div></div></div></section><aside id="mobile-sidebar"><div><h3>Gorące dyskusje</h3></div></aside></div></div></main>`, { legacyModeEnabled: true }, api);
        fixture.document.body.setAttribute('data-lrc-hero', '');
        fixture.document.getElementById('mobile-feed').setAttribute('data-lrc-sidebar', '');
        const feed = fixture.document.querySelector('.feed-items');
        const paragraph = fixture.document.querySelector('#comment-60 p');
        const reply = fixture.document.getElementById('comment-61');
        const menuLink = fixture.document.querySelector('nav a');
        await fixture.process();
        assert.ok(fixture.document.documentElement.hasAttribute('data-lrc-rambla'));
        assert.equal(feed.closest('[data-lrc-hero]'), null, 'hero styling must never cover the feed');
        assert.equal(fixture.document.body.hasAttribute('data-lrc-hero'), false);
        assert.ok(fixture.document.getElementById('mobile-sidebar').hasAttribute('data-lrc-sidebar'));
        assert.equal(fixture.document.getElementById('mobile-feed').hasAttribute('data-lrc-sidebar'), false);
        assert.equal(fixture.document.querySelector('#comment-60 p'), paragraph);
        assert.equal(paragraph.textContent, 'Treść wpisu na telefonie');
        assert.equal(reply.getAttribute('data-lrc-card'), 'reply');
        assert.equal(fixture.document.querySelector('nav a'), menuLink, 'navigation handlers stay attached');
        fixture.values.legacyModeEnabled = false;
        await fixture.process();
        assert.equal(fixture.document.documentElement.hasAttribute('data-lrc-legacy'), false);
        assert.equal(fixture.document.querySelector('#comment-60 p'), paragraph);
    });
}

test('mobile discussion routes enable Legacy styling without a linked page title', async () => {
    const fixture = setup(`<main><h1>Dyskusja</h1>${post(70, 'Reader', 'Wpis w dyskusji')}</main>`, { legacyModeEnabled: true }, 'browser');
    fixture.context.location = { pathname: '/la-rambla/discussion/70' };
    await fixture.process();
    assert.ok(fixture.document.documentElement.hasAttribute('data-lrc-rambla'));
    assert.equal(fixture.document.querySelector('#comment-70').getAttribute('data-lrc-card'), 'top');
    assert.equal(fixture.document.querySelector('#comment-70').closest('[data-lrc-hero]'), null);
});
