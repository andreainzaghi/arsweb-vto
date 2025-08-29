import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from "react-redux";
import { BrowserRouter, Redirect, Route, Routes } from "react-router-dom";
import { ACCESS_DENIED, whitelist } from './Utils/constant';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { isMobile } from "react-device-detect";
import RouterQuery from './route/RouterQuery'
import AccessDenied from './pages/AccessDenied';
import { activeBrand } from './Utils/constant';

const Root = (props) => {

  const [oS, setOs] = useState("");
  const [bro, setBro] = useState("");

    // // Controllo se la pagina è caricata in un iframe
    useEffect(() => {
     
      if (ACCESS_DENIED && window.self === window.top && window.location.pathname !== '/accessDenied') {
        window.location.href = '/accessDenied';
      }
    }, []);

  useEffect(() => {
    const isIOS = /iPad|iPhone|iPod|Macintosh.+notch/.test(navigator.userAgent) && !window.MSStream;
    setOs(isIOS)
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent) && navigator.vendor.indexOf("Apple") > -1;
    setBro(isSafari)
    const currentUrl = window.location.href;
    const withWWW = /^https?:\/\/www\./i;
    const withoutWWW = /^https?:\/\/(?:www\.)?/i;
    if ((isIOS || isMobile) && isSafari && withWWW.test(currentUrl)) {
      const newUrl = currentUrl.replace(withWWW, 'https://');
      window.location.replace(newUrl);
    }
  }, []);

  return (
    <div>
      <BrowserRouter basename={`/`}>
        <Routes>
          <Route path="/accessDenied" element={<AccessDenied />} />
          <Route path="/" element={<RouterQuery></RouterQuery>} />
        </Routes>


      </BrowserRouter>
    </div>
  )
};

createRoot(document.getElementById("root")).render(<Root />);
// console.log(`Root component rendered successfully!`);
// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();