import { DEFAULT_THEME, THEME_STORAGE_KEY, type ThemeName } from "@/types/theme";

interface ThemeScriptProps {
  defaultTheme?: ThemeName;
}

/**
 * Synchronous pre-hydration script that applies the stored theme (or SSR default)
 * to <html data-theme="..."> before the browser paints, preventing FOUC.
 */
export function ThemeScript({ defaultTheme = DEFAULT_THEME }: ThemeScriptProps) {
  const script = `(function(){try{var k=${JSON.stringify(
    THEME_STORAGE_KEY
  )};var v=window.localStorage.getItem(k);var t=(v==="black"||v==="white"||v==="signature"||v==="green")?v:${JSON.stringify(
    defaultTheme
  )};document.documentElement.setAttribute("data-theme",t);}catch(e){document.documentElement.setAttribute("data-theme",${JSON.stringify(
    defaultTheme
  )});}})();`;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
