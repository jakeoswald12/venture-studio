/**
 * Screenplay data for the West Ventures film. Each version is a cue list in
 * film order; cues are strictly chronological by the speaker's date. Audio and
 * footage paths are relative to /public/film.
 */

export type AudioKind = 'real' | 'ai' | 'none'

export interface Cue {
  /** Start time in seconds. */
  t: number
  /** Length in seconds. */
  dur: number
  beat: string
  /** voice = a spoken quote; card = on-screen text only; music = score / silence. */
  kind: 'voice' | 'card' | 'music'
  speaker?: string
  /** One-line description of who the speaker was. */
  role?: string
  year?: string
  /** The spoken words, verbatim. Never fewer than four words. */
  line?: string
  /** On-screen text. */
  card?: string
  /** Where the words come from: speech or work, section, translator. */
  source?: string
  audio?: { kind: AudioKind; src?: string; note?: string }
  /** What we see. */
  picture: string
  /** Footage files, relative to /public/film/footage. */
  footage?: string[]
  rights?: string
}

export interface Beat {
  id: string
  act: string
  job: string
  /** Remix versions: the plain-English line the fragments below stand in for. */
  narration?: string
  /** Remix versions: verified fragments cut from this run, available to swap back in. */
  alternates?: { speaker: string; year: string; line: string; source: string }[]
}

export interface FilmVersion {
  id: string
  title: string
  logline: string
  /** Total running time in seconds. */
  runtime: number
  cues: Cue[]
  /** Beats specific to this version (remixes); otherwise the shared BEATS. */
  beats?: Beat[]
  /** Rough-cut video, relative to /public/film. */
  roughCut?: string
}

/** Lay cues end to end: each starts where the previous one ends. */
function seq(cues: Omit<Cue, 't'>[]): Cue[] {
  let t = 0
  return cues.map((c) => {
    const out = { ...c, t }
    t += c.dur
    return out
  })
}
const total = (cues: Cue[]) => Math.round(cues.reduce((n, c) => n + c.dur, 0))

const AI = (note: string) => ({ kind: 'ai' as const, note })
const REAL = (note: string) => ({ kind: 'real' as const, note })

export const BEATS: Beat[] = [
  { id: '01', act: 'I · Jerusalem, Athens, Rome', job: 'Open on the root: every person is made in the image of God. Dignity is given, not granted by the state.' },
  { id: '02', act: 'I · Jerusalem, Athens, Rome', job: 'Athens: a free people governing itself, a pattern to the world; freedom is kept by courage.' },
  { id: '03', act: 'I · Jerusalem, Athens, Rome', job: 'Rome: one true law above every ruler, the same everywhere and always.' },
  { id: '04', act: 'II · Christendom', job: 'Faith: the restless heart, the light in the darkness.' },
  { id: '05', act: 'II · Christendom', job: 'Even the king is under the law: justice is not for sale.' },
  { id: '06', act: 'II · Christendom', job: 'Chivalry: strength bound by honor; fierce to the foe, gentle in the hall.' },
  { id: '07', act: 'II · Christendom', job: 'Conscience and free speech: truth needs no licence.' },
  { id: '08', act: 'III · The Building', job: 'The founding: self-evident truths and a sacred experiment entrusted to a people.' },
  { id: '09', act: 'III · The Building', job: 'Striving: newer worlds, mighty things, the arena.' },
  { id: '10', act: 'III · The Building', job: 'The darkest hour: free peoples stand, for civilization itself.' },
  { id: '11', act: 'III · The Building', job: 'Reaching the heavens, and reading Genesis back to the earth.' },
  { id: '12', act: 'IV · The Forgetting', job: 'The warning: a loss of courage, a loss of God, men without chests.' },
  { id: '13', act: 'IV · The Forgetting', job: 'Yet when the West believes, walls fall.' },
  { id: '14', act: 'IV · The Forgetting', job: 'The question of our time: does the West still have the will?' },
  { id: '15', act: 'V · The Call', job: 'The answer: decline is a choice; the whole inheritance, from Athens on, is ours to carry.' },
  { id: '16', act: 'V · The Call', job: 'The handoff to this generation of builders. Title cards.' },
]

