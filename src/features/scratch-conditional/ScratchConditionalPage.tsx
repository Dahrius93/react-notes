import { Link } from 'react-router'
import { Callout } from '@/docs/Callout'
import { CodeBlock, CodeCompare } from '@/docs/CodeBlock'
import { Example } from '@/docs/Example'
import { Page } from '@/docs/Page'
import { Prose, Section } from '@/docs/Section'
import { Table } from '@/docs/Table'
import { Accordion } from './examples/Accordion'
import accordionSrc from './examples/Accordion.tsx?raw'
import { ConditionalBasics } from './examples/ConditionalBasics'
import conditionalBasicsSrc from './examples/ConditionalBasics.tsx?raw'
import { ConditionalClasses } from './examples/ConditionalClasses'
import conditionalClassesSrc from './examples/ConditionalClasses.tsx?raw'
import { Modal } from './examples/Modal'
import modalSrc from './examples/Modal.tsx?raw'
import { MultipleStates } from './examples/MultipleStates'
import multipleStatesSrc from './examples/MultipleStates.tsx?raw'
import { ShowHide } from './examples/ShowHide'
import showHideSrc from './examples/ShowHide.tsx?raw'
import { Tabs } from './examples/Tabs'
import tabsSrc from './examples/Tabs.tsx?raw'
import { ZeroPitfall } from './examples/ZeroPitfall'
import zeroPitfallSrc from './examples/ZeroPitfall.tsx?raw'

const DIR = 'src/features/scratch-conditional/examples'

