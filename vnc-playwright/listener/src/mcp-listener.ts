import express from 'express';
import bodyParser from 'body-parser';
import { chromium, Browser, Page } from 'playwright';

const app = express();
app.use(bodyParser.json());

let browser: Browser | null = null;
let page: Page | null = null;

async function ensure(): Promise<Page> {
  if (!browser) {
    browser = await chromium.launch({
      headless: false,
      args: ['--no-sandbox', '--disable-dev-shm-usage']
    });
    page = await browser.newPage();
    await page.setViewportSize({ width: 1280, height: 720 });
  }
  return page!;
}

app.post('/cmd', async (req, res) => {
  const { type, url, selector, text } = req.body || {};
  try {
    const p = await ensure();

    switch (type) {
      case 'navigate':
      case 'open-browser':
        await p.goto(url);
        break;

      case 'click':
        await p.click(selector);
        break;

      case 'type':
        await p.fill(selector, text || '');
        break;

      case 'evaluate':
        const result = await p.evaluate(text);
        return res.json({ ok: true, result });

      case 'screenshot':
        const buffer = await p.screenshot({ fullPage: true });
        return res.json({ ok: true, base64: buffer.toString('base64') });

      case 'scroll':
        await p.evaluate(() => window.scrollBy(0, window.innerHeight));
        break;

      case 'ping':
        return res.json({ ok: true, msg: 'alive' });

      default:
        return res.status(400).json({ error: `Unknown command type: ${type}` });
    }

    return res.json({ ok: true });
  } catch (err: any) {
    console.error('Listener error:', err);
    return res.status(500).json({ error: err.message });
  }
});

app.listen(8123, () => console.log('✅ MCP Listener started on port 8123'));
