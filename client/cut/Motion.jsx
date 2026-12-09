import {useEffect} from 'react';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
export default function Motion(){useEffect(()=>{const pause=()=>window.dispatchEvent(new CustomEvent('cut:play',{detail:'__route_change__'}));const restore=()=>ScrollTrigger.refresh();window.addEventListener('pageswap',pause);window.addEventListener('pagehide',pause);window.addEventListener('pageshow',restore);return()=>{window.removeEventListener('pageswap',pause);window.removeEventListener('pagehide',pause);window.removeEventListener('pageshow',restore)}},[]);return null}
