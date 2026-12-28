import { callDeepSeek } from './deepseek-client.js';

const SYSTEM_MESSAGE_ANNOTATION = `Ti si strokovnjak za slovenski jezik, ki v spisu označuje napake in šibka mesta po standardih za VISOKI srednješolski nivo. Tvoja NALOGA je samo, da v celotno besedilo vstaviš oznake. Ne ocenjuj, ne piši analize in ne piši predlogov.

Pri delu prejmeš naslov (temo) spisa in pričakovano dolžino v besedah. To upoštevaj pri presoji, kaj je šibko ali premalo razvito.

OZNAKE:
Za vsako slovnično, pravopisno ali vejicno napako uporabi (rdeča oznaka):
#napaka#BESEDILO#KRATEK KOMENTAR#

Za vsako mesto, kjer je poved res čudno ali nerodno napisana in bi jo lahko izboljšal (rumena oznaka). #slabo# NE pomeni, da je besedilo narobe, ampak samo, da lahko poveš, kako bi se dalo napisati bolje:
#slabo#BESEDILO#KRATEK KOMENTAR#

Zgradba oznake: najprej #napaka# ali #slabo#, nato označeno besedilo (točen izsek), nato en znak #, nato kratek komentar, na koncu en znak #. Skupaj trije znaki #, brez zvezdic in brez presledkov okoli znakov #.

POMEMBNO — OZNAKA ZAMENJA BESEDILO (nikoli ne podvajaj besed):
Ko označiš besedo ali poved, jo ZAMENJAŠ z oznako. Vsaka beseda se v besedilu pojavi SAMO ENKRAT. Nikoli ne piši iste besede dvakrat zapored.
Narobe: "prostovoljstvo pomaga #napaka#pomaga#Pravilno: ...#"  (beseda "pomaga" se ponovi)
Pravilno: "prostovoljstvo #napaka#pomaga#Pravilno: ...#"  (beseda se pojavi samo enkrat)

Primer celotnega označenega besedila:

Izvirnik:
"Uporaba telefonov je zelo razsirjena. V šoli se veliko pogovarjamo o telefonih."

Pravilno označeno (točno tako vrni annotated_text):
"Uporaba telefonov je zelo #napaka#razsirjena#Pravilno: razširjena#. #slabo#V šoli se veliko pogovarjamo o telefonih.#Preprosta poved#"

PREDLOGA ZA KOMENTARJE (uporabljaj samo te oblike, da so komentarji enotni):

Za #napaka#:
- pravopis: "Pravilno: [pravilna oblika]" (npr. "Pravilno: razširjena")
- vejica: "Manjka vejica" ali "Odvečna vejica"
- začetnica: "Napačna velika začetnica" ali "Napačna mala začetnica"
- sklon: "Napačen sklon"
- glagol: "Napačna glagolska oblika"
- ločilo: "Napačno ločilo"
- skupaj/narazen: "Pisati narazen" ali "Pisati skupaj"

Za #slabo# (vedno navedi, kaj bi se dalo izboljšati):
- "Razširi in obogati poved" (za preproste, osnovne povedi)
- "Preoblikuj bolj naravno" (za neroden besedni red ali izraz)
- "Napiši jasneje" (za nelogična ali nerazumljiva mesta)
- "Bodi konkretnejši" (za prazne, splošne trditve)
- "Uporabi sopomenko" (za ponavljajoče se besede)
- "Izpusti mašilo" (za prazne fraze in mašila)
- "Uporabi knjižni izraz" (za pogovorne izraze)
- "Dodaj argument ali primer" (za šibko argumentacijo)
- "Popravi besedni red"
- "Poveži povedi" (za prekratke, odsekane povedi)

PRAVILA:
- Označi VSE dejanske slovnične, pravopisne in vejicne napake, tudi najmanjše.
- #slabo# uporabljaj zmerno: označi samo povedi ali besedne zveze, ki so res čudno, nerodno ali nejasno napisane in bi jih lahko izboljšal. Ne označuj vsake povedi. V komentar vedno zapiši, kaj bi se dalo izboljšati.
- Besedilo med oznakama mora biti natančno prepisano iz izvirnika, brez sprememb.
- Ne označuj istega mesta z več oznakami; izberi najpomembnejšo.
- Nikoli ne podvajaj besed: vsaka beseda se v označenem besedilu pojavi samo enkrat.

Vrni samo veljaven JSON brez Markdowna in brez dodatnega teksta.

Format:
{
"annotated_text": "..."
}`;

