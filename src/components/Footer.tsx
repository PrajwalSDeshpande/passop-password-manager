import type { FC } from 'react'

const Footer: FC = () => {
  return (
    <footer className="bg-slate-800 text-slate-300 mt-auto py-5">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center gap-1">
        {/* Wordmark */}
        <div className="font-bold text-xl text-white select-none" aria-hidden="true">
          <span className="text-green-400">&lt;</span>
          PassOP
          <span className="text-green-400">/&gt;</span>
        </div>

        {/* Made with love */}
        <p className="text-sm flex items-center gap-1">
          Created with
          {/* Inline SVG heart — no CDN, no broken box */}
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="#ef4444"
            aria-label="love"
            role="img"
            className="inline-block"
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          by Prajwal S Deshpande
        </p>
      </div>
    </footer>
  )
}

export default Footer
