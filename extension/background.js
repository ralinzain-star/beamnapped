// The first install opens a made-up chat to practice on.
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === "install") chrome.tabs.create({ url: "practice.html" });
});

// The game is injected only when the icon is clicked. A second click closes it (handled in game.js).
chrome.action.onClicked.addListener(async (tab) => {
  // Chrome does not inject into an extension's own pages, but the practice page already has the game
  if (tab.url?.startsWith(chrome.runtime.getURL(""))) return void chrome.runtime.sendMessage("toggle").catch(() => {});
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["art.js", "game.js"] });
    await chrome.action.setBadgeText({ tabId: tab.id, text: "" });
  } catch {
    // chrome:// pages, the Web Store and similar pages do not accept extensions.
    await chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: "#d8432e" });
    await chrome.action.setBadgeText({ tabId: tab.id, text: "×" });
    await chrome.action.setTitle({ tabId: tab.id, title: "Chrome does not allow extensions on this page. Try a regular website." });
  }
});

// Right-click the icon to practice again
chrome.runtime.onInstalled.addListener(() => chrome.contextMenus.create({ id: "practice", title: "Open the practice page", contexts: ["action"] }));
chrome.contextMenus.onClicked.addListener(({ menuItemId }) => { if (menuItemId === "practice") chrome.tabs.create({ url: "practice.html" }); });
