import {minify} from "terser"
import {loadYaml} from "./loadYaml"

import outlineScript from "./outline.js?raw"
import langStoreScript from "./langStore.js?raw"
import memoryReportScript from "./memoryReport.js?raw"

export const registerTranslations = page => `langStore.registerTranslations(${loadYaml(`./src/i18n/translations/${page}.yml`)})`

const themeStore = isBlog => `
const themeStore = (() => {
  const THEMES = ['system', 'light', 'dark']
  let current = localStorage.getItem('theme') ||
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

  const set = theme => {
    if (!THEMES.includes(theme)) return
    current = theme
    localStorage.setItem('theme', theme)
    apply()
  }

  const apply = () => {
    document.documentElement.dataset.theme = current
    ${!isBlog ? 'langStore.updateI18nElements()' :
      `const curTranslations = translations[localStorage.getItem("lang")];
      for (const b of themeBtns)
        b.textContent = curTranslations.theme+": "+curTranslations[current]`}
  }

  const next = () => {
    set(THEMES[(THEMES.indexOf(current) + 1) % THEMES.length])
  }

  const store = { apply, next, get current() { return current } };
  window.themeStore = store
  return store
})()`

// INFO: Why? To inline every script in one page/html.
export const registerScript = async({
  page = '',
  extraScripts = [],
  noSidebar = false,
} = {}) => {
  const isBlog = page === '' || page === undefined
  return await minify(`
const TAU = Math.PI * 2;
const $ = selector => document.querySelector(selector);

(()=>{
  ${outlineScript}

  // Setup i18n
  const languages = ${loadYaml('./src/i18n/languages.yml')}
  ${isBlog ?
    `const translations = ${loadYaml("./src/i18n/translations/global.yml")}`
    : `${langStoreScript}
       ${registerTranslations('sidebar-blog')}
       ${registerTranslations('global')}
       ${registerTranslations(page)}

       $('#langBtn').onclick = () => {
	 langStore.next()
	 drawPageOutline()
       }

      langStore.init()`}

  // Theme Button
  ${themeStore(isBlog)}
  $('#themeBtn').onclick = () => {
    themeStore.next()
    drawPageOutline()
  }
  themeStore.apply()

  // i18n Rebind Elements
  ${!isBlog ?
    `langStore.onRebind(() => {
      // Sidebar dropdown
      for (const b of document.querySelectorAll('#dropdownBtn'))
        b.onclick = () => b.nextElementSibling.classList.toggle('show')
    })` : ''}
    })();

${memoryReportScript}
${extraScripts.join('')}`,{toplevel:true,compress:true,mangle:true})
}
