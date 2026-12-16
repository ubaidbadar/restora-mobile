import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import toast from '@/utils/toast';

/** Open user-initiated calls, WhatsApp messages and web links with a visible failure state. */
export default async function openExternal(url: string, inBrowser = false) {
  try {
    if (/^tel:\+?\d+$/.test(url)) {
      await Linking.openURL(url);
      return;
    }
    if (!url.startsWith('https://') && !(__DEV__ && url.startsWith('http://'))) throw new Error();
    if (inBrowser) await WebBrowser.openBrowserAsync(url);
    else await Linking.openURL(url);
  } catch {
    toast.error(url.startsWith('tel:') ? 'Could not open the phone app. Check the number.' : 'Could not open the link. Check your browser and try again.');
  }
}
