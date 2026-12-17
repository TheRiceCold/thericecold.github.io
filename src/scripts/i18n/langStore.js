const translations = {}

const FALLBACK_LANG = 'en'
const REBIND_DELAY = 10
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const LEGACY_INDEX = /^(.+)-(\d+)$/

const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k)
const isObject = v => typeof v === 'object' && v !== null
const isPlainObject = v => isObject(v) && !Array.isArray(v)
const asText = v => (typeof v === 'string' || typeof v === 'number' ? String(v) : '')

const resolve = (obj, path) => {
  if (!path || !isObject(obj)) return undefined
  let val = obj
  for (const seg of path.split('.')) {
    if (!isObject(val)) return undefined
    if (hasOwn(val, seg)) {
      val = val[seg]
      continue
    }
    const m = LEGACY_INDEX.exec(seg)
    if (m && hasOwn(val, m[1]) && Array.isArray(val[m[1]])) {
      val = val[m[1]][Number(m[2])]
      continue
    }
    return undefined
  }
  return val
}

// Deep merge so two pages can register different parts of the same language.
// Arrays and primitives are replaced, not merged.
const mergeDeep = (target, source) => {
  for (const key of Object.keys(source)) {
    if (UNSAFE_KEYS.has(key)) continue
    const val = source[key]
    if (isPlainObject(val)) {
      if (!hasOwn(target, key) || !isPlainObject(target[key]))
	target[key] = {}
      mergeDeep(target[key], val)
    } else target[key] = val
  }
}

const langStore = (() => {
  const rebinders = new Set()
  const generated = new WeakMap() // list <template> -> nodes rendered from it
  const warned = new Set()
  let debounceTimer = null
  let debug = false

  const warn = (...args) => { if (debug) console.warn('[i18n]', ...args) }

  // ---- language selection -------------------------------------------------

  const readStoredLang = () => {
    try { return localStorage.getItem('lang') } catch { return null }
  }
  const storeLang = lang => {
    try { localStorage.setItem('lang', lang) }
    catch { /* private mode / sandboxed iframe */ }
  }

  let chosen = readStoredLang() // explicit choice: stored, or set via setLanguage
  let resolved = null // cache; reset whenever translations or the choice change

  // "zh-TW" -> exact "zh-TW" if registered, else "zh"; case-insensitive.
  const matchLang = tag => {
    if (typeof tag !== 'string' || !tag) return null
    const lower = tag.toLowerCase().replace('_', '-')
    const keys = Object.keys(translations)
    return (
      keys.find(k => k.toLowerCase() === lower) ??
      keys.find(k => k.toLowerCase() === lower.split('-')[0]) ??
      null
    )
  }

  const pickLang = () => {
    const browser = navigator.languages?.length ? navigator.languages : [navigator.language]
    for (const tag of [chosen, ...browser]) {
      const match = matchLang(tag)
      if (match) return match
    }
    return hasOwn(translations, FALLBACK_LANG)
      ? FALLBACK_LANG
      : Object.keys(translations)[0] ?? FALLBACK_LANG
  }

  const lang = () => (resolved ??= pickLang())

  // ---- lookup -------------------------------------------------------------

  const lookup = (code, key) => resolve(translations[code], key)

  const t = (key, vars) => {
    const code = lang()
    let value

    if (key === 'themeVal' && window.themeStore) {
      const theme = window.themeStore.current
      return lookup(code, theme) ?? lookup(FALLBACK_LANG, theme) ?? theme
    }

    value = lookup(code, key)
    if (value === undefined && code !== FALLBACK_LANG)
      value = lookup(FALLBACK_LANG, key)
    if (value === undefined) {
      if (!warned.has(key)) {
        warned.add(key)
        warn(`missing key "${key}" (lang: ${code})`)
      }
      return key
    }

    if (typeof value === 'string' && vars)
      value = value.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m)
    return value
  }

  const registerTranslations = (pageTranslations = {}) => {
    for (const [code, dict] of Object.entries(pageTranslations)) {
      if (UNSAFE_KEYS.has(code) || !isPlainObject(dict))
	continue
      if (!hasOwn(translations, code))
	translations[code] = {}
      mergeDeep(translations[code], dict)
    }
    resolved = null
  }

  // ---- DOM: static elements ----------------------------------------------

  const setAttr = (el, attr, value) => {
    if (!attr || /^on/i.test(attr))
      return // never let a dictionary create event handlers
    el.setAttribute(attr, value)
  }

  const joinKeys = (keys, sep) =>
    keys.split(',').map(k => asText(t(k.trim()))).join(sep)

  const applyStatic = root => {
    for (const el of root.querySelectorAll('[data-i18n]'))
      el.textContent = joinKeys(el.dataset.i18n, el.dataset.i18nSep ?? ' ')

    // :not([data-i18n-item]) because list items use data-i18n-html as a flag
    for (const el of root.querySelectorAll('[data-i18n-html]:not([data-i18n-item])'))
      el.innerHTML = joinKeys(el.dataset.i18nHtml, el.dataset.i18nSep ?? ' ')

    for (const el of root.querySelectorAll('[data-i18n-attr]')) {
      for (const entry of el.dataset.i18nAttr.split(',')) {
        const i = entry.indexOf(':')
        if (i < 1) continue
        setAttr(el, entry.slice(0, i).trim(), asText(t(entry.slice(i + 1).trim())))
      }
    }
  }

  // ---- DOM: lists ---------------------------------------------------------

  // Strings are used as-is; objects are read through `key`.
  const itemValue = (item, key) =>
    asText(isObject(item) ? (key ? resolve(item, key) : undefined) : item)

  const applyItem = (el, item, enItem) => {
    const key = el.dataset.i18nItem

    if ('i18nItem' in el.dataset) {
      const value = itemValue(item, key)
      if ('i18nHtml' in el.dataset)
	el.innerHTML = value
      else el.textContent = value
    }

    const spec = el.dataset.i18nItemAttr
    if (!spec) return
    const i = spec.indexOf(':')
    const attr = (i < 0 ? spec : spec.slice(0, i)).trim()
    const expr = i < 0 ? '' : spec.slice(i + 1).trim()

    let value
    if (expr.includes('{en}')) {
      // Same index in the English list; fall back to the item itself if there is none.
      const en = itemValue(enItem, key) || itemValue(item, key)
      value = expr.replaceAll('{en}', () => en).toLowerCase()
    } else value = itemValue(item, expr || key)
    setAttr(el, attr, value)
  }

  // Returns a fragment with one clone of `template` per item. Recurses into sublists.
  const renderList = (template, list, enList) => {
    const frag = document.createDocumentFragment()

    list.forEach((item, i) => {
      const enItem = Array.isArray(enList) ? enList[i] : undefined
      const clone = template.content.cloneNode(true)

      for (const el of clone.querySelectorAll('[data-i18n-item], [data-i18n-item-attr]'))
        applyItem(el, item, enItem)

      for (const sub of clone.querySelectorAll('template[data-i18n-sublist]')) {
        const subKey = sub.dataset.i18nSublist
        const subList = resolve(item, subKey)
        if (Array.isArray(subList))
          sub.after(renderList(sub, subList, resolve(enItem, subKey)))
      }

      frag.append(clone)
    })

    return frag
  }

  const renderLists = () => {
    for (const template of document.querySelectorAll('template[data-i18n-list]')) {
      // Remove only what this template produced, never its siblings.
      for (const node of generated.get(template) ?? []) node.remove()
      generated.delete(template)

      const key = template.dataset.i18nList
      const list = t(key)
      if (!Array.isArray(list)) continue

      const frag = renderList(template, list, lookup(FALLBACK_LANG, key))
      generated.set(template, [...frag.childNodes])
      template.after(frag)
    }
  }

  // ---- public -------------------------------------------------------------

  const updateI18nElements = () => {
    const code = lang()
    document.documentElement.lang = code

    renderLists() // first, so static keys inside list items get translated too
    applyStatic(document)

    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      for (const fn of rebinders) {
        try { fn() } catch (err) { console.error('[i18n] rebinder failed', err) }
      }
    }, REBIND_DELAY)
  }

  // Safe to call at any time and more than once.
  const init = () => updateI18nElements()

  const setLanguage = code => {
    const match = matchLang(code)
    if (!match) {
      warn(`unknown language "${code}"`)
      return false
    }
    chosen = match
    resolved = null
    storeLang(match)
    updateI18nElements()
    document.dispatchEvent(new CustomEvent('i18n:change', {
      detail: { lang: match }
    }))
    return true
  }

  const nextLanguage = () => {
    const langs = Object.keys(translations)
    if (langs.length < 2) return false
    return setLanguage(langs[(langs.indexOf(lang()) + 1) % langs.length])
  }

  // Returns an unsubscribe function.
  const onRebind = fn => {
    rebinders.add(fn)
    return () => rebinders.delete(fn)
  }

  return {
    registerTranslations,
    updateI18nElements,
    setLanguage,
    next: nextLanguage,
    init,
    t,
    onRebind,
    setDebug: on => { debug = !!on },
    getLanguages: () => Object.keys(translations),
    get current() { return lang() },
  }
})()
