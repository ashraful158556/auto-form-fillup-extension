let rows = [];
let index = 0;

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "start") {
    chrome.storage.local.get("rows", (data) => {
      rows = data.rows;
      index = 0;
      processNext();
    });
  }
});

function processNext() {
  if (index >= rows.length) return;

  const [url, xpath, value, saveXpath] = rows[index];

  chrome.tabs.create({ url: url }, (tab) => {

    chrome.tabs.onUpdated.addListener(function listener(tabId, info) {

      if (tabId === tab.id && info.status === "complete") {
        chrome.tabs.onUpdated.removeListener(listener);

        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: fillForm,
          args: [xpath, value, saveXpath]
        });

        // ⏱️ Wait for save action, then close tab
        setTimeout(() => {
          chrome.tabs.remove(tab.id); // 🔥 CLOSE TAB

          index++;
          setTimeout(processNext, 2000); // next task

        }, 3000); // wait for save
      }
    });
  });
}

function fillForm(xpath, value, saveXpath) {
  function getElementByXPath(path) {
    return document.evaluate(
      path,
      document,
      null,
      XPathResult.FIRST_ORDERED_NODE_TYPE,
      null
    ).singleNodeValue;
  }

  const input = getElementByXPath(xpath);
  if (input) {
    input.value = value;
  }

  const btn = getElementByXPath(saveXpath);
  if (btn) {
    btn.click();
  }
}