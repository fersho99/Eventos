/**
 * Script inline anti-FOUC que se inyecta en el <head>. Debe ejecutarse antes
 * de la hidratación para aplicar el tema guardado sin parpadeo. Es una función
 * pura que se serializa como string: se usa desde Server Components.
 */
export function themeInitScript(): string {
  return `(function(){try{var t=localStorage.getItem('fiestakexpert.theme');if(t==='dark'||t==='light'){document.documentElement.classList.toggle('dark',t==='dark');}else if(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches){document.documentElement.classList.add('dark');}}catch(e){}})();`;
}