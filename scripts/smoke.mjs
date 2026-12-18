import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

const port = 4300 + Math.floor(Math.random() * 300)
const url = `http://127.0.0.1:${port}/`
const out = process.env.SHOTS_DIR ?? 'shots'
mkdirSync(out, { recursive: true })
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' })
let browser
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
try {
  for (let i = 0; i < 60; i++) { try { if ((await fetch(url)).ok) break } catch {} await wait(100) }
  browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--disable-gpu'] })
  const context = await browser.newContext({ viewport: { width: 360, height: 760 }, locale: 'pt-PT' })
  const page = await context.newPage()
  const errors = []
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('pageerror', error => errors.push(String(error)))
  await page.goto(url)
  await page.screenshot({ path: `${out}/01-menu.png`, fullPage: true })
  if (!(await page.locator('.home').count())) throw new Error('menu não carregou')
  await page.locator('#language-select').selectOption('en')
  if (!(await page.getByText('Hello, Kenny!').count())) throw new Error('idioma inglês não foi aplicado')
  await page.locator('#language-select').selectOption('pt')
  await page.locator('#difficulty-select').selectOption('challenge')
  if (await page.locator('[data-action^="start-"]').count() !== 5) throw new Error('as quatro actividades não estão desbloqueadas')
  await page.getByRole('button', { name: /definições/i }).click()
  if (!(await page.getByRole('heading', { name: 'Definições rápidas' }).count())) throw new Error('definições não abriram')
  await page.screenshot({ path: `${out}/02-definicoes.png`, fullPage: true })
  await page.getByRole('button', { name: 'Fechar' }).click()
  await page.locator('[data-action="start-abc"]').first().click()
  await page.waitForURL(/#jogo/)
  if (!(await page.locator('.game-view').count())) throw new Error('jogo não abriu por #jogo')
  await page.screenshot({ path: `${out}/03-jogo.png`, fullPage: true })
  const buttons = page.locator('[data-answer]')
  const answer = await buttons.evaluateAll(items => items.find(item => item.getAttribute('data-answer') !== 'N')?.getAttribute('data-answer'))
  await page.locator(`[data-answer="${answer}"]`).click()
  if (!(await page.locator('.feedback.bad').count())) throw new Error('feedback de erro não apareceu')
  await page.screenshot({ path: `${out}/04-erro.png`, fullPage: true })
  await wait(600)
  await page.locator('[data-answer="N"]').click()
  if (!(await page.locator('.feedback.good').count())) throw new Error('feedback de acerto não apareceu')
  await page.screenshot({ path: `${out}/05-acerto.png`, fullPage: true })
  if (errors.length) throw new Error(`erros no browser: ${errors.join('; ')}`)
  console.log('smoke: OK — menu, definições, #jogo, erro, acerto e screenshots a 360px')
} catch (error) {
  console.error(`smoke: FAIL — ${error.message}`)
  process.exitCode = 1
} finally {
  await browser?.close()
  server.kill('SIGTERM')
}
