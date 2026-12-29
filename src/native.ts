/** The Android app is this same web app inside the APK. VITE_API holds the live site's address and is set only for that build. */
export const SERVER: string = import.meta.env.VITE_API ?? '', isApp = !!SERVER;
const KEY = 'moctest-token';
export const appHeaders = (): Record<string, string> => { const t = isApp && localStorage.getItem(KEY); return t ? { authorization: 'Bearer ' + t } : {}; };
export const keepToken = (t: string | null) => { if (isApp) { if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY); } };
/** The back button goes back a page, and closes the app on the first one. */
export async function startApp() { const { App } = await import('@capacitor/app'); await App.addListener('backButton', ({ canGoBack }) => { if (canGoBack) history.back(); else void App.exitApp(); }); }
/** A web page downloads the file. Android has no downloads inside an app, so it offers to save or share it. */
export async function saveFile(name: string, data: Blob) {
  if (!isApp) { const u = URL.createObjectURL(data), l = document.createElement('a'); l.href = u; l.download = name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); return; }
  const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
  const { uri } = await Filesystem.writeFile({ path: name, data: await data.text(), directory: Directory.Cache, encoding: Encoding.UTF8 });
  await Share.share({ title: name, files: [uri] }).catch(() => {});
}
