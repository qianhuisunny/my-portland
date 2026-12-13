import React from 'react'
import { CoffeeMenu } from './CoffeeMenu.jsx'

export function Service() {
  return (
    <>
      <div id="coffee" hidden>
        <small />
        <button />
        <button hidden />
        <button hidden />
        <button hidden>出店</button>
      </div>
      <button id="coffee-sound" aria-label="静音" title="静音">
        <svg
          viewBox="0 0 24 24"
          width="21"
          height="21"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 9h4l5-4v14l-5-4H3z" />
          <path className="waves" d="M15 9a4.2 4.2 0 010 6 M18 6a8.4 8.4 0 010 12" />
          <path className="muted" d="m16 9 6 6m-6 0 6-6" />
        </svg>
      </button>
      <CoffeeMenu />
    </>
  )
}
