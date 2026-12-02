import { check, type ExerciseTest, type Screen } from '@/docs/exercise/exerciseTest'

// The tests of the exercise. They run in the page, on the code written in the editor.

function readTime(screen: Screen): number {
  const display = screen.queryByRole('timer')
  check(display, 'Non trovo il tempo: deve stare nel <p role="timer"> del codice di partenza.')
  const text = display.textContent ?? ''
  const match = /^(\d{2}):(\d{2})\.(\d)$/.exec(text.trim())
  check(match, `Il tempo deve essere nel formato 00:00.0, invece è "${text}". Usa formatTime.`)
  return Number(match[1]) * 60_000 + Number(match[2]) * 1000 + Number(match[3]) * 100
}

function getButton(screen: Screen, name: string): HTMLButtonElement {
  const button = screen.queryByRole('button', { name })
  check(button instanceof HTMLButtonElement, `Non trovo il pulsante "${name}".`)
  return button
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`

export const cronometroTests: ExerciseTest[] = [
  {
    name: 'All’inizio mostra 00:00.0, il pulsante Avvia e Azzera disabilitato',
    async run(t) {
      const screen = t.render()
      check(readTime(screen) === 0, 'All’inizio il tempo deve essere 00:00.0.')
      getButton(screen, 'Avvia')
      check(getButton(screen, 'Azzera').disabled, 'Con il tempo a zero, Azzera deve essere disabilitato.')
    },
  },
  {
    name: 'Avvia fa scorrere il tempo e diventa Pausa',
    async run(t) {
      const screen = t.render()
      await t.user.click(getButton(screen, 'Avvia'))
      await t.waitUntil(() => readTime(screen) > 0, 'Un secondo dopo Avvia il tempo è ancora 00:00.0: non scorre.')
      getButton(screen, 'Pausa')
    },
  },
  {
    name: 'Pausa ferma il tempo',
    async run(t) {
      const screen = t.render()
      await t.user.click(getButton(screen, 'Avvia'))
      await t.wait(400)
      await t.user.click(getButton(screen, 'Pausa'))
      const paused = readTime(screen)
      await t.wait(500)
      check(readTime(screen) === paused, `In pausa il tempo deve restare fermo: era ${seconds(paused)}, ora è ${seconds(readTime(screen))}.`)
    },
  },
  {
    name: 'Riprendi continua da dove eri rimasto, senza contare la pausa',
    async run(t) {
      const screen = t.render()
      await t.user.click(getButton(screen, 'Avvia'))
      await t.wait(400)
      await t.user.click(getButton(screen, 'Pausa'))
      const paused = readTime(screen)
      await t.wait(800) // the pause: this time must NOT be counted
      await t.user.click(getButton(screen, 'Riprendi'))
      await t.wait(300)
      const now = readTime(screen)
      check(now > paused, `Dopo Riprendi il tempo deve ripartire da ${seconds(paused)} e crescere, invece è ${seconds(now)}.`)
      check(
        now - paused < 650,
        `Il tempo è saltato da ${seconds(paused)} a ${seconds(now)}: stai contando anche la pausa? Il tempo delle corse precedenti va messo da parte.`,
      )
    },
  },
  {
    name: 'Azzera riporta a 00:00.0 e ferma, anche mentre il tempo scorre',
    async run(t) {
      const screen = t.render()
      await t.user.click(getButton(screen, 'Avvia'))
      await t.wait(300)
      await t.user.click(getButton(screen, 'Azzera'))
      check(readTime(screen) === 0, `Dopo Azzera il tempo deve essere 00:00.0, invece è ${seconds(readTime(screen))}.`)
      await t.wait(400)
      check(readTime(screen) === 0, 'Dopo Azzera il tempo è ripartito: Azzera deve anche fermarlo.')
      getButton(screen, 'Avvia')
    },
  },
  {
    name: 'Il tempo si misura con Date.now(): non resta indietro se la pagina si blocca',
    async run(t) {
      const screen = t.render()
      await t.user.click(getButton(screen, 'Avvia'))
      await t.wait(200)
      t.blockPage(800) // nothing runs for 0.8 s: the interval skips its ticks
      await t.wait(300)
      const now = readTime(screen)
      check(
        now >= 1100,
        `Sono passati circa 1.3 s ma il cronometro segna ${seconds(now)}: stai contando i tick dell’intervallo? Calcola adesso − partenza.`,
      )
    },
  },
  {
    name: 'Un solo intervallo mentre il tempo scorre, nessuno in pausa (cleanup)',
    async run(t) {
      const screen = t.render()
      check(t.activeIntervals() === 0, `Da fermo non deve esserci nessun intervallo, invece ce ne sono ${t.activeIntervals()}.`)
      await t.user.click(getButton(screen, 'Avvia'))
      await t.wait(100)
      check(t.activeIntervals() === 1, `Mentre il tempo scorre deve esserci un intervallo, invece ce ne sono ${t.activeIntervals()}.`)
      await t.user.click(getButton(screen, 'Pausa'))
      check(t.activeIntervals() === 0, 'In pausa l’intervallo deve essere fermato: manca il clearInterval nel cleanup?')
      await t.user.click(getButton(screen, 'Riprendi'))
      await t.wait(100)
      check(t.activeIntervals() === 1, `Dopo Riprendi deve esserci un intervallo, invece ce ne sono ${t.activeIntervals()}.`)
    },
  },
  {
    name: 'Quando il componente sparisce, l’intervallo si ferma',
    async run(t) {
      const screen = t.render()
      await t.user.click(getButton(screen, 'Avvia'))
      await t.wait(100)
      t.unmount()
      check(t.activeIntervals() === 0, 'Il componente non c’è più ma l’intervallo gira ancora: manca il cleanup dell’effetto.')
    },
  },
]
