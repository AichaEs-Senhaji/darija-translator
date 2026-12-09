const MENU_ID = "translate-to-darija";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: "Traduire en Darija",
    contexts: ["selection"]
  });

  // Permet d'ouvrir le Side Panel en cliquant sur l'icône de l'extension
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((err) => console.error("Erreur setPanelBehavior:", err));
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID || !info.selectionText) {
    return;
  }

  const selectedText = info.selectionText.trim();

  // Stocke le texte sélectionné pour que le Side Panel le traduise dès son ouverture
  await chrome.storage.local.set({
    pendingTranslation: {
      text: selectedText,
      timestamp: Date.now()
    }
  });

  if (tab && typeof tab.windowId === "number") {
    await chrome.sidePanel.open({ windowId: tab.windowId });
  }
});