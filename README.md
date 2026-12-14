# ROOMLY AI

**Your home. Your dimensions. Your style. Your budget. Designed by AI.**

ROOMLY is an early website prototype for an AI-powered interior design assistant, starting with the UAE market. This first slice lets someone upload a room photo, describe the room and their preferences, and receive a practical design brief from OpenAI vision.

## What's included

- A responsive, editorial-style Next.js website.
- Room photo upload and design preferences form.
- A server-side API route that sends the uploaded image and brief to OpenAI.
- A result panel for the generated design direction.
- Safe environment-variable handling; the API key is never exposed to the browser.

This is a prototype, not yet a production interior-design or shopping platform. It does not verify room measurements, identify purchasable SKUs, check inventory, or guarantee that furniture fits. Those need separate catalog and dimension-validation services.

## Requirements

- Node.js 20.9+
- npm
- An OpenAI API key with API billing enabled

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example environment file:

   ```bash
   cp .env.example .env.local
   ```

3. Add your key to `.env.local`:

   ```env
   OPENAI_API_KEY=your_secret_key
   OPENAI_MODEL=gpt-4.1-mini
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

Never commit `.env.local`, paste an API key into client-side code, or share it in chat. ChatGPT subscriptions and OpenAI API billing are separate.

## API

`POST /api/design` accepts `multipart/form-data`:

- `roomImage`: an image file (JPEG, PNG, or WebP; up to 8 MB)
- `roomType`: room category
- `style`: preferred interior style
- `budget`: approximate budget in AED
- `dimensions`: optional room dimensions
- `notes`: additional preferences or constraints

The route returns `{ "design": "..." }` or a JSON error.

## Suggested next steps

1. Add project accounts and saved design sessions.
2. Capture room dimensions, doors, windows, and fixed constraints.
3. Add a UAE-first product catalog using authorized retailer feeds or affiliate programs.
4. Match real products separately from generated visual concepts, then validate dimensions and budget.
5. Add image-generation variations, project history, and mobile clients against the same backend.

## Tech

- Next.js App Router + React + TypeScript
- OpenAI Node SDK (Responses API with image input)
- CSS, no component library required for this starter
