import React from 'react';
import {renderToString} from 'react-dom/server.edge';
import App from './App';
import {Footer} from './editorial/Editorial';
export function renderPage(pathname,initialPieces){return renderToString(<App pathname={pathname} initialPieces={initialPieces}/>);}


export function renderFooter(){return renderToString(<Footer/>);}
