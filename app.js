// Catálogo de 17/12/2026. Os preços e contatos fazem parte da arte.
const defaults = {
  traditional: [
    'Milho Verde (SEM LEITE)', 'Maracujá (SEM LEITE)', 'Morango (SEM LEITE)',
    'Manga (SEM LEITE)', 'Coco (SEM LEITE)', 'Uva (SEM LEITE)', 'Limonada Suíça',
    'Leite em Pó', 'Milho Verde', 'Chocolate', 'Maracujá', 'Chiclete', 'Morango',
    'Abacate', 'Paçoca', 'Açaí', 'Coco'
  ],
  special: [
    'Romeu e Julieta (queijo com goiabada)', 'Cocada branca com geleia de abóbora',
    'Leite ninho com geleia de morango', 'Mousse de limão com doce de leite',
    'Mousse de Leite Ninho com Nutela', 'Mousse de maracujá com nutela',
    'Mousse de morango com nutela', 'Chocolate branco trufado', 'Prestígio', 'Pudim', 'Oreo'
  ]
}
const groups = { traditional: 'Tradicionais', special: 'Especiais' }
const $ = selector => document.querySelector(selector)
const paths = {
  list: 'M5 4h14v16H5z M9 9h6 M9 13h6 M9 17h3',
  ice: 'M5 16V9a7 7 0 0 1 14 0v7z M10 16v4a2 2 0 0 0 4 0v-4 M10 7v5 M14 7v5',
  clock: 'M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5 M12 7v5l3 2',
  star: 'M12 2l3 6.5 7 1-5 5 1 7-6-3.4-6 3.4 1-7-5-5 7-1z',
  expand: 'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',
  check: 'M4 12l5 5L20 6',
  plus: 'M5 12h14 M12 5v14',
  remove: 'M5 5l14 14 M5 19L19 5',
  save: 'M6 3h12v18l-6-4-6 4z',
  share: 'M9 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M21 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M21 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M9 11l6-4 M9 13l6 4',
  download: 'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5'
}
function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
document.querySelectorAll('i').forEach(i => i.innerHTML = icon(i.dataset.icon))

let timer
function notify(text) {
  clearTimeout(timer)
  $('#notice').textContent = text
  $('#notice').hidden = false
  timer = setTimeout(() => $('#notice').hidden = true, 3500)
}

// Atualiza apenas catálogos originais, preservando edições e histórico.
const previousDefaults = {
  traditional: [
    'Chiclete (Tutti Frutti)', 'Leite em pó (ninho)', 'Morango (SEM LEITE)',
    'Manga (SEM LEITE)', 'Coco (SEM LEITE)', 'Uva (SEM LEITE)', 'Limonada Suíça',
    'Chocolate', 'Maracujá', 'Morango', 'Paçoca', 'Açaí', 'Coco'
  ],
  special: [
    'Cocada branca com geleia de abóbora', 'Romeu e Julieta (queijo com goiabada)',
    'Leite ninho com geleia de morango', 'Mousse de limão com doce de leite',
    'Mousse de maracujá com nutela', 'Mousse de morango com nutela',
    'Chocolate branco trufado', 'Leite ninho com nutela', 'Pudim'
  ]
}

const key = 'gelicia-v1'
let state = { catalog: structuredClone(defaults), selected: structuredClone(defaults), menus: [] }
try {
  state = JSON.parse(localStorage.getItem(key)) || state
  if (JSON.stringify(state.catalog) === JSON.stringify(previousDefaults)) {
    state.catalog = structuredClone(defaults)
    state.selected = structuredClone(defaults)
    persist()
  }
} catch {
  notify('Não foi possível ler os dados deste navegador.')
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
    return true
  } catch {
    notify('Dados disponíveis apenas nesta sessão. Armazenamento indisponível.')
    return false
  }
}

const canvas = document.createElement('canvas')
canvas.width = 1080
canvas.height = 1920
const ctx = canvas.getContext('2d')
const poster = new Image()
function updateGenerate() {
  const { traditional, special } = state.selected
  $('#generate').disabled = !poster.naturalWidth || !(traditional.length || special.length)
}
poster.onload = updateGenerate
poster.onerror = () => notify('Não foi possível abrir o cartaz.')
poster.src = 'cartaz.png'

// Coordenadas na arte original de 1080 × 1920. A segunda coluna fica livre para o Pix.
function drawList(names, top, height, width) {
  if (!names.length) return
  const lines = names.map(name => '• ' + name)
  const step = Math.min(66, height / names.length)
  ctx.font = 'bold ' + Math.max(1, Math.floor(step / 1.32)) + 'px Arial, sans-serif'
  ctx.fillStyle = '#de4262'
  lines.forEach((line, index) => ctx.fillText(line, 108, top + step * (index + .79), width))
}
function draw() {
  const { traditional, special } = state.selected
  ctx.drawImage(poster, 0, 0, canvas.width, canvas.height)
  drawList(special, 365, 545, 870)
  drawList(traditional, 1080, 555, 495)
}

function choices() {
  $('#choices').replaceChildren()
  for (const [group,title] of Object.entries(groups)) {
    const selected = state.selected[group]
    // Um sabor removido do cadastro ainda pode ser recuperado pelo histórico.
    const names = [...new Set([...state.catalog[group], ...selected])]
    const card = document.createElement('article')
    card.className = group
    card.innerHTML = `<div class="row">
      <h2><i>${icon(group === 'special' ? 'star' : 'ice')}</i>${title} <small></small></h2>
      <button></button></div><div class="chips"></div>`
    const toggle = card.querySelector('button')
    const all = selected.length === names.length
    card.querySelector('small').textContent = selected.length + '/' + names.length
    toggle.textContent = all ? 'Limpar' : 'Marcar todos'
    toggle.disabled = !names.length
    toggle.onclick = () => {
      state.selected[group] = all ? [] : names
      update()
    }
    for (const name of names) {
      const chip = document.createElement('button')
      const active = selected.includes(name)
      chip.setAttribute('aria-pressed', active)
      chip.innerHTML = icon(active ? 'check' : 'plus')
      chip.append(name)
      chip.onclick = () => {
        const index = names.indexOf(name)
        state.selected[group] = names.filter(item => item === name ? !active : selected.includes(item))
        update()
        const next = document.querySelectorAll('.'+group+' .chips button')[index]
        next?.focus({preventScroll:true})
      }
      card.querySelector('.chips').append(chip)
    }
    if (!names.length) card.querySelector('.chips').textContent = 'Adicione sabores na aba Sabores.'
    $('#choices').append(card)
  }
  $('#reuse').hidden = !state.menus.length
  updateGenerate()
}
function update() {
  persist()
  choices()
}

function showPage(page) {
  document.querySelectorAll('main section').forEach(section => section.hidden = section.id !== page)
  document.querySelectorAll('nav button').forEach(button => {
    if (button.dataset.page === (page === 'preview' ? 'menu' : page)) button.setAttribute('aria-current','page')
    else button.removeAttribute('aria-current')
  })
  if (page === 'catalog') editors()
  if (page === 'history') historyList()
  window.scrollTo(0,0)
}
document.querySelectorAll('nav button').forEach(button => button.onclick = () => showPage(button.dataset.page))
$('#generate').onclick = () => {
  draw()
  prepareExport()
  showPage('preview')
  $('#back').focus({preventScroll:true})
}
$('#back').onclick = () => showPage('menu')

function normalize(text) {
  return text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
}
function editors() {
  $('#editors').replaceChildren()
  for (const [group,title] of Object.entries(groups)) {
    const panel = document.createElement('article')
    panel.innerHTML = `<h2>${title}</h2><form>
      <input required maxlength="48" aria-label="Novo sabor em ${title}" placeholder="Novo sabor">
      <button class="primary">Adicionar</button></form>`
    const input = panel.querySelector('input')
    const names = state.catalog[group]
    panel.querySelector('form').onsubmit = event => {
      event.preventDefault()
      const name = input.value.trim().replace(/\s+/g,' ')
      if (!name) return notify('Digite um sabor.')
      if (names.some(item => normalize(item) === normalize(name))) return notify('Esse sabor já existe.')
      state.catalog[group] = [...names,name]
      state.selected[group] = [...new Set([...state.selected[group],name])]
      update()
      editors()
      $('#editors .'+group+' input').focus()
    }
    panel.className = group
    for (const name of names) {
      const row = document.createElement('div')
      row.className = 'row item'
      const remove = document.createElement('button')
      remove.innerHTML = icon('remove')
      remove.setAttribute('aria-label','Remover '+name)
      remove.onclick = () => {
        if (!confirm('Remover “'+name+'” do catálogo?')) return
        state.catalog[group] = names.filter(item => item !== name)
        state.selected[group] = state.selected[group].filter(item => item !== name)
        update()
        editors()
      }
      row.append(name,remove)
      panel.append(row)
    }
    $('#editors').append(panel)
  }
}
$('#restore').onclick = () => {
  if (!confirm('Substituir o catálogo e a seleção pelos sabores originais?')) return
  state.catalog = structuredClone(defaults)
  state.selected = structuredClone(defaults)
  update()
  editors()
}

