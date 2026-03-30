# Voz Devocional (Vite + React + TypeScript)

Aplicação mobile-first para leitura devocional diária, com geração de conteúdo via Gemini, histórico/favoritos e perfil.

## Requisitos

- Node.js 20+
- npm 10+

## Setup

```bash
npm install
```

Crie um arquivo `.env` na raiz:

```bash
VITE_GEMINI_API_KEY=sua_chave_api_gemini
```

## Execução

```bash
npm run dev
```

## Build de produção

```bash
npm run build
npm run preview
```

## Stack

- Vite + React + TypeScript
- Tailwind CSS 4
- `@google/genai` para gerar devocional
- `canvas-confetti` no botão de conclusão
- LocalStorage para persistência mock/realtime local
