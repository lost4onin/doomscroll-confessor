const openOptions = () => chrome.runtime.openOptionsPage();

chrome.action.onClicked.addListener(openOptions);
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === "install") return openOptions();
});
