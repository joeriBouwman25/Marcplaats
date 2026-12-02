import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { injectGlobal } from '@emotion/css'
import App from './App'

injectGlobal({
  ':root': {
    '--mp-text': '#2d3c4d',
    '--mp-text-secondary': '#4b6179',
    '--mp-background': '#fbfbfa',
    '--mp-surface': '#ffffff',
    '--mp-background-secondary': '#f1f1f0',
    '--mp-brand': '#eda566',
    '--mp-brand-hover': '#d88254',
    '--mp-link': '#116db4',
    '--mp-link-hover': '#007bc5',
    '--mp-link-active': '#0e4d92',
    '--mp-border': '#c2c2c1',
    '--mp-border-soft': '#e5e5e4',
  },
  '*': {
    boxSizing: 'border-box',
  },
  html: {
    scrollBehavior: 'smooth',
  },
  body: {
    margin: 0,
    minWidth: 320,
    background: 'var(--mp-background)',
    color: 'var(--mp-text)',
    fontFamily: '"Roboto", sans-serif',
    WebkitFontSmoothing: 'antialiased',
  },
  button: {
    font: 'inherit',
  },
  input: {
    font: 'inherit',
  },
  a: {
    color: 'inherit',
  },
  '::selection': {
    background: '#ffe0c2',
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
