document.getElementById("start").addEventListener("click", () => {
  const raw = document.getElementById("data").value;

  const rows = raw.split("\n").map(line => line.split(","));

  chrome.storage.local.set({ rows: rows }, () => {
    chrome.runtime.sendMessage({ action: "start" });
  });
});