import { useEffect, useState } from "react";

export default function PageNotFound() {
  const [counter, setCounter] = useState(5);

  useEffect(() => {
    if (counter === 0) {
      window.location.replace("https://www.arshades.it/en/");
    }
    const timer = setTimeout(() => setCounter((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [counter]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-sky-100 to-indigo-200">
      <div className="flex flex-col items-center animate-fade-in">
        <svg
          className="w-24 h-24 text-indigo-500 animate-bounce mb-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          viewBox="0 0 48 48"
        >
          <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="3" fill="none" />
          <text x="24" y="30" textAnchor="middle" fontSize="20" fill="currentColor" fontWeight="bold">404</text>
        </svg>
        <h1 className="text-5xl font-extrabold text-indigo-600 drop-shadow mb-4 tracking-widest animate-pulse">404</h1>
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">Oops! Page not found.</h2>
        <p className="text-gray-500 text-center mb-6 max-w-xs">
          The page you’re looking for doesn’t exist.<br />
          You will be redirected in <span className="font-bold text-indigo-700">{counter}</span> seconds...
        </p>
        <a
          href="https://www.arshades.it/en/"
          className="inline-block mt-2 px-6 py-2 rounded-xl bg-indigo-500 text-white font-semibold shadow hover:bg-indigo-600 transition"
        >
          Go to Homepage now
        </a>
      </div>
      <style>
        {`
          @keyframes fade-in {
            from { opacity: 0; transform: translateY(30px);}
            to { opacity: 1; transform: none;}
          }
          .animate-fade-in { animation: fade-in 0.8s cubic-bezier(.4,0,.2,1); }
        `}
      </style>
    </div>
  );
}
