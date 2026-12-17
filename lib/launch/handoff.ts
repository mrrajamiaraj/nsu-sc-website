/**
 * From the countdown to the live site: the countdown leaves a note in this tab, and the first
 * page of the live site opens out of the same teal (app/layout.tsx, globals.css .launch-in).
 */
export const LAUNCH_IN_KEY = "nsusc-launch-in";
/** When this tab saw the launch (ms): it then watches for a reset for a while (LaunchBits). */
export const LAUNCH_WATCH_KEY = "nsusc-launch-watch";

export const LAUNCH_IN_SCRIPT = `try{if(sessionStorage.getItem("${LAUNCH_IN_KEY}")&&location.pathname!=="/launch"){document.documentElement.dataset.launchIn="";}}catch(e){}`;