export default function ScratchConditionalPage() {
  return (
    <Page
      title="Mostrare e nascondere"
      lead="Rendering condizionale: &&, ternario, if prima del return, return null. La trappola dello 0, la differenza tra togliere un elemento e nasconderlo, più di due casi. Poi i componenti di tutti i giorni scritti a mano: tab, accordion, modale, classi CSS che dipendono dallo stato."
    >
      {/* ------------------------------------------------------------------ */}
      <Section id="quattro-modi" title="I quattro modi">
        <Prose>
          <p>
            Nel JSX non si può scrivere un <code>if</code>: tra le graffe ci vanno solo <strong>espressioni</strong>{' '}
            (cose che producono un valore). Per questo esistono quattro forme, ognuna adatta a un caso.
          </p>
        </Prose>
        <Table
          head={['Forma', 'Quando', 'Esempio']}
          rows={[
            ['`cond && <X />`', 'Qualcosa oppure niente', '`{error && <p>{error}</p>}`'],
            ['`cond ? <A /> : <B />`', 'Una cosa oppure un’altra', '`{isOpen ? \'Chiudi\' : \'Apri\'}`'],
            ['`if` prima del `return`, in una variabile', 'Logica più lunga, più rami', '`let content; if (...) content = ...`'],
            ['`if (...) return null`', 'Il componente intero non deve apparire', '`if (!user) return null`'],
          ]}
        />
        <Example title="Le quattro forme insieme" code={conditionalBasicsSrc} file={`${DIR}/ConditionalBasics.tsx`} plain>
          <ConditionalBasics />
        </Example>
        <Callout variant="note" title="Cosa React mostra e cosa no">
          <p>
            <code>false</code>, <code>true</code>, <code>null</code> e <code>undefined</code> non producono niente sullo
            schermo. Stringhe e <strong>numeri</strong> sì, compreso lo 0: da qui la trappola della prossima sezione.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="zero" title="Trappola: lo 0 che compare da solo">
        <Prose>
          <p>
            <code>a &amp;&amp; b</code> restituisce <code>a</code> se <code>a</code> è "falso", altrimenti{' '}
            <code>b</code>. Con <code>count = 0</code>, <code>{'count && <p>...</p>'}</code> vale <code>0</code>, e React
            lo mostra. Metti a sinistra un booleano vero: <code>count &gt; 0</code>, <code>items.length &gt; 0</code>,{' '}
            <code>Boolean(x)</code>.
          </p>
        </Prose>
        <Example title="count && ... contro count > 0 && ..." code={zeroPitfallSrc} file={`${DIR}/ZeroPitfall.tsx`} plain>
          <ZeroPitfall />
        </Example>
        <CodeCompare
          bad={`{items.length && <List items={items} />}`}
          good={`{items.length > 0 && <List items={items} />}`}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="togliere-o-nascondere" title="Togliere o nascondere">
        <Prose>
          <p>
            Con <code>{'{show && <X />}'}</code>, quando <code>show</code> è falso il componente{' '}
            <strong>non esiste più</strong>: React lo smonta e il suo stato va perso. Quando ricompare riparte da zero.
            Se invece deve solo diventare invisibile, conservando quello che contiene, lascialo nel DOM e nascondilo
            con l'attributo <code>hidden</code> (o con il CSS).
          </p>
        </Prose>
        <Example title="Scrivi, nascondi, mostra" code={showHideSrc} file={`${DIR}/ShowHide.tsx`} plain>
          <ShowHide />
        </Example>
        <Table
          head={['', '`{show && <X />}`', '`hidden={!show}`']}
          rows={[
            ['Stato del componente', 'Perso', 'Conservato'],
            ['Effetti (timer, fetch...)', 'Fermati dal cleanup', 'Continuano a girare'],
            ['Costo quando è nascosto', 'Nessuno', 'Resta nel DOM e si aggiorna'],
            ['Quando usarlo', 'Quasi sempre', 'Form lunghi, contenuti costosi da ricreare'],
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="piu-casi" title="Più di due casi">
        <Prose>
          <p>
            Con tre o più casi i ternari annidati diventano illeggibili. Due alternative pulite: uno{' '}
            <code>switch</code> in un piccolo componente (o funzione) che restituisce il JSX giusto, oppure un oggetto
            di consultazione. Con un'unione di stringhe (<code>Status</code>), TypeScript controlla che non manchi
            nessun caso: aggiungi <code>&apos;cancelled&apos;</code> al tipo e ti segnala dove gestirlo.
          </p>
        </Prose>
        <Example title="switch e Record<Status, ...>" code={multipleStatesSrc} file={`${DIR}/MultipleStates.tsx`} plain>
          <MultipleStates />
        </Example>
        <CodeCompare
          bad={`{status === 'loading' ? <Spinner /> : status === 'error' ? <Error /> : status === 'success' ? <Data /> : null}`}
          good={`<StatusMessage status={status} /> // a switch inside`}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="tab" title="Tab">
        <Prose>
          <p>
            Lo stato è uno solo: l'id della tab attiva. I pulsanti lo cambiano, il contenuto si sceglie con{' '}
            <code>{"activeTab === 'x' && ..."}</code>. Le tab sono un array di dati: aggiungerne una vuol dire
            aggiungere un oggetto. <code>as const</code> permette di ricavare dall'array il tipo{' '}
            <code>{"'profile' | 'orders' | 'settings'"}</code>, così <code>useState&lt;TabId&gt;</code> accetta solo id
            esistenti.
          </p>
        </Prose>
        <Example title="Tab" code={tabsSrc} file={`${DIR}/Tabs.tsx`} plain>
          <Tabs />
        </Example>
        <Callout variant="note" title="role e aria-selected">
          <p>
            <code>role=&quot;tablist&quot;</code>, <code>role=&quot;tab&quot;</code> e <code>aria-selected</code> dicono
            agli screen reader che sono tab, e quale è attiva. Qui servono anche allo stile: il CSS colora il pulsante
            con <code>aria-selected=&quot;true&quot;</code>, senza classi in più. Nota che cambiando tab il contenuto
            viene smontato: la checkbox delle impostazioni si azzera (sezione{' '}
            <a href="#togliere-o-nascondere">Togliere o nascondere</a>).
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="accordion" title="Accordion">
        <Prose>
          <p>Lo stesso componente in tre modi. La differenza è <strong>dove sta lo stato</strong>:</p>
          <ul>
            <li>
              un <code>isOpen</code> in ogni elemento: ognuno si apre per conto suo;
            </li>
            <li>
              un solo <code>openId</code> nel padre: aprirne uno chiude gli altri (è lo "stato sollevato" di{' '}
              <Link to="/scratch-props#sollevare-stato">Componenti e props</Link>);
            </li>
            <li>
              nessuno stato: <code>{'<details>'}</code> e <code>{'<summary>'}</code> sono HTML, il browser apre e chiude
              da solo.
            </li>
          </ul>
        </Prose>
        <Example title="Accordion" code={accordionSrc} file={`${DIR}/Accordion.tsx`} plain>
          <Accordion />
        </Example>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="modale" title="Modale">
        <Prose>
          <p>Una modale è un elemento mostrato con <code>&amp;&amp;</code>, sopra a tutto. Le parti:</p>
          <ol>
            <li>
              uno stato <code>isOpen</code>, e <code>{'{isOpen && <div className="overlay">...</div>}'}</code>;
            </li>
            <li>
              lo sfondo scuro (<code>position: fixed</code> su tutta la pagina) che chiude al click. Per non chiudere
              cliccando dentro il riquadro: <code>event.target === event.currentTarget</code>;
            </li>
            <li>
              Esc chiude: un listener su <code>window</code> in un effetto, attivo solo mentre è aperta (dettagli in{' '}
              <Link to="/scratch-browser#window">Eventi del browser</Link>);
            </li>
            <li>
              <code>role=&quot;dialog&quot;</code>, <code>aria-modal</code> e <code>aria-labelledby</code> per gli screen
              reader, <code>autoFocus</code> sul pulsante più sicuro.
            </li>
          </ol>
        </Prose>
        <Example title="Modale di conferma" code={modalSrc} file={`${DIR}/Modal.tsx`} plain>
          <Modal />
        </Example>
        <Callout variant="tip" title="L'alternativa nativa: <dialog>">
          <p>
            L'elemento HTML <code>{'<dialog>'}</code> fa da solo sfondo, Esc, focus intrappolato e livello sopra a tutto.
            Si apre però con un metodo (<code>showModal()</code>), quindi serve un ref:
          </p>
          <CodeBlock
            code={`const dialogRef = useRef<HTMLDialogElement>(null)

<button onClick={() => dialogRef.current?.showModal()}>Apri</button>
<dialog ref={dialogRef}>
  <p>Contenuto</p>
  <button onClick={() => dialogRef.current?.close()}>Chiudi</button>
</dialog>`}
          />
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="classi" title="Classi e stili che dipendono dallo stato">
        <Prose>
          <p>
            <code>className</code> è una stringa come un'altra: si costruisce con le stesse espressioni. Una condizione:
            un ternario. Più classi opzionali: un array, <code>.filter(Boolean)</code> per togliere i{' '}
            <code>false</code>, <code>.join(&apos; &apos;)</code>. Lo <code>style</code> invece è un oggetto, con le
            proprietà CSS in camelCase (<code>backgroundColor</code>).
          </p>
        </Prose>
        <Example title="Classi condizionali" code={conditionalClassesSrc} file={`${DIR}/ConditionalClasses.tsx`} plain>
          <ConditionalClasses />
        </Example>
        <CodeCompare
          bad={`// when done is false the class becomes "item false"
className={'item ' + (done && 'done')}`}
          good={`className={['item', done && 'done'].filter(Boolean).join(' ')}`}
        />
        <Callout variant="note" title="clsx">
          <p>
            Il pacchetto <code>clsx</code> fa la stessa cosa in modo più comodo (
            <code>{"clsx('item', { done, urgent })"}</code>). Nel resto del progetto lo trovi dietro la funzione{' '}
            <code>cn</code>; qui è scritto a mano per vedere che non c'è niente di speciale.
          </p>
        </Callout>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="errori-comuni" title="Errori comuni">
        <Table
          head={['Sintomo', 'Causa', 'Soluzione']}
          rows={[
            ['Uno `0` compare da solo nella pagina', '`{count && ...}` con `count = 0`', '`{count > 0 && ...}`'],
            ['`if` nel JSX: errore di sintassi', 'Tra le graffe vanno solo espressioni', 'Ternario, `&&`, o `if` prima del `return`'],
            ['Il contenuto si azzera quando lo riapri', '`&&` smonta il componente', '`hidden`, oppure sposta lo stato nel padre'],
            ['La modale si chiude cliccando dentro', 'Il click sul riquadro arriva anche allo sfondo', '`event.target === event.currentTarget`'],
            ['`class` non funziona', 'In JSX si scrive `className`', '`className="..."`'],
            ['`style="color: red"` dà errore', '`style` vuole un oggetto', '`style={{ color: \'red\' }}`'],
          ]}
        />
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section id="riepilogo" title="Riepilogo">
        <Table
          head={['Voglio...', 'Scrivo']}
          rows={[
            ['Mostrare qualcosa oppure niente', '`{cond && <X />}`, con `cond` booleano'],
            ['Una cosa oppure un’altra', '`{cond ? <A /> : <B />}`'],
            ['Un componente che a volte non appare', '`if (...) return null`'],
            ['Tre o più casi', '`switch` in un componente, o un oggetto `Record<Tipo, ...>`'],
            ['Nascondere senza perdere lo stato', '`hidden={!show}`'],
            ['Tab, accordion, modale', 'Uno stato (`activeTab`, `openId`, `isOpen`) e `&&`'],
            ['Classi che dipendono dallo stato', '`[...].filter(Boolean).join(\' \')`'],
          ]}
        />
      </Section>
    </Page>
  )
}
