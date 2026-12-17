// The <head> script that picks light or dark before the page paints. Keep it in this plain file, never in
// one marked "use client": <head> would then wait for that file to load, and React sometimes loses its place
// on the page (error #418) and redraws it without the dark theme.
export const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(!t){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}if(t==="dark")document.documentElement.classList.add("dark")}catch(e){}})()`;