function saveMenu(announce = true) {
  const last = state.menus[0]
  const now = new Date()
  const duplicate = last && new Date(last.time).toDateString() === now.toDateString()
    && JSON.stringify(last.flavors) === JSON.stringify(state.selected)
  if (!duplicate) {
    state.menus.unshift({time:now.getTime(),flavors:structuredClone(state.selected)})
    state.menus.length = Math.min(10,state.menus.length)
  }
  $('#reuse').hidden = false
  if (persist() && announce) notify('Cardápio salvo no histórico.')
}
function reuse(menu) {
  state.selected = structuredClone(menu.flavors)
  update()
  showPage('menu')
}
$('#reuse').onclick = () => reuse(state.menus[0])
$('#save').onclick = () => saveMenu()
const search = $('input[type=search]')
search.oninput = historyList
function historyList() {
  const list = $('#entries')
  list.replaceChildren()
  for (const menu of state.menus) {
    const date = new Date(menu.time).toLocaleString('pt-BR',{weekday:'long',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
    const names = [...menu.flavors.traditional,...menu.flavors.special].join(', ')
    if (!normalize(date+' '+names).includes(normalize(search.value.trim()))) continue
    const entry = document.createElement('article')
    entry.innerHTML = '<h2></h2><p></p><button>Usar cardápio</button>'
    entry.querySelector('h2').textContent = date
    entry.querySelector('p').textContent = names
    entry.querySelector('button').onclick = () => reuse(menu)
    list.append(entry)
  }
  if (!list.childElementCount) list.textContent = state.menus.length ? 'Nenhum resultado.' : 'Você ainda não salvou um cardápio.'
}

const dialog = $('dialog')
const jpeg = $('#jpeg')
const download = $('#download')
const help = $('#help')
const manualSave = 'Pressione e segure o cartaz para ver as opções de salvar ou compartilhar. Se o menu não aparecer, abra Gelicia.html pelo app Arquivos em um navegador.'
let shareFile

jpeg.onclick = $('#zoom').onclick = () => {
  dialog.querySelector('img').src = jpeg.src
  dialog.showModal()
}
dialog.onclick = () => dialog.close()

function showHelp(message) {
  help.textContent = message + ' ' + manualSave
  help.hidden = false
}

function prepareExport() {
  const url = canvas.toDataURL('image/jpeg', .95)
  jpeg.src = url
  download.href = url
  const date = new Date().toLocaleDateString('pt-BR').replaceAll('/','-')
  download.download = 'gelicia-' + date + '.jpg'
  help.hidden = true
  shareFile = null
  if (navigator.share && window.File) {
    const bytes = Uint8Array.from(atob(url.split(',')[1]), char => char.charCodeAt(0))
    const file = new File([bytes], download.download, {type:'image/jpeg'})
    if (!navigator.canShare || navigator.canShare({files:[file]})) shareFile = file
  }
  if (!shareFile) showHelp('Este visualizador não oferece compartilhamento direto de arquivos.')
}

download.onclick = () => {
  // O navegador não informa se aceitou ou concluiu o download.
  saveMenu(false)
  showHelp('Confira a pasta Downloads. A imagem não apareceu?')
}

$('#share').onclick = async () => {
  if (!shareFile) {
    showHelp('Compartilhamento direto indisponível aqui.')
    help.scrollIntoView({block:'nearest'})
    return
  }
  try {
    await navigator.share({files:[shareFile]})
    saveMenu(false)
  } catch (error) {
    if (error.name !== 'AbortError') showHelp('O visualizador não conseguiu compartilhar a imagem.')
  }
}

choices()
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => notify('Modo offline indisponível.'))
}
