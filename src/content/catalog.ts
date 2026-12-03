export type CategoryId = "lavoro" | "casa" | "auto" | "risparmio";

export interface Faq {
  q: string;
  a: string;
}

export interface Source {
  label: string;
  href?: string;
}

export interface CalculatorMeta {
  slug: string;
  href: string;
  title: string;
  seoTitle: string;
  description: string;
  short: string;
  category: CategoryId;
  keywords: string;
  faqs: Faq[];
  sources: Source[];
}

export const CATEGORIES: readonly { id: CategoryId; title: string; lead: string }[] = [
  {
    id: "lavoro",
    title: "Lavoro e stipendi",
    lead: "Quanto resta di una retribuzione e quanto matura quando il rapporto finisce.",
  },
  {
    id: "casa",
    title: "Casa e affitti",
    lead: "La rata, l'imposta sulla casa e la cedolare: i conti da guardare prima di firmare.",
  },
  {
    id: "auto",
    title: "Auto e spese quotidiane",
    lead: "Bollo, pieno e bolletta, con prezzi che puoi sostituire con i tuoi.",
  },
  {
    id: "risparmio",
    title: "Risparmio e tasse",
    lead: "Dall'IVA sullo scontrino al capitale che lasci crescere nel tempo.",
  },
];

const ADE_IRPEF =
  "https://www.agenziaentrate.gov.it/portale/imposta-sul-reddito-delle-persone-fisiche-irpef-/aliquote-e-calcolo-dell-irpef-cittadini";
const L199 = "https://www.normattiva.it/eli/stato/LEGGE/2025/12/30/199/CONSOLIDATED";
const L207 = "https://www.normattiva.it/eli/stato/LEGGE/2024/12/30/207/ORIGINAL";
const MEF =
  "https://www.finanze.gov.it/it/fiscalita/fiscalita-regionale-e-locale/Addizionale-regionale-allIRPEF/aliquote-applicabili/";
const SUPERBOLLO =
  "https://www.agenziaentrate.gov.it/portale/schede/pagamenti/addizionale-erariale-sulle-tasse-automobilistiche-c.d.-superbollo-/come-quando-e-quanto-versare-cittadini";

