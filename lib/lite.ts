// The "lite" flag: Data Saver on, or 2 GB of memory or less. Set on <html data-lite="1"> by
// this inline script in <head>, before anything paints; read by lib/motion.ts and globals.css.
export const LITE_SCRIPT = `try{var c=navigator.connection,m=navigator.deviceMemory;if((c&&c.saveData)||(m&&m<=2))document.documentElement.dataset.lite="1"}catch(e){}`;
