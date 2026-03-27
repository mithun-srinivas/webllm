# WebGPU LLM — In-Browser AI Chat

Run a lightweight language model **directly in your browser** using WebGPU acceleration. No server, no API keys — everything runs on your device.

## How it works

This project uses [WebLLM](https://github.com/mlc-ai/web-llm) by MLC AI, which compiles LLMs to WebGPU via Apache TVM. The model weights are downloaded once and cached in the browser. All inference runs locally on your GPU through the WebGPU API.

## Available models

| Model | Parameters | Download size | Notes |
|---|---|---|---|
| SmolLM2 360M | 360M | ~200 MB | Fastest load, good for testing |
| Qwen 2.5 0.5B | 500M | ~350 MB | Balanced quality/size |
| TinyLlama 1.1B | 1.1B | ~600 MB | Solid small model |
| Llama 3.2 1B | 1.2B | ~700 MB | Good quality at small size |
| SmolLM2 1.7B | 1.7B | ~900 MB | Better quality, still fast |
| Phi 3.5 Mini | 3.8B | ~2 GB | Best quality, needs more VRAM |

## Requirements

- A **WebGPU-compatible browser** (Chrome 113+, Edge 113+, or Chrome Canary)
- A GPU with WebGPU support — check at [webgpureport.org](https://webgpureport.org/)

## Quick start

```bash
npx serve .
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

## Project structure

```
index.html  — Single-page UI with chat interface
app.js      — WebLLM engine integration (loaded as ES module via CDN)
```

No build step is required. The `@mlc-ai/web-llm` library is imported directly from a CDN at runtime.
