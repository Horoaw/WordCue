chrome.action.onClicked.addListener(async tab => {
  try { await chrome.tabs.sendMessage(tab.id, {type:'book'}); }
  catch { await chrome.tabs.create({url:'https://www.youtube.com/#wordcue-book'}); }
});

chrome.runtime.onMessage.addListener((msg, sender, respond) => {
  if (msg.type !== 'define' || !/^[a-z'-]{1,60}$/i.test(msg.word)) return;
  const endpoint = msg.translate ? 'https://api.opendictionary.dev/api/v3/translations/en/' :
    'https://api.dictionaryapi.dev/api/v2/entries/en/';
  fetch(endpoint + encodeURIComponent(msg.word),
    {credentials:'omit', signal:AbortSignal.timeout(7000)})
    .then(r => r.ok ? r.json() : null).then(respond).catch(() => respond(null));
  return true;
});
