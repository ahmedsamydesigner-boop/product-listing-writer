# Product Listing Writer — كاتب إعلانات المنتجات

Give it a product name, or a photo, and get a listing ready to paste: title, five bullets and a description, in **Arabic and English**, tuned for the marketplace you pick.

![English UI](docs/screenshot-en.png)
![Arabic UI](docs/screenshot-ar.png)

## What it does

- **Name or photo.** Type the product name, drop a photo, or both. The photo is resized to 1024 px in the browser before it is sent, and the model is told to describe only what it can actually see.
- **Two languages at once.** Arabic written for Egyptian shoppers (not a translation), and natural English for the same product.
- **Marketplace aware.** General store, Amazon, Noon, Shopify or Instagram/Facebook — the prompt follows that platform's style and length limits.
- **Length you can trust.** Title ≤ 150 characters, each bullet ≤ 200, description 400–900. Every field shows its character count and turns red when it is over.
- **Copy per section or the whole listing** in one click.

## Getting a key (free)

1. Open [aistudio.google.com/apikey](https://aistudio.google.com/apikey) with your Google account.
2. Create an API key. The free tier is enough for this tool.
3. Paste it in **Settings** here. It is stored in this browser only (`localStorage`) and is never sent anywhere except Google's own endpoint.

Default model is `gemini-3.8-flash`; `gemini-3.5-flash-lite` is there if you want faster and cheaper.

## Run it

Open `index.html`, or use the hosted copy. No build, no server, no dependencies.

## Privacy

The page talks straight to `generativelanguage.googleapis.com`. There is no backend, no analytics and no account. Your key and your listings stay in the browser.

## How it was tested

18 automated checks in Chromium against the real page code:

- the request goes to `…/models/gemini-3.8-flash:generateContent` with the key, the product name, the JSON contract, and the photo as inline JPEG (base64 length checked);
- Arabic and English titles, five bullets, descriptions and keyword chips render correctly;
- character counters match the limits, copy-all puts the whole listing on the clipboard;
- the Arabic UI flips to RTL with the right labels;
- a reply wrapped in ```` ```json ```` fences still parses;
- a rejected key, a rate-limited key, an unparsable reply and a missing key each show their own message instead of a stack trace.

**What was stubbed:** the Gemini HTTP response. The endpoint itself was checked live from a browser: `POST /v1beta/models/{model}:generateContent` answers with its own JSON error for a bad key, and the response is readable cross-origin (CORS works from `file://` and from a web origin). Model IDs and free-tier availability were taken from Google's current model and pricing pages on 26 Dec 2026. A run with a real key is still worth doing once before you rely on it daily.

## بالعربي

اكتب اسم المنتج أو ارفع صورته، واخرج بإعلان جاهز: عنوان وخمس نقاط ووصف، بالعربي والإنجليزي، على مقاس المنصة اللي تختارها (أمازون، نون، شوبيفاي، إنستجرام). الصورة تُصغَّر داخل المتصفح قبل إرسالها. المفتاح مجاني من Google AI Studio ويُحفظ في متصفحك فقط، ولا يوجد سيرفر ولا حساب.