/* ---------------------------------------------------------------------------
 * Version A — The Inheritance. The full sweep, Genesis to Athens 2026.
 * ------------------------------------------------------------------------- */
const A = seq([
  { beat: '01', kind: 'music', dur: 3, picture: 'Black. A single low string note. Candlelight finds the edge of an illuminated manuscript.' },
  { beat: '01', kind: 'voice', dur: 7, speaker: 'Genesis', role: 'the Hebrew Scriptures, King James Version', year: 'c. 1000 BC', line: 'So God created man in his own image, in the image of God created he him.', source: 'Genesis 1:27 (KJV, 1611)', audio: AI('Elderly reader, deep and unhurried; a cantor’s cadence, faint Hebrew warmth.'), picture: 'Illuminated Genesis page; the Sistine hand of Adam, close.', rights: 'Public domain' },
  { beat: '02', kind: 'voice', dur: 9, speaker: 'Pericles', role: 'Athenian statesman, Funeral Oration', year: '431 BC', line: 'Our constitution does not copy the laws of neighbouring states; we are rather a pattern to others than imitators ourselves.', source: 'Thucydides, History 2.37, trans. Richard Crawley (1874)', audio: AI('Commanding baritone in his sixties; measured open-air oratory, Mediterranean warmth.'), picture: 'Dawn drone over the Acropolis; light climbing the Parthenon columns.', rights: 'Public domain translation' },
  { beat: '03', kind: 'voice', dur: 9, speaker: 'Cicero', role: 'Roman statesman', year: '51 BC', line: 'True law is right reason conformable to nature, universal, unchangeable, eternal. Neither the senate nor the people can give us any dispensation for not obeying this universal law of justice.', source: 'De Re Publica 3.22 (33), trans. C. D. Yonge (1853)', audio: AI('Polished, rhythmic lawyer’s voice, fifties; precise consonants, rising periods.'), picture: 'The Roman Forum; the Senate house; a carved inscription of law.', rights: 'Public domain translation' },
  { beat: '05', kind: 'voice', dur: 7, speaker: 'Magna Carta', role: 'the charter sealed by King John at Runnymede', year: '1215', line: 'To no one will we sell, to no one will we refuse or delay, right or justice.', source: 'Magna Carta, clause 40 (Avalon Project translation)', audio: AI('A herald reading a royal proclamation: clear, formal English baritone.'), picture: 'The Magna Carta manuscript; Runnymede meadow at first light.', rights: 'Public domain (check the translation’s source before release)' },
  { beat: '06', kind: 'voice', dur: 12, speaker: 'Sir Thomas Malory', role: 'Sir Ector’s lament for Lancelot, Le Morte d’Arthur', year: '1485', line: 'Thou was the meekest man and the gentlest that ever ate in hall among ladies. And thou were the sternest knight to thy mortal foe that ever put spear in the rest.', source: 'Le Morte d’Arthur XXI.13 (Caxton text). The passage C. S. Lewis built “The Necessity of Chivalry” around.', audio: AI('Grief held in check: an old knight’s weathered English baritone, slow.'), picture: 'Armor in candlelight (Met arms collection); a knight rides out; the Winchester Round Table.', rights: 'Public domain' },
  { beat: '07', kind: 'voice', dur: 8, speaker: 'John Milton', role: 'Areopagitica, against censorship', year: '1644', line: 'Give me the liberty to know, to utter, and to argue freely according to conscience, above all liberties.', source: 'Areopagitica (1644)', audio: AI('Fierce, clear tenor; Aubrey says he “pronounced the letter R very hard”.'), picture: 'A printing press strikes a page; type set by hand; light through a rose window.', rights: 'Public domain' },
  { beat: '08', kind: 'voice', dur: 10, speaker: 'Declaration of Independence', role: 'adopted by the Continental Congress', year: '1776', line: 'We hold these truths to be self-evident: That all men are created equal; that they are endowed by their Creator with certain unalienable rights.', source: 'Declaration of Independence (Avalon Project)', audio: AI('Read as Jefferson might have: soft-spoken Virginian tenor, plain and deliberate.'), picture: 'The engrossed Declaration (National Archives); Independence Hall; Trumbull’s painting.', rights: 'Public domain' },
  { beat: '09', kind: 'voice', dur: 8, speaker: 'Alfred, Lord Tennyson', role: 'Ulysses', year: '1842', line: '’Tis not too late to seek a newer world. … To strive, to seek, to find, and not to yield.', source: 'Ulysses (1842). Tennyson recorded other poems for Edison in 1890; use that cylinder as the voice reference.', audio: AI('Deep, chanting old poet’s voice modeled on Tennyson’s own 1890 wax cylinder.'), picture: 'Tall ships under full sail → steam locomotives → the Brooklyn Bridge rising.', rights: 'Public domain' },
  { beat: '09', kind: 'voice', dur: 7, speaker: 'Theodore Roosevelt', role: '“The Strenuous Life”', year: '1899', line: 'Far better it is to dare mighty things, to win glorious triumphs, even though checkered by failure.', source: 'The Strenuous Life, Chicago, 10 April 1899', audio: AI('High, reedy, staccato tenor; clipped New York patrician; modeled on his 1912 Edison cylinders.'), picture: 'Wright Flyer, 1903; ironworkers on the Empire State Building; Hoover Dam.', rights: 'Public domain' },
  { beat: '10', kind: 'voice', dur: 5, speaker: 'Winston Churchill', role: 'Prime Minister, “Finest Hour”', year: '1940', line: 'Upon this battle depends the survival of Christian civilisation.', source: 'House of Commons and BBC broadcast, 18 June 1940', audio: REAL('BBC broadcast of 18 June 1940 (confirm the take; 1949 Decca re-recording also exists).'), picture: 'Spitfires climbing; St Paul’s dome standing in the smoke of the Blitz.', rights: 'License: BBC/Decca + Churchill estate' },
  { beat: '10', kind: 'voice', dur: 9, speaker: 'Winston Churchill', role: 'same speech', year: '1940', line: 'If the British Empire and its Commonwealth last for a thousand years, men will still say, “This was their finest hour.”', source: '18 June 1940', audio: REAL('Same broadcast, final lines.'), picture: 'Dover cliffs; pilots running to their planes.', rights: 'License: BBC/Decca + Churchill estate' },
  { beat: '10', kind: 'voice', dur: 8, speaker: 'Dwight D. Eisenhower', role: 'Supreme Allied Commander', year: '1944', line: 'You are about to embark upon the Great Crusade, toward which we have striven these many months.', source: 'Order of the Day, 6 June 1944 (recorded 28 May)', audio: REAL('Eisenhower Library recording.'), picture: 'Landing craft ramps drop at Omaha Beach (Signal Corps).', rights: 'Public domain' },
  { beat: '11', kind: 'voice', dur: 10, speaker: 'John F. Kennedy', role: 'Rice University', year: '1962', line: 'We choose to go to the moon in this decade and do the other things, not because they are easy, but because they are hard.', source: 'Rice University, 12 September 1962', audio: REAL('NASA / JFK Library recording, crowd included.'), picture: 'Saturn V ignition, Apollo 11.', rights: 'Public domain' },
  { beat: '11', kind: 'voice', dur: 6, speaker: 'Apollo 8 crew', role: 'reading Genesis from lunar orbit', year: '1968', line: 'In the beginning God created the heaven and the earth.', source: 'Christmas Eve broadcast, 24 December 1968 (Bill Anders)', audio: REAL('NASA air-to-ground audio. The film’s first line, returned from the moon.'), picture: 'Earthrise.', rights: 'Public domain' },
  { beat: '12', kind: 'voice', dur: 9, speaker: 'Aleksandr Solzhenitsyn', role: 'Harvard commencement', year: '1978', line: 'A decline in courage may be the most striking feature which an outside observer notices in the West in our days.', source: '“A World Split Apart”, Harvard, 8 June 1978 (official English text)', audio: REAL('Russian original with live interpreter (Harvard recording). Rough cut: English reading in the interpreter’s register until licensed.'), picture: 'The music drops out. Empty pews; a shuttered factory; rain on a statue.', rights: 'License: Solzhenitsyn estate / Harvard' },
  { beat: '13', kind: 'voice', dur: 5, speaker: 'Ronald Reagan', role: 'Brandenburg Gate', year: '1987', line: 'Mr. Gorbachev, tear down this wall!', source: 'Berlin, 12 June 1987', audio: REAL('White House Television Office recording via the Reagan Library.'), picture: 'Reagan at the Gate → hammers on the Wall, November 1989.', rights: 'Public domain (1989 news footage licensed)' },
  { beat: '14', kind: 'voice', dur: 6, speaker: 'Donald Trump', role: 'Krasiński Square, Warsaw', year: '2017', line: 'The fundamental question of our time is whether the West has the will to survive.', source: 'Remarks to the People of Poland, 6 July 2017', audio: REAL('White House video, ~29:21.'), picture: 'Crowds with flags in Warsaw; a lone cathedral against a storm sky.', rights: 'Public domain' },
  { beat: '15', kind: 'voice', dur: 6, speaker: 'Marco Rubio', role: 'Secretary of State, Munich Security Conference', year: '2026', line: 'Our predecessors recognized that decline was a choice and it was a choice they refused to make.', source: 'Munich, 14 February 2026 (State Dept video ~14:03)', audio: REAL('State Department video, public domain.'), picture: 'Cologne Cathedral spires; Falcon 9 booster landing.', rights: 'Public domain' },
  { beat: '15', kind: 'voice', dur: 16, speaker: 'Marco Rubio', role: 'from the Pnyx, beneath the Acropolis', year: '2026', line: '…born in Athens, formed by Rome, baptized in Christendom, hardened in the furnace of medieval Europe, endowed with the English genius for liberty, and then carried across the Atlantic to be reborn on the shores of a new world.', source: 'Athens, 7 October 2026 (State Dept video ~23:05)', audio: REAL('State Department video, public domain.'), picture: 'A fast recapitulation of every era already seen: Parthenon → Forum → cathedral → knight → Runnymede → the Declaration → Saturn V.', rights: 'Public domain' },
  { beat: '16', kind: 'voice', dur: 5, speaker: 'Marco Rubio', role: 'Athens', year: '2026', line: 'The story of our civilization is the greatest story ever known to man.', source: 'Athens, 7 October 2026 (~26:50)', audio: REAL('State Department video.'), picture: 'ACU students and Builder Scholars at work; a young founder at a whiteboard; sunrise.', rights: 'Public domain; original footage with signed releases' },
  { beat: '16', kind: 'card', dur: 3, card: 'It’s our turn.', picture: 'Black.' },
  { beat: '16', kind: 'card', dur: 5, card: 'Build the West.', picture: 'End card: West Ventures mark, west.ventures.' },
])

