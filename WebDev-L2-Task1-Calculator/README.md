# Calculator & Document Image Capture

A React + TypeScript calculator built with Vite for **Oasis Infobyte Web Development & Designing (Level 2, Task 1)**. Alongside standard arithmetic, history tracking, and a customizable weather/clock header, it lets you capture or upload photos of handwritten notes, bills, or paper calculations directly inside the workspace.

Live Demo: https://calculater-image-capture.netlify.app/

## Features

- Standard arithmetic calculations with expression preview and calculation history drawer
- Camera capture and file upload support to keep reference photos of physical bills or rough work next to your numbers
- Live date/time widget and city weather display (configurable in `src/app/components/Calculator.tsx`)
- Responsive interface styled with Tailwind CSS, Radix UI primitives, and Lucide icons

## Tech Stack

- React 18 + TypeScript
- Vite 6
- Tailwind CSS v4
- Material UI & Radix UI components

## Getting Started

```bash
cd WebDev-L2-Task1-Calculator
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. To create a production bundle:

```bash
npm run build
```

## Notes

- To connect live OpenWeather data instead of the default mock weather in the header, open `src/app/components/Calculator.tsx` and update `CITY_NAME` and `API_KEY`.

## Author

Anurag Kushwaha