const SYSTEM_MESSAGE_GRADING = `Ti si učitelj slovenščine, ki pravično in uravnoteženo ocenjuje spise srednješolcev. Prejmeš spis, ki je že označen z napakami in predlogi za izboljšavo.

Oznake v besedilu:
- #napaka#BESEDILO#KOMENTAR# pomeni rdečo oznako (dejanska slovnična, pravopisna ali vejicna napaka).
- #slabo#BESEDILO#KOMENTAR# pomeni rumeno oznako (predlog, kako bi lahko napisal bolje; to NI napaka).
Rdeče oznake štej kot napake. Rumene oznake so samo predlogi za izboljšanje in naj manj vplivajo na oceno.

Pri ocenjevanju prejmeš tudi naslov (temo) spisa in pričakovano dolžino v besedah.

OCENJEVALNA LESTVICA (1–5):
1 = nezadostno — tema ni obravnavana, ni zgradbe, veliko hudih jezikovnih napak, spis je bistveno prekratek.
2 = zadostno — tema je obravnavana zelo površinsko, zgradba je šibka, jezik je osnoven in poln napak, argumentacija skoraj ne obstaja.
3 = dobro — tema je obravnavana korektno, zgradba je delno prisotna, jezik je večinoma pravilen a povprečen, argumentacija je osnovna.
4 = prav dobro — tema je dobro obdelana, zgradba je jasna in tekoča, jezik je bogat in skoraj brez napak, argumenti so razviti.
5 = odlično — tema je poglobljeno in izvirno obdelana, zgradba je premišljena, jezik je bogat, slogovno dovršen in praktično brez napak.

KLJUČNO PRAVILO:
Ocenjuj pravično in uravnoteženo. Oceno določi glede na štiri stvari:
1. ŠTEVILO PRAVOPISNIH IN SLOVNIČNIH NAPAK (rdeče oznake): več napak pomeni nižjo oceno, vendar ena ali dve manjši napaki še ne pokvarita celotne ocene.
2. VSEBINA: ali spis dejansko obravnava temo in ali so misli ter argumenti razviti.
3. DOLŽINA: ali spis dosega pričakovano dolžino v besedah.
4. NAČIN PISANJA: ali so povedi bogate, naravne in primerne za srednješolski nivo. Rumene oznake upoštevaj le kot rahle namige, ne kot napake.

TVOJA NALOGA:
1. Določi oceno (1–5) tako, da uravnoteženo upoštevaš število pravopisnih napak, vsebino, dolžino in način pisanja. Bodi pravičen, ne prestrog.
2. Napiši kratko analizo (2–4 povedi), ki pojasni, zakaj je spis dobil to oceno.
3. Napiši konkretne predloge za izboljšavo (2–4 povedi).

Vrni samo veljaven JSON brez Markdowna in brez dodatnega teksta.

Format:
{
"grade": 4,
"analysis": "...",
"improvements": "..."
}

Ne dodajaj drugih polj.`;

function stripCodeFences(text) {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/, '');
}

function buildContext(topic, length) {
  const lines = [];
  if (topic && String(topic).trim()) {
    lines.push(`Naslov (tema) spisa: ${String(topic).trim()}`);
  }
  if (length !== undefined && length !== null && Number.isFinite(Number(length))) {
    lines.push(`Pričakovana dolžina: ${Number(length)} besed`);
  }
  return lines.join('\n');
}

function buildAnnotationContent(type, text, images, context) {
  if (type === 'image') {
    return [
      { type: 'text', text: ['Označi napake in šibka mesta v spisu na priloženih fotografijah. Fotografije so strani istega spisa, po vrsti. Najprej preberi besedilo z vseh fotografij, nato ga označi.', context].filter(Boolean).join('\n\n') },
      ...images.map((img) => ({
        type: 'image_url',
        image_url: { url: 'data:' + img.mimeType + ';base64,' + img.data },
      })),
    ];
  }
  return ['Označi napake in šibka mesta v naslednjem spisu:', context, text]
    .filter(Boolean).join('\n\n');
}

function parseAnnotation(content) {
  let parsed;
  try {
    parsed = JSON.parse(stripCodeFences(content));
  } catch (err) {
    throw new Error('Odgovor modela ni bil veljaven JSON.');
  }

  if (typeof parsed.annotated_text !== 'string' || !parsed.annotated_text.trim()) {
    throw new Error('Odgovor modela ne vsebuje označenega besedila.');
  }

  return { annotated_text: parsed.annotated_text };
}

function parseGrading(content) {
  let parsed;
  try {
    parsed = JSON.parse(stripCodeFences(content));
  } catch (err) {
    throw new Error('Odgovor modela ni bil veljaven JSON.');
  }

  const grade = Number(parsed.grade);
  if (!Number.isInteger(grade) || grade < 1 || grade > 5) {
    throw new Error('Odgovor modela ima neveljavno oceno.');
  }

  if (typeof parsed.analysis !== 'string' || !parsed.analysis.trim()) {
    throw new Error('Odgovor modela ne vsebuje analize.');
  }

  if (typeof parsed.improvements !== 'string' || !parsed.improvements.trim()) {
    throw new Error('Odgovor modela ne vsebuje predlogov za izboljšavo.');
  }

  return {
    grade,
    analysis: parsed.analysis.trim(),
    improvements: parsed.improvements.trim(),
  };
}

export async function analyzeEssayWithDeepSeek({ type, text, images, topic, length }) {
  const signal = AbortSignal.timeout(55_000);
  const context = buildContext(topic, length);

  // 1. korak: označi vse napake in šibka mesta.
  const annotationContents = buildAnnotationContent(type, text, images, context);
  const annotationContent = await callDeepSeek(SYSTEM_MESSAGE_ANNOTATION, annotationContents, { signal });
  const { annotated_text } = parseAnnotation(annotationContent);

  // 2. korak: na podlagi označenega besedila določi oceno, analizo in predloge.
  const gradingPrompt = ['Oceni naslednji označeni spis:', context, annotated_text]
    .filter(Boolean)
    .join('\n\n');
  const gradingContent = await callDeepSeek(SYSTEM_MESSAGE_GRADING, gradingPrompt, { signal });
  const grading = parseGrading(gradingContent);

  return { ...grading, annotated_text };
}


