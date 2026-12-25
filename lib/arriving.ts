// A page opened on a #section jumps there instead of scrolling smoothly (html[data-arriving] in
// app/globals.css). While the page is still loading, Safari's engine now and then dropped the
// smooth scroll and left the reader partway down. Smooth scrolling is back once it has loaded.
export const ARRIVING_SCRIPT = `try{if(location.hash.length>1){var r=document.documentElement;r.dataset.arriving="";addEventListener("load",function(){setTimeout(function(){delete r.dataset.arriving},400)})}}catch(e){}`;
