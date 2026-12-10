import { stringify } from 'devalue';

const title = 'Local-first storage';
const question = 'What is local-first storage?';
const answer = '**Local-first** storage keeps a copy of your notes on this device.';
const embeddedShareId = '00000000-0000-4000-8000-000000000001';
const streamedShareId = '00000000-0000-4000-8000-000000000002';

const embeddedConversation = {
  title,
  messages: [
    { id: 'question', role: 'user', content: question },
    { id: 'answer', role: 'assistant', content: answer },
  ],
};

const streamedConversation = {
  id: streamedShareId,
  title,
  current_node: 'answer',
  mapping: {
    question: {
      message: { id: 'question', author: { role: 'user' }, content: { parts: [question] } },
    },
    answer: {
      parent: 'question',
      message: { id: 'answer', author: { role: 'assistant' }, content: { parts: [answer] } },
    },
  },
};

const embeddedData = JSON.stringify({ conversation: embeddedConversation });
const streamedData = JSON.stringify(stringify(streamedConversation));
const embeddedPage = '<script id="__WEB_MOBILE_DATA__" type="application/json">' + embeddedData + '</script>';
const streamedPage = '<script>window.__reactRouterContext.streamController.enqueue(' + streamedData + ')</script>';
const previewPage = '<html><head><title>Check out this chat</title></head></html>';

// Replace only the upstream response. The app still receives the request and parses the HTML.
const originalFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const url = input instanceof Request ? input.url : String(input);
  let html;
  if (url === 'https://chatgpt.com/share/' + embeddedShareId) {
    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    html = headers.get('sec-fetch-mode') === 'navigate' ? embeddedPage : previewPage;
  } else if (url === 'https://chatgpt.com/share/' + streamedShareId) {
    html = streamedPage;
  } else {
    return originalFetch(input, init);
  }
  return Promise.resolve(new Response(html, { headers: { 'content-type': 'text/html' } }));
};