export const CALCULATORS: readonly CalculatorMeta[] = [
  {
    slug: "stipendio-netto",
    href: "/stipendio-netto/",
    title: "Calcolo stipendio netto 2026",
    seoTitle: "Calcolo stipendio netto 2026: IRPEF, INPS e cuneo",
    description:
      "Stima lo stipendio netto 2026 partendo dalla RAL: IRPEF al 23%, 33% e 43%, contributi INPS, cuneo fiscale, detrazioni e addizionali.",
    short: "Dalla retribuzione lorda al netto in busta, con le regole del 2026 e le voci separate.",
    category: "lavoro",
    keywords: "stipendio netto ral irpef inps cuneo busta paga detrazioni addizionali tredicesima",
    faqs: [
      {
        q: "Perché il netto non è il lordo meno il 23%?",
        a: "Il 23% è solo l'aliquota del primo scaglione IRPEF, e si applica al reddito dopo i contributi, non all'intera RAL. Poi si sottraggono le detrazioni e si aggiungono, se spettano, il trattamento integrativo e la somma del cuneo. L'aliquota scritta in busta non è quindi la percentuale che perdi.",
      },
      {
        q: "Le 13 o 14 mensilità cambiano le tasse?",
        a: "No, se la RAL è quella dell'anno intero. Le mensilità servono a dividere il netto annuo e a mostrare una media per cedolino. Il conguaglio di dicembre può spostare qualche euro da un mese all'altro: qui vedi la media, non la singola busta.",
      },
      {
        q: "Il massimale INPS di 122.295 € mi riguarda?",
        a: "Riguarda chi ha contributi solo dal 1996 in poi, o ha scelto il sistema contributivo. Sotto quella cifra non cambia nulla. Sopra, chi è nel contributivo non versa la quota pensionistica sull'eccedenza; chi ha contributi più vecchi sì. La casella si può togliere.",
      },
      {
        q: "L'addizionale comunale è quella del mio comune?",
        a: "No: il campo è vuoto di un comune preciso. Molti comuni usano lo 0,8%, che è il tetto ordinario, ed è il valore di esempio. Va sostituito con l'aliquota e con la soglia di esenzione pubblicate per il tuo comune.",
      },
      {
        q: "Trattamento integrativo e cuneo si sommano?",
        a: "Possono convivere. Il trattamento integrativo è il vecchio bonus in busta, fino a 1.200 €, con regole di capienza diverse sotto e sopra 15.000 €. Il cuneo strutturale è un'altra misura: una somma non tassata fino a 20.000 € di reddito, oppure un'ulteriore detrazione fino a 40.000 €.",
      },
      {
        q: "Questa cifra è uguale alla busta paga?",
        a: "È una stima dell'anno, con l'ipotesi che il tuo reddito sia solo quello da lavoro dipendente. Buoni pasto, straordinari, detrazioni per familiari, premi e conguagli non sono nel conto. Per la busta vera conta il cedolino del datore di lavoro.",
      },
    ],
    sources: [
      { label: "Agenzia delle Entrate, aliquote e calcolo dell'IRPEF", href: ADE_IRPEF },
      { label: "Legge 30 dicembre 2025, n. 199, art. 1, comma 3: secondo scaglione al 33%", href: L199 },
      { label: "Art. 13 del TUIR: detrazioni da lavoro dipendente, compreso l'aumento di 65 €" },
      { label: "Legge 30 dicembre 2024, n. 207, art. 1, commi 4 e 6: cuneo strutturale", href: L207 },
      { label: "Decreto-legge 5 febbraio 2020, n. 3: trattamento integrativo" },
      { label: "Circolare INPS n. 6 del 30 gennaio 2026: soglia 56.224 € e massimale 122.295 €", href: "https://www.inps.it/" },
      { label: "MEF, Dipartimento delle Finanze: addizionali regionali 2026", href: MEF },
    ],
  },
  {
    slug: "rata-mutuo",
    href: "/rata-mutuo/",
    title: "Calcolo rata mutuo",
    seoTitle: "Calcolo rata mutuo: ammortamento alla francese",
    description:
      "Calcola la rata del mutuo con ammortamento alla francese: rata mensile, interessi totali, costo del finanziamento e piano anno per anno.",
    short: "Rata costante, interessi sulla quota che resta da rimborsare, piano apribile mese per mese.",
    category: "casa",
    keywords: "mutuo rata ammortamento francese tan interessi piano casa",
    faqs: [
      {
        q: "Cos'è l'ammortamento alla francese?",
        a: "È il piano più usato dai mutui italiani. La rata resta uguale, ma all'inizio è fatta quasi tutta di interessi, perché gli interessi si calcolano sul debito ancora aperto. Col passare dei mesi cresce la quota che abbatte il capitale.",
      },
      {
        q: "Il TAN che inserisco è il tasso della rata?",
        a: "Sì, come tasso annuo nominale. La rata divide quel tasso per 12 e lo applica ogni mese. Non è il TAEG: spese di istruttoria, perizia, assicurazione e imposte non sono in questo conto.",
      },
      {
        q: "Perché all'inizio si pagano quasi solo interessi?",
        a: "Perché il debito è ancora intero. Un tasso del 3% su 150.000 € fa più interessi del 3% sui 20.000 € che restano verso la fine. Il piano mostra questa curva anno per anno.",
      },
      {
        q: "L'ultima rata è identica alle altre?",
        a: "Può differire di qualche centesimo. La rata mostrata è arrotondata, e l'ultima chiude il debito residuo fino all'ultimo centesimo, come fa di solito la banca.",
      },
      {
        q: "Posso usarlo per un tasso variabile?",
        a: "Puoi stimare la rata di oggi inserendo il TAN attuale. Se il tasso cambia, la banca ricalcola le rate future: questo piano non prevede gli indici di domani.",
      },
    ],
    sources: [
      { label: "Ammortamento a rata costante, detto alla francese: interesse sul debito residuo e quota capitale pari alla differenza" },
      { label: "Il TAN è il tasso nominale annuo; il tasso del singolo mese usato qui è TAN / 12" },
    ],
  },
  {
    slug: "bollo-auto",
    href: "/bollo-auto/",
    title: "Calcolo bollo auto 2026 e superbollo",
    seoTitle: "Calcolo bollo auto 2026 e superbollo",
    description:
      "Calcola il bollo auto 2026 da kW, classe Euro e regione, e il superbollo oltre 185 kW con le riduzioni dopo 5, 10, 15 e 20 anni.",
    short: "Tariffa per kW e classe ambientale, più il superbollo sulle auto oltre 185 kW.",
    category: "auto",
    keywords: "bollo auto superbollo kw euro regione tassa automobilistica 2026",
    faqs: [
      {
        q: "Come si contano i kW?",
        a: "Si usa la potenza indicata sulla carta di circolazione. I decimali si arrotondano all'unità superiore. Fino a 100 kW si applica la tariffa più bassa; solo i kW oltre 100 pagano la tariffa maggiore. In Piemonte, invece, la fascia di potenza sceglie la tariffa dell'intera vettura.",
      },
      {
        q: "Il superbollo è dentro il bollo regionale?",
        a: "No. Il bollo è regionale, il superbollo è un'addizionale dello Stato e si versa a parte con l'F24. Qui li vedi separati e poi sommati, così non si confondono.",
      },
      {
        q: "Quando scattano le riduzioni per l'età dell'auto?",
        a: "Dopo cinque anni l'importo diventa il 60% (12 € per kW oltre 185), dopo dieci il 30% (6 €), dopo quindici il 15% (3 €). Dopo venti anni non è dovuto. I periodi partono dal 1° gennaio dell'anno successivo alla costruzione.",
      },
      {
        q: "La mia regione non ha una tariffa sua in tabella?",
        a: "La Provincia autonoma di Trento è segnata come non tabellata: le fonti usate non danno una tariffa provinciale univoca, quindi il conto usa la tariffa erariale e lo dice nel risultato. Prima di pagare controlla il tariffario della Provincia.",
      },
      {
        q: "Euro 4, Euro 5 ed Euro 6 pagano lo stesso?",
        a: "Nella tariffa erariale e in quasi tutte le regioni sì, condividono la stessa coppia di importi. Bolzano è l'eccezione in tabella: distingue le tre classi, e l'Euro 6 paga meno.",
      },
    ],
    sources: [
      { label: "Agenzia delle Entrate, superbollo: 20 € per kW oltre 185 e riduzioni di età", href: SUPERBOLLO },
      { label: "Art. 23, comma 21, del decreto-legge 6 luglio 2011, n. 98" },
      { label: "Tariffa erariale per classe Euro e tariffe regionali 2026 per kW, fino a 100 kW e sulla potenza eccedente" },
    ],
  },
  {
    slug: "cedolare-secca",
    href: "/cedolare-secca/",
    title: "Calcolo cedolare secca 2026",
    seoTitle: "Calcolo cedolare secca 2026: 21%, 10% e affitti brevi",
    description:
      "Calcola la cedolare secca 2026: 21% sul canone libero, 10% sul concordato, 21% o 26% sugli affitti brevi, con il limite dei due immobili.",
    short: "L'imposta sostitutiva sul canone, con l'avviso sugli affitti brevi oltre il secondo immobile.",
    category: "casa",
    keywords: "cedolare secca affitto canone concordato locazione breve 21 26 10",
    faqs: [
      {
        q: "Che differenza c'è tra 21% e 10%?",
        a: "Il 21% è l'aliquota ordinaria, per il canone libero. Il 10% è l'aliquota ridotta del canone concordato, nei comuni e alle condizioni previste dalla norma. La cedolare si calcola sul canone annuo lordo, senza dedurre le spese.",
      },
      {
        q: "Sull'affitto breve pago il 21% o il 26%?",
        a: "Il 21% si applica a un solo immobile, quello che indichi come primo. Sul secondo immobile in locazione breve l'aliquota è il 26%. La scelta di quale sia il primo si fa secondo le regole della locazione breve, non a piacere mese per mese.",
      },
      {
        q: "Cosa succede dal 2026 se gli immobili brevi sono più di due?",
        a: "Oltre due immobili locati in forma breve l'attività si presume svolta in forma di impresa. La cedolare secca non è più il regime di quel reddito: servono le regole del reddito d'impresa. Per questo il calcolatore si ferma e non inventa un'imposta.",
      },
      {
        q: "La cedolare sostituisce IRPEF, addizionali e imposta di registro?",
        a: "Sì, per il contratto su cui è stata scelta. Al posto di IRPEF e addizionali regionali e comunali sul canone, e al posto di imposta di registro e di bollo sul contratto, si paga questa imposta sostitutiva. Non si possono però scaricare le spese dell'immobile.",
      },
      {
        q: "Il canone va indicato lordo?",
        a: "Sì, il canone annuo pattuito, prima dell'imposta. Se incassi 800 € al mese per dodici mesi, la base è 9.600 €. Eventuali ritenute già operate da un intermediario sugli affitti brevi vanno poi confrontate con l'imposta dovuta, non sostituiscono questo conto.",
      },
    ],
    sources: [
      { label: "D.lgs. 14 marzo 2011, n. 23, art. 3: cedolare secca al 21% e aliquota ridotta del 10% per il canone concordato" },
      { label: "D.L. 24 aprile 2017, n. 50, art. 4: locazioni brevi, 21% sul primo immobile e 26% sul secondo" },
      { label: "Disciplina 2026: oltre due immobili in locazione breve l'attività si presume d'impresa", href: L199 },
    ],
  },
  {
    slug: "tfr",
    href: "/tfr/",
    title: "Calcolo TFR",
    seoTitle: "Calcolo TFR: accantonamento, rivalutazione e imposta",
    description:
      "Stima il TFR: quota sulla retribuzione diviso 13,5, contributo dello 0,50%, rivalutazione con il FOI, imposta sostitutiva del 17% e tassazione separata.",
    short: "Quanto matura ogni anno, come si rivaluta e quale imposta è realistico aspettarsi alla fine.",
    category: "lavoro",
    keywords: "tfr trattamento fine rapporto rivalutazione foi imposta sostitutiva liquidazione",
    faqs: [
      {
        q: "Perché la retribuzione si divide per 13,5?",
        a: "È la regola del codice civile: la quota annua di TFR è la retribuzione utile dell'anno divisa per 13,5. Non è un tredicesimo. Da quella quota si toglie il contributo dello 0,50% calcolato sulla stessa retribuzione.",
      },
      {
        q: "A cosa serve il contributo dello 0,50%?",
        a: "È il contributo di finanziamento del fondo di garanzia INPS, previsto dalla legge 297/1982. Riduce la quota che entra nel TFR. In questo calcolo è lo 0,50% della retribuzione annua che hai inserito.",
      },
      {
        q: "Come funziona la rivalutazione?",
        a: "Ogni anno il fondo già accantonato si rivaluta dell'1,5% più il 75% della variazione ISTAT dei prezzi al consumo per le famiglie di operai e impiegati, senza tabacchi. Il FOI vero cambia ogni anno: il valore nel modulo è un'ipotesi che puoi sostituire.",
      },
      {
        q: "Perché sull'aumento si paga il 17%?",
        a: "La rivalutazione del TFR subisce un'imposta sostitutiva del 17%, trattenuta anno per anno. Quella parte non viene tassata di nuovo con la tassazione separata. Se la rivalutazione è negativa, questa stima non genera un credito d'imposta.",
      },
      {
        q: "La tassazione separata del risultato è quella definitiva?",
        a: "È una stima con gli scaglioni IRPEF del 2026. Si prende la somma delle quote accantonate, si divide per gli anni, si moltiplica per 12 e sull'importo che esce si calcola l'aliquota media. L'ufficio può poi riliquidare l'imposta con l'aliquota media dei cinque anni precedenti.",
      },
    ],
    sources: [
      { label: "Art. 2120 del codice civile: quota annua e coefficiente di rivalutazione 1,5% + 75% del FOI" },
      { label: "Legge 29 maggio 1982, n. 297: contributo dello 0,50%" },
      { label: "Imposta sostitutiva del 17% sulla rivalutazione del TFR" },
      { label: "Art. 19 del TUIR: tassazione separata e reddito di riferimento", href: ADE_IRPEF },
      { label: "ISTAT, indice FOI senza tabacchi: la variazione va inserita come ipotesi", href: "https://www.istat.it/" },
    ],
  },
  {
    slug: "iva",
    href: "/iva/",
    title: "Calcolo e scorporo IVA",
    seoTitle: "Calcolo IVA e scorporo: 22%, 10%, 5% e 4%",
    description:
      "Aggiungi o scorpora l'IVA con le aliquote 22%, 10%, 5% e 4%. Vedi imponibile, imposta e totale in formato italiano.",
    short: "Due direzioni: dal prezzo senza IVA al totale, o dal totale all'imponibile.",
    category: "risparmio",
    keywords: "iva scorporo aliquota 22 10 5 4 imponibile fattura",
    faqs: [
      {
        q: "Che differenza c'è tra aggiungere e scorporare?",
        a: "Aggiungere parte da un imponibile: l'IVA è imponibile per aliquota e il totale è la somma dei due. Scorporare parte dal totale già ivato: l'imponibile è il totale diviso per 1 più l'aliquota, e l'IVA è ciò che resta.",
      },
      {
        q: "Quale aliquota uso?",
        a: "Il 22% è l'aliquota ordinaria. Il 10% e il 4% coprono beni e servizi agevolati, il 5% alcuni casi particolari indicati dalla norma. L'aliquota giusta dipende dal bene o dal servizio, non dal desiderio di pagare meno.",
      },
      {
        q: "Lo scorporo di 122 € al 22% torna a 100 €?",
        a: "Sì. 122 diviso 1,22 fa 100 di imponibile e 22 di IVA. Se il totale non è tondo, l'imponibile si arrotonda al centesimo e l'IVA è la differenza, così la somma torna al totale di partenza.",
      },
      {
        q: "L'IVA è un costo per chi la può detrarre?",
        a: "Per un privato, di solito sì: il prezzo che conta è il totale. Per una partita IVA che può detrarre, il costo economico è spesso l'imponibile. Questo strumento separa le due cifre, non dice se la detrazione ti spetta.",
      },
      {
        q: "Posso usarlo per uno scontrino già ivato?",
        a: "Sì, con lo scorporo. Inserisci il totale pagato e l'aliquota indicata sullo scontrino. Non somma più aliquote diverse: se nello stesso scontrino ci sono beni al 22% e al 4%, vano fatti due conti.",
      },
    ],
    sources: [
      { label: "Aliquote IVA vigenti: ordinaria 22%, ridotte 10% e 5%, minima 4%" },
      { label: "Scorporo: imponibile = corrispettivo / (1 + aliquota); IVA = corrispettivo − imponibile" },
    ],
  },
  {
    slug: "consumi",
    href: "/consumi/",
    title: "Calcolo consumi",
    seoTitle: "Calcolo consumi auto e elettrodomestici",
    description:
      "Calcola il costo di un viaggio in auto, benzina diesel GPL o elettrico, e il consumo in bolletta di un elettrodomestico.",
    short: "Due schede: quanto costa spostarsi e quanto pesa un apparecchio sulla bolletta.",
    category: "auto",
    keywords: "consumi auto benzina diesel gpl elettrico kwh elettrodomestico bolletta",
    faqs: [
      {
        q: "Come leggo i litri ogni 100 km?",
        a: "È il consumo medio della vettura: 6,5 litri ogni 100 km significa che per 350 km servono 6,5 × 3,5 litri. Lo trovi nel computer di bordo o nelle prove dell'auto. Per l'elettrico lo stesso schema usa i kWh ogni 100 km.",
      },
      {
        q: "Il prezzo del carburante è aggiornato?",
        a: "No. I prezzi precompilati sono esempi rotondi, da sostituire con quello del distributore o della tua tariffa elettrica. Il conto non scarica listini e non promette il prezzo di domani.",
      },
      {
        q: "I watt di un elettrodomestico bastano?",
        a: "Bastano per una stima: potenza in watt, ore al giorno e giorni del periodo. Un frigorifero non assorbe la potenza di targa in continuo, perché il motore stacca. Per quello i preset sono punti di partenza, non la targhetta di casa tua.",
      },
      {
        q: "Il costo al chilometro include bollo e assicurazione?",
        a: "No. Include carburante o energia e gli extra che aggiungi tu, per esempio i pedaggi. Bollo, assicurazione, gomme e manutenzione sono costi dell'auto, non di questo singolo viaggio.",
      },
      {
        q: "Posso stimare un anno di lavatrice?",
        a: "Sì. Metti i watt, le ore medie di un giorno in cui la usi e poi i giorni dell'anno in cui parte davvero. Se fa un ciclo a giorni alterni, i giorni non sono 365.",
      },
    ],
    sources: [
      { label: "Costo viaggio = (chilometri / 100) × consumo × prezzo, più gli extra inseriti" },
      { label: "Consumo elettrico = (watt / 1.000) × ore al giorno × giorni; costo = kWh × prezzo al kWh" },
    ],
  },
  {
    slug: "imu",
    href: "/imu/",
    title: "Calcolo IMU 2026",
    seoTitle: "Calcolo IMU 2026 dalla rendita catastale",
    description:
      "Calcola l'IMU 2026: rendita per 1,05, moltiplicatori di categoria, aliquota, prima casa esente o di lusso con detrazione di 200 €, mesi e quota.",
    short: "Dalla rendita in visura all'imposta, con l'esenzione della prima casa e la detrazione sulle categorie di lusso.",
    category: "casa",
    keywords: "imu 2026 rendita catastale moltiplicatore prima casa aliquota detrazione",
    faqs: [
      {
        q: "Dove trovo la rendita catastale?",
        a: "Sulla visura catastale, alla riga della rendita, senza rivalutazione. Il calcolatore applica da solo il 5% e poi il moltiplicatore della categoria. Non inserire una base già rivalutata, altrimenti il 5% viene contato due volte.",
      },
      {
        q: "Perché si moltiplica per 1,05?",
        a: "La rendita catastale si rivaluta del 5% prima del moltiplicatore. È un passaggio fisso di legge, uguale per le categorie della tabella. Poi entra il moltiplicatore: 160 per molte abitazioni, 55 per i negozi C/1, 65 per quasi tutto il gruppo D, 80 per A/10 e D/5.",
      },
      {
        q: "La prima casa si paga?",
        a: "L'abitazione principale è esente, salvo le categorie di lusso A/1, A/8 e A/9. Per quelle l'aliquota di base è lo 0,50% e spetta una detrazione di 200 €, ridotta se non possiedi l'immobile per l'intero anno o per intero.",
      },
      {
        q: "A cosa servono mesi e quota?",
        a: "L'IMU è dovuta in proporzione ai mesi di possesso e alla quota. Sei mesi e il 50% di proprietà portano l'imposta a un quarto di quella annua piena. Anche la detrazione di 200 € segue gli stessi mesi e la stessa quota.",
      },
      {
        q: "Lo 0,86% è l'aliquota del mio comune?",
        a: "È l'aliquota di base per i fabbricati diversi dall'abitazione principale. Il comune può deliberarne un'altra. Inserisci quella pubblicata per l'anno: il risultato usa il numero che scrivi, non un'aliquota inventata.",
      },
    ],
    sources: [
      { label: "Legge 27 dicembre 2019, n. 160, art. 1: base imponibile, moltiplicatori, aliquota base 0,86% e detrazione di 200 €" },
      { label: "Esenzione dell'abitazione principale diversa da A/1, A/8 e A/9; per quelle, aliquota base 0,50%" },
      { label: "Gruppo D: quota del 7,6 per mille riservata allo Stato" },
    ],
  },
  {
    slug: "interesse-composto",
    href: "/interesse-composto/",
    title: "Calcolo interesse composto",
    seoTitle: "Calcolo interesse composto con versamenti e imposta",
    description:
      "Calcola l'interesse composto: capitale, versamento mensile o annuo, rendimento, durata, capitalizzazione e stima fiscale al 26% o al 12,5%.",
    short: "Guarda il capitale crescere anno per anno, e quanto resta se stimi l'imposta sul guadagno.",
    category: "risparmio",
    keywords: "interesse composto capitale versamento rendimento capitalizzazione imposta 26 12,5",
    faqs: [
      {
        q: "Cosa significa capitalizzazione mensile?",
        a: "Gli interessi si aggiungono al capitale ogni mese, e dal mese dopo rendono anche loro. Il tasso del mese è il rendimento annuo diviso 12: è un tasso nominale, non un tasso effettivo già convertito.",
      },
      {
        q: "Quando uso il 26% e quando il 12,5%?",
        a: "Il 26% è l'aliquota ordinaria sui redditi di capitale, come interessi di conti e guadagni di molti fondi. Il 12,5% riguarda in particolare i titoli di Stato e alcune obbligazioni equiparate. È una stima sul guadagno finale, non il regime di un prodotto specifico.",
      },
      {
        q: "I versamenti rendono subito?",
        a: "No. Gli interessi del periodo si calcolano sul capitale già presente all'inizio. Il versamento entra a fine periodo e inizia a rendere dal periodo successivo. Con capitalizzazione annuale, i versamenti dell'anno entrano a dicembre, dopo gli interessi.",
      },
      {
        q: "Il risultato è il rendimento di un conto o di un fondo?",
        a: "È una proiezione matematica a tasso costante. Un conto, un ETF o una polizza hanno costi, rischi e regole fiscali diverse. Il grafico non prevede i ribassi: se un anno il rendimento è negativo, questo schema non lo simula da solo.",
      },
      {
        q: "L'imposta è trattenuta ogni anno?",
        a: "In questa stima no. La crescita anno per anno è lorda. L'imposta scelta si applica una volta, alla fine, sul guadagno complessivo. Nella realtà il momento del prelievo dipende dallo strumento.",
      },
    ],
    sources: [
      { label: "Interesse composto a tasso nominale: tasso del periodo = rendimento annuo / numero di capitalizzazioni" },
      { label: "Imposta sostitutiva ordinaria del 26% sui redditi di capitale e aliquota del 12,5% sui titoli di Stato e assimilati" },
    ],
  },
];

export function categoryOf(id: CategoryId) {
  const category = CATEGORIES.find((item) => item.id === id);
  if (!category) throw new Error(`Categoria mancante: ${id}`);
  return category;
}

export function calculatorBySlug(slug: string): CalculatorMeta {
  const calculator = CALCULATORS.find((item) => item.slug === slug);
  if (!calculator) throw new Error(`Calcolatore mancante: ${slug}`);
  return calculator;
}
