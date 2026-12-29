const categories = [
    "polityka",
    "transfery",
    "football",
    "plotki",
    "inny_sport",
    "gry",
    "technologia",
    "film",
    "muzyka"
];

const categoryLabels = {
    polityka: "Polityka", transfery: "Transfery", football: "Piłka nożna",
    plotki: "Plotki", inny_sport: "Inny sport", gry: "Gry",
    technologia: "Technologia", film: "Film", muzyka: "Muzyka"
};

const ext = typeof browser !== "undefined" ? browser : chrome;

async function storageGet(key, fallback) {
    try {
        const res = await ext.storage.local.get(key);
        return res?.[key] ?? fallback;
    } catch (e) {
        console.warn(`${key} read failed:`, e);
        return fallback;
    }
}

async function storageSet(values) {
    try {
        await ext.storage.local.set(values);
    } catch (e) {
        console.warn("Storage write failed:", e);
    }
}

async function getActiveTab() {
    if (typeof browser !== "undefined") {
        const tabs = await browser.tabs.query({ active: true, currentWindow: true });
        return tabs[0];
    }

    return new Promise(resolve => {
        chrome.tabs.query({ active: true, currentWindow: true }, tabs => resolve(tabs[0]));
    });
}

async function notifyContentScript() {
    const tab = await getActiveTab();
    if (!tab?.id) return;

    try {
        await ext.tabs.sendMessage(tab.id, { type: "updateFilters" });
    } catch {
        // The current tab may not be www.fcbarca.com.
    }
}

function getIgnoredCategories() {
    return storageGet("ignoredCategories", []);
}

function saveIgnoredCategories(value) {
    return storageSet({ ignoredCategories: value });
}

function getCategorizationEnabled() {
    return storageGet("categorizationEnabled", true);
}

function setCategorizationEnabled(value) {
    return storageSet({ categorizationEnabled: value });
}

function getMentionIgnoreEnabled() {
    return storageGet("mentionIgnoreEnabled", false);
}

function setMentionIgnoreEnabled(value) {
    return storageSet({ mentionIgnoreEnabled: value });
}

async function render() {
    const container = document.getElementById("categories");
    const categoryFilters = document.getElementById("categoryFilters");
    const categoryToggle = document.getElementById("toggleCategorization");
    const borneoToggle = document.getElementById("toggleBorneoTranslator");
    const mentionToggle = document.getElementById("toggleMentionIgnore");
    const legacyToggle = document.getElementById("toggleLegacyMode");
    const hideXToggle = document.getElementById("toggleHideXPosts");

    const [ignored, enabled, mentionEnabled, borneoEnabled, hideXPosts, legacyEnabled] = await Promise.all([
        getIgnoredCategories(),
        getCategorizationEnabled(),
        getMentionIgnoreEnabled(),
        storageGet("borneoTranslatorEnabled", true),
        storageGet("hideXPostsEnabled", false),
        storageGet("legacyModeEnabled", false)
    ]);

    legacyToggle.checked = legacyEnabled;
    legacyToggle.onchange = async () => {
        await storageSet({ legacyModeEnabled: legacyToggle.checked });
        await notifyContentScript();
    };

    hideXToggle.checked = hideXPosts;
    hideXToggle.onchange = async () => {
        await storageSet({ hideXPostsEnabled: hideXToggle.checked });
        await notifyContentScript();
    };

    borneoToggle.checked = borneoEnabled;
    borneoToggle.onchange = async () => {
        await storageSet({ borneoTranslatorEnabled: borneoToggle.checked });
        await notifyContentScript();
    };
    categoryToggle.checked = enabled;
    mentionToggle.checked = mentionEnabled;
    container.innerHTML = "";
    categoryFilters.hidden = !enabled;

    mentionToggle.onchange = async () => {
        await setMentionIgnoreEnabled(mentionToggle.checked);
        await notifyContentScript();
    };

    categoryToggle.onchange = async () => {
        await setCategorizationEnabled(categoryToggle.checked);
        categoryFilters.hidden = !categoryToggle.checked;
        await notifyContentScript();
    };

    categories.forEach(category => {
        const row = document.createElement("label");
        row.className = "category-row";

        const name = document.createElement("span");
        name.textContent = categoryLabels[category] || category;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = ignored.includes(category);

        checkbox.onchange = async () => {
            let updated = await getIgnoredCategories();

            if (checkbox.checked && !updated.includes(category)) {
                updated.push(category);
            } else if (!checkbox.checked) {
                updated = updated.filter(item => item !== category);
            }

            await saveIgnoredCategories(updated);
            await notifyContentScript();
        };

        row.append(checkbox, name);
        container.appendChild(row);
    });
}

render();