/* ---------------------------------------------------------------------------
 * Version B — The Arena. Shorter, builder-forward: what the West makes.
 * ------------------------------------------------------------------------- */
const B = seq([
  { beat: '02', kind: 'voice', dur: 9, speaker: 'Pericles', role: 'Funeral Oration', year: '431 BC', line: 'Our constitution does not copy the laws of neighbouring states; we are rather a pattern to others than imitators ourselves.', source: 'Thucydides 2.37, trans. Crawley (1874)', audio: AI('Commanding baritone, measured open-air oratory.'), picture: 'Parthenon at dawn.', rights: 'Public domain' },
  { beat: '03', kind: 'voice', dur: 6, speaker: 'Cicero', role: 'Roman statesman', year: '51 BC', line: 'True law is right reason conformable to nature, universal, unchangeable, eternal.', source: 'De Re Publica 3.22, trans. Yonge (1853)', audio: AI('Polished lawyer’s voice.'), picture: 'Pont du Gard; a Roman road running to the horizon.', rights: 'Public domain' },
  { beat: '06', kind: 'voice', dur: 12, speaker: 'Sir Thomas Malory', role: 'Le Morte d’Arthur', year: '1485', line: 'Thou was the meekest man and the gentlest that ever ate in hall among ladies. And thou were the sternest knight to thy mortal foe that ever put spear in the rest.', source: 'Le Morte d’Arthur XXI.13', audio: AI('Old knight’s weathered English baritone.'), picture: 'Armor; the forge; a sword quenched.', rights: 'Public domain' },
  { beat: '09', kind: 'voice', dur: 6, speaker: 'Alfred, Lord Tennyson', role: 'Ulysses', year: '1842', line: 'To strive, to seek, to find, and not to yield.', source: 'Ulysses (1842)', audio: AI('Chanting old poet’s voice, modeled on his 1890 cylinder.'), picture: 'Tall ships; sextant and chart.', rights: 'Public domain' },
  { beat: '09', kind: 'voice', dur: 7, speaker: 'Theodore Roosevelt', role: '“The Strenuous Life”', year: '1899', line: 'Far better it is to dare mighty things, to win glorious triumphs, even though checkered by failure.', source: 'Chicago, 10 April 1899', audio: AI('Reedy staccato tenor, modeled on the 1912 cylinders.'), picture: 'Steel mill pour; transcontinental railroad.', rights: 'Public domain' },
  { beat: '09', kind: 'voice', dur: 9, speaker: 'Theodore Roosevelt', role: '“Citizenship in a Republic”, the Sorbonne', year: '1910', line: 'The credit belongs to the man who is actually in the arena, whose face is marred by dust and sweat and blood.', source: 'Paris, 23 April 1910 (never recorded by Roosevelt)', audio: AI('Same Roosevelt voice.'), picture: 'Wright Flyer; ironworkers on a beam above Manhattan.', rights: 'Public domain' },
  { beat: '10', kind: 'voice', dur: 9, speaker: 'Winston Churchill', role: '“Finest Hour”', year: '1940', line: 'If the British Empire and its Commonwealth last for a thousand years, men will still say, “This was their finest hour.”', source: '18 June 1940', audio: REAL('BBC 1940 / Decca 1949; confirm take.'), picture: 'Spitfires; factory lines building them.', rights: 'License: BBC/Decca + Churchill estate' },
  { beat: '11', kind: 'voice', dur: 10, speaker: 'John F. Kennedy', role: 'Rice University', year: '1962', line: 'We choose to go to the moon in this decade and do the other things, not because they are easy, but because they are hard.', source: '12 September 1962', audio: REAL('NASA / JFK Library.'), picture: 'Saturn V.', rights: 'Public domain' },
  { beat: '11', kind: 'voice', dur: 5, speaker: 'Ronald Reagan', role: 'after the Challenger', year: '1986', line: '“slipped the surly bonds of earth” to “touch the face of God.”', source: 'Address to the nation, 28 January 1986, quoting John Gillespie Magee', audio: REAL('Reagan Library.'), picture: 'Shuttle climbing on a column of fire.', rights: 'Public domain' },
  { beat: '15', kind: 'voice', dur: 7, speaker: 'Marco Rubio', role: 'Munich Security Conference', year: '2026', line: 'unshackling our ingenuity, our creativity, and the dynamic spirit to build a new Western century.', source: 'Munich, 14 February 2026 (~11:00)', audio: REAL('State Department video.'), picture: 'Starship booster catch; fusion target chamber (NIF); a robot arm on an assembly line.', rights: 'Public domain (SpaceX footage needs permission)' },
  { beat: '15', kind: 'voice', dur: 7, speaker: 'Marco Rubio', role: 'Athens', year: '2026', line: 'Too often these days, we build downwards. … The men who made the Parthenon, they built upwards.', source: 'Athens, 7 October 2026 (~10:50 and ~11:17, joined)', audio: REAL('State Department video; two phrases ~25 s apart, joined with a breath.'), picture: 'Return to the Parthenon, now at full sun → students building.', rights: 'Public domain' },
  { beat: '16', kind: 'card', dur: 3, card: 'It’s our turn.', picture: 'Black.' },
  { beat: '16', kind: 'card', dur: 5, card: 'Build the West.', picture: 'End card.' },
])

/* ---------------------------------------------------------------------------
 * Version C — Here Am I. Faith-forward: the West as Christendom's inheritance.
 * ------------------------------------------------------------------------- */
const C = seq([
  { beat: '01', kind: 'music', dur: 3, picture: 'Black. A choir’s held note.' },
  { beat: '01', kind: 'voice', dur: 7, speaker: 'Genesis', role: 'King James Version', year: 'c. 1000 BC', line: 'So God created man in his own image, in the image of God created he him.', source: 'Genesis 1:27 (KJV)', audio: AI('Elderly cantor-like reader.'), picture: 'Illuminated manuscript; the Sistine ceiling.', rights: 'Public domain' },
  { beat: '01', kind: 'voice', dur: 6, speaker: 'Isaiah', role: 'the prophet’s commissioning', year: 'c. 740 BC', line: 'Whom shall I send, and who will go for us? Then said I, Here am I; send me.', source: 'Isaiah 6:8 (KJV)', audio: AI('Younger, urgent voice for the answer; older voice for the question.'), picture: 'A coal glowing; Temple stone in shadow.', rights: 'Public domain' },
  { beat: '02', kind: 'voice', dur: 7, speaker: 'Socrates', role: 'at his trial', year: '399 BC', line: 'I would rather die having spoken after my manner, than speak in your manner and live.', source: 'Plato, Apology 38e, trans. Jowett', audio: AI('Gravelly, humorous elder; unhurried even under sentence.'), picture: 'Greek marble faces; the Athenian agora.', rights: 'Public domain' },
  { beat: '03', kind: 'voice', dur: 7, speaker: 'Cicero', role: 'Roman statesman', year: '51 BC', line: 'It is not one thing at Rome, and another at Athens; one thing to-day, and another to-morrow. God himself is its author.', source: 'De Re Publica 3.22, trans. Yonge (1853); “its” = the true law', audio: AI('Polished lawyer’s voice.'), picture: 'The Pantheon oculus; light moving across the floor.', rights: 'Public domain' },
  { beat: '04', kind: 'voice', dur: 7, speaker: 'Augustine of Hippo', role: 'Confessions', year: '398', line: 'Thou madest us for Thyself, and our heart is restless, until it repose in Thee.', source: 'Confessions I.1, trans. E. B. Pusey', audio: AI('Warm North African-accented Latin rhetor, forties; intimate, prayerful.'), picture: 'Monks at candlelit prayer; Hagia Sophia’s dome.', rights: 'Public domain' },
  { beat: '06', kind: 'voice', dur: 12, speaker: 'Sir Thomas Malory', role: 'Le Morte d’Arthur', year: '1485', line: 'Thou was the meekest man and the gentlest that ever ate in hall among ladies. And thou were the sternest knight to thy mortal foe that ever put spear in the rest.', source: 'Le Morte d’Arthur XXI.13', audio: AI('Old knight’s weathered baritone.'), picture: 'Templar church; knights kneeling in vigil; Chartres glass.', rights: 'Public domain' },
  { beat: '07', kind: 'voice', dur: 7, speaker: 'John Milton', role: 'Areopagitica', year: '1644', line: 'Let her and Falsehood grapple; who ever knew Truth put to the worse, in a free and open encounter?', source: 'Areopagitica (1644)', audio: AI('Fierce clear tenor, hard R.'), picture: 'Printing press; the King James Bible coming off the press.', rights: 'Public domain' },
  { beat: '08', kind: 'voice', dur: 9, speaker: 'Edmund Burke', role: 'Reflections on the Revolution in France', year: '1790', line: 'But the age of chivalry is gone. … and the glory of Europe is extinguished forever.', source: 'Reflections (1790)', audio: AI('Strong Irish brogue, Burke all his life; sorrowful, ornate.'), picture: 'A cathedral spire burning (Notre-Dame, 2019).', rights: 'Public domain (2019 footage licensed)' },
  { beat: '08', kind: 'voice', dur: 7, speaker: 'Abraham Lincoln', role: 'Gettysburg', year: '1863', line: 'that this nation, under God, shall have a new birth of freedom.', source: 'Gettysburg Address, 19 November 1863', audio: AI('High, carrying tenor; Kentucky frontier accent; slow and plain.'), picture: 'Gettysburg field; the rebuilt spire, 2024, rising.', rights: 'Public domain' },
  { beat: '10', kind: 'voice', dur: 5, speaker: 'Winston Churchill', role: '“Finest Hour”', year: '1940', line: 'Upon this battle depends the survival of Christian civilisation.', source: '18 June 1940', audio: REAL('BBC broadcast.'), picture: 'St Paul’s in the Blitz.', rights: 'License' },
  { beat: '10', kind: 'voice', dur: 10, speaker: 'Franklin D. Roosevelt', role: 'D-Day prayer, broadcast to the nation', year: '1944', line: 'Our sons, pride of our Nation, this day have set upon a mighty endeavor, a struggle to preserve our Republic, our religion, and our civilization.', source: 'D-Day Prayer, 6 June 1944 (FDR Library)', audio: REAL('FDR Library / National Archives.'), picture: 'Chaplain praying with troops on a landing craft.', rights: 'Public domain' },
  { beat: '11', kind: 'voice', dur: 6, speaker: 'Apollo 8 crew', role: 'from lunar orbit', year: '1968', line: 'In the beginning God created the heaven and the earth.', source: '24 December 1968', audio: REAL('NASA.'), picture: 'Earthrise.', rights: 'Public domain' },
  { beat: '12', kind: 'voice', dur: 5, speaker: 'Aleksandr Solzhenitsyn', role: 'Templeton Prize address', year: '1983', line: 'Men have forgotten God; that’s why all this has happened.', source: 'Templeton Prize, London, 10 May 1983 (English text)', audio: AI('Rough cut: English reading; Russian original exists. Heavy Russian accent, gravel, prophetic.'), picture: 'Music stops. An empty cathedral nave.', rights: 'License: Solzhenitsyn estate' },
  { beat: '13', kind: 'voice', dur: 7, speaker: 'Pope John Paul II', role: 'World Youth Day, Denver (in English)', year: '1993', line: 'This is no time to be ashamed of the Gospel. It is the time to preach it from the rooftops.', source: 'Homily, Cherry Creek State Park, 15 August 1993 (vatican.va)', audio: REAL('Spoken in English; EWTN / Vatican Media.'), picture: 'Crowds of young people; the Polish pope’s raised arms; Solidarity banners in Gdańsk.', rights: 'License: Vatican Media / EWTN' },
  { beat: '15', kind: 'voice', dur: 11, speaker: 'Marco Rubio', role: 'Athens', year: '2026', line: '…of truth, goodness, and beauty; of a code that dictates how men ought to live; of objective standards and ideals to strive towards.', source: 'Athens, 7 October 2026 (~9:34)', audio: REAL('State Department video.'), picture: 'Restored Notre-Dame interior, 2024, choir singing.', rights: 'Public domain' },
  { beat: '15', kind: 'voice', dur: 16, speaker: 'Marco Rubio', role: 'Athens', year: '2026', line: '…born in Athens, formed by Rome, baptized in Christendom, hardened in the furnace of medieval Europe, endowed with the English genius for liberty, and then carried across the Atlantic to be reborn on the shores of a new world.', source: 'Athens, 7 October 2026 (~23:05)', audio: REAL('State Department video.'), picture: 'Recapitulation montage of every era seen.', rights: 'Public domain' },
  { beat: '16', kind: 'card', dur: 3, card: 'Here am I.', picture: 'Black → students in the arena.' },
  { beat: '16', kind: 'card', dur: 3, card: 'Send me.', picture: 'Black.' },
  { beat: '16', kind: 'card', dur: 5, card: 'Build the West.', picture: 'End card.' },
])

import { REMIX } from './film-remix'

export const VERSIONS: FilmVersion[] = [
  REMIX,
  { id: 'a', title: 'Draft A · quote by quote', logline: 'The full sweep. It opens on Genesis and the Apollo 8 crew reads Genesis back from the moon; Athens, Rome, the charter, the knight, the founding, the war, the warning, and Rubio in Athens naming the whole line before the handoff.', runtime: total(A), cues: A },
  { id: 'b', title: 'Draft B · quote by quote', logline: 'Builder-forward and short: what the West makes. Law, honor and striving lead from the Parthenon to Starship, closing on “they built upwards”.', runtime: total(B), cues: B },
  { id: 'c', title: 'Draft C · quote by quote', logline: 'Faith-forward: the West as Christendom’s inheritance. Isaiah’s “Here am I; send me” returns as the closing cards, answered by this generation.', runtime: total(C), cues: C },
]
