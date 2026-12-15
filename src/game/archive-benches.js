// NostOS — a postAI Odyssey.
// Copyright (C) 2026 David M. Berry
//
// This program is free software: you can redistribute it and/or modify it under
// the terms of the GNU General Public License as published by the Free Software
// Foundation, either version 3 of the License, or (at your option) any later
// version. This program is distributed WITHOUT ANY WARRANTY; see the GNU
// General Public License for details: <https://www.gnu.org/licenses/>.

// FIVE SITES, AS SERVED.
//
// Front pages, at the addresses they had: the instrument, the Melville bench,
// and the three readings of three old programs. The wording is the sites' own,
// shortened in places and not added to. A link is a link only where the cache
// holds the other end; the rest are printed as the words they were.
//
//   https://vector-lab-tools.github.io/abliterator/       GPL-3.0
//   https://vector-humanities.github.io/melville/          GPL-3.0
//   https://spacewar1962.github.io/spacewar/               GPL-3.0 (index-text.html)
//   https://findingeliza.org/
//   https://critical-code-studies.github.io/SHRDLU/
//
// Pictures are screen captures of those sites, 15 December 2026. The two sounds
// are the instrument's own examples. The bench's images of the manuscript are
// the Houghton Library's, by permission to the bench, and are not copied here.

const P = (dom, name, title, body) => ({ domain: dom, name, title, body });
const shot = (file, alt) =>
  `<img class="wb-shot" src="assets/media/web/bench/${file}.jpg" alt="${alt}">`;
const sound = (file, title, note) =>
  `<p><b>${title}</b><br><small>${note}</small><br>`
  + `<audio controls preload="none" src="assets/media/web/bench/${file}.mp3"></audio></p>`;

// ---- Abliterator --------------------------------------------------------------

const ABLITERATOR = P('vector-lab-tools.github.io/abliterator', 'ABLITERATOR',
  'Abliterator', [
    `<!--bg:wbablit-->
    <div class="ns-prose">
    <p class="wb-nav"><b>Abliterator</b> &middot; a Vector Lab instrument<br>
    LISTEN &nbsp; SYNTH &nbsp; SIGNAL CHAIN &nbsp; WHAT IS ABLITERATION? &nbsp; MODEL LAYERS &nbsp; TECH SPECS &nbsp; MUSICAL KNOBS &nbsp; SESSION &nbsp; FAQ &nbsp; GITHUB &nbsp; VAU</p>
    <hr>
    <p class="wb-kick">VECTOR LAB &middot; INSTRUMENT &middot; BETA</p>
    <h1>Abliterator</h1>
    <p>Abliterator is a new instrument that enables vector bending of a music AI model that is playable live and in realtime. At every step the model writes a new frame of stereo audio, and Abliterator steers its residual stream, puts units between its transformer layers and runs what comes out through a synth's output section. What you record is kept as clips, which can be opened, exported and layered on eight tracks. Magenta RealTime 2 is the engine by default, with MusicGen as a second. The instrument talks to both of them through the same engine interface. This means that other models can be added too.</p>
    ${shot('abliterator-panel', 'The Synth view: Engine, Signal path and Output panels above the Steer pad, Model layers, Sources and Effects.')}
    <h2>01 &nbsp; Overview</h2>
    <p>Abliterator is an instrument for vector bending: it changes the vectors a music model computes with while it plays, and you hear the change about a tenth of a second after you make it.</p>
    <p>The model is given a style prompt (&ldquo;slow ambient drone, warm analogue pads, no drums&rdquo;) and a seed, and at each step it writes a 40 ms frame of 48 kHz stereo audio, reading what it has already played. Abliterator changes that step from the inside, in two ways:</p>
    <p><b>Steer</b> adds a direction to the model's residual stream at layer 6, a dose of &ldquo;brighter&rdquo; or &ldquo;darker&rdquo;, &ldquo;more pulse&rdquo; or &ldquo;beatless&rdquo;, set on an XY pad. The directions come from pairs of prompts, written as editable Markdown.</p>
    <p><b>Model layers</b> are Vector Abliteration Units placed between the model's 12 transformer layers: Lookback, Running Average, Tanh Squash, Quantise, Rotate, Abliterate and the rest. They act on the stream of numbers the model thinks in, not on the audio.</p>
    <pre>
 PROMPT "warm drone"   seed 1
   |
 MAGENTA RT 2 . 12 TRANSFORMER LAYERS . ONE 40 MS FRAME PER STEP
 [1][2][3][4][5][6][7][8][9][10][11][12]
                 ^
              Steer + Lookback
   |
 codec -> auto level -> sources -> effects -> LP 16 kHz -> limiter -> OUT</pre>
    <h2>02 &nbsp; Listen</h2>
    <p>Every sound here is a recording. This is because a web page cannot run the model, which plays live only in the instrument on a Mac with Apple silicon.</p>
    <p>LATEST DROPS<br>meme, <i>Hanne's Requiem</i>, 4 Dec 2026, 3:56<br>meme, <i>Vector Dawn</i>, 28 Nov 2026, 5:43</p>
    <p>EXAMPLE SOUNDS</p>
    ${sound('abliterator-shimmering-pad', 'Shimmering pad &middot; seed 2', '5.9 s &middot; evolving ambient pad texture, shimmering, reverb, calm, no percussion')}
    ${sound('abliterator-warm-drone', 'Warm drone &middot; seed 1', '8 s &middot; slow ambient drone, warm analogue pads, no drums')}
    <h2>03 &nbsp; Model layers: units between the transformer layers</h2>
    <table class="wb-table"><thead><tr><th>Unit</th><th>What it does to the stream</th></tr></thead><tbody>
    <tr><td>Abliterate</td><td>Removes a direction from what attention and the MLPs write</td></tr>
    <tr><td>Anti-Synthesis</td><td>Pushes each frame away from a decaying average of the frames before it</td></tr>
    <tr><td>Antithesis</td><td>Turns the stream to its opposite along its first principal directions</td></tr>
    <tr><td>Component Clamp</td><td>Clamps the largest components at a quantile ceiling</td></tr>
    <tr><td>Frame Repeat</td><td>Replays the stream of the frames just before over the last few of each run</td></tr>
    <tr><td>Lookback</td><td>Adds the stream from a few frames back, with feedback</td></tr>
    <tr><td>Neuron</td><td>Edits named MLP neurons: scale, add, set, zero</td></tr>
    <tr><td>Norm Shrink</td><td>Above a threshold, reduces the stream's size by a ratio</td></tr>
    <tr><td>Quantise</td><td>Rounds the stream to fewer levels</td></tr>
    <tr><td>Rotate</td><td>Rotates the stream in the plane of two directions</td></tr>
    <tr><td>Running Average</td><td>Adds a decaying average of the earlier frames</td></tr>
    <tr><td>Sparsify</td><td>Keeps each position's largest components and zeroes the rest</td></tr>
    <tr><td>Tanh Squash</td><td>Soft-clips each dimension, harder as the drive rises</td></tr>
    </tbody></table>
    <h2>08 &nbsp; Rabbit holes</h2>
    <p>Things the measurements turned up.</p>
    <p><b>Lookback at VAU's own mix.</b> Lookback at VAU's default mix of 0.5, on layer 6, silences the music model. That is, the Warm drone falls from &minus;28 to &minus;49 dBFS, with 96% of its 40 ms frames silent, and at 0.4 it reaches &minus;60 and the Shimmering pad goes entirely silent.</p>
    <p><b>A dose of &minus;1.</b> At a Brightness of &minus;1, the Warm drone clips 0.4% of its samples. On the dark side the sound gets louder and no darker.</p>
    <p><b>As far as a seed.</b> Strength, Temperature and Top-k each move the spectrum about as far as changing the seed does. They change the music without moving its timbre in one direction, which is why they are not on the Steer pad.</p>
    <h2>09 &nbsp; Getting started</h2>
    <pre>
git clone https://github.com/vector-lab-tools/abliterator
cd abliterator
./setup.sh --mrt2   # .venv for the server, .venv-mrt2 for the engine (MLX)
./launch.sh         # starts the server on http://127.0.0.1:8775/</pre>
    <h2>11 &nbsp; Credits</h2>
    <p><small>Terence Broad: the instrument took shape after his Sussex AI seminar, &ldquo;Expanding the generative space&rdquo;, at the University of Sussex on 14 October 2026. His network bending, transformations inserted into a trained generative network while it runs, is what the Model layers do to a music model. Magenta RealTime 2 by Google DeepMind's Magenta team. MusicGen small (Meta), the second engine. Paulstretch, by Paul Nasca, for Smear.</small></p>
    </div>`,
  ]);

// ---- Melville Research Bench ----------------------------------------------------

const FILES = ['dedication.xml', ...Array.from({ length: 30 }, (_, i) => `chapter-${i + 1}.xml`),
  'billy-in-the-darbies.xml', 'draft-chapter.xml', 'draft-preface.xml', 'editors-note.xml'];
const DEDICATION = ['[img_3]', 'Dedicated', 'to', 'Jack Chace', 'Englishman',
  'Wherever that great heart may now be', 'Here on earth or harbored in Paradise',
  'Captain of the Main-Top in the year 1843 in the U. S. Frigate', '"United States"'];

const MELVILLE = P('vector-humanities.github.io/melville', 'MELVILLE RESEARCH BENCH',
  'Melville Research Bench', [
    `<!--bg:wbmelv-->
    <div class="ns-prose">
    <p class="wb-top">MELVILLE RESEARCH BENCH <small>v0.4.31</small></p>
    <p class="wb-tabs">File &nbsp; <b>Read</b> &nbsp; Book &nbsp; Topics &nbsp; Text &nbsp; Versions &nbsp; Findings &nbsp; My notes &nbsp; Paratexts &nbsp; Library &nbsp; Help</p>
    <p class="wb-bar"><small>FILE 1 OF 35</small> &nbsp; <b>dedication.xml</b> &nbsp; <code>[REF: BB-RT, dedication.xml]</code> &middot; text file &middot; 9 lines</p>
    <table class="wb-read"><thead><tr><th>LINE</th><th>TEXT</th></tr></thead><tbody>
    ${DEDICATION.map((t, i) => `<tr><td>${i + 1}</td><td>${t}</td></tr>`).join('\n    ')}
    </tbody></table>
    <p class="wb-bar"><small>FILES IN THIS VERSION</small><br><small>${FILES.map((f, i) => `${i + 1}. ${f}`).join(' &nbsp; ')}</small></p>
    <h2>About</h2>
    <p>A bench for reading, annotating and comparing Herman Melville's <i>Billy Budd</i> and his short tales in their versions: the manuscript's states of revision, the editions made from it, and the magazine and book texts of the tales.</p>
    <p>David M. Berry and Michael Jonik, University of Sussex.</p>
    <h2>The texts</h2>
    <p><i>Billy Budd</i> comes from the Melville Electronic Library (MEL), <i>Versions of Billy Budd</i>, edited by John Bryant and MEL's editors. The bench reads MEL's files from MEL's own repository, and divides them into lines in the browser.</p>
    <table class="wb-table"><thead><tr><th>Version</th><th>Reference</th><th>Read as</th></tr></thead><tbody>
    <tr><td>Manuscript, before revision</td><td>BB-MS1</td><td>Melville's deletions kept, his additions left out</td></tr>
    <tr><td>Manuscript, last readings</td><td>BB-MS</td><td>his additions kept, his deletions taken out</td></tr>
    <tr><td>Manuscript, diplomatic</td><td>BB-MSD</td><td>every reading</td></tr>
    <tr><td>MEL reading text</td><td>BB-RT</td><td>a sentence to a line, regularised spelling, MEL's notes left out</td></tr>
    </tbody></table>
    <p>The manuscript is in the Houghton Library, Harvard University: Herman Melville papers, MS Am 188 (363).</p>
    <h2>What is here</h2>
    <p><b>Read</b>: each version line by line, with a search, shared annotations and citations.</p>
    <p><b>Book</b>: the text set in leaves, each beside its image. The manuscript is one text with a slider through its stages of composition.</p>
    <p><b>Text</b>: the revisions on each leaf, how the story grew stage by stage, every revision with its stage, hand and medium, and the words of Melville's additions set against those of his deletions.</p>
    <p><b>Versions</b>: each version's record, and Collate, as text or leaf by leaf.</p>
    <p><b>Library</b>: works for wider reading on <i>Billy Budd</i>: the editions, its sources and naval history, the <i>Somers</i> affair, Melville's reading, the criticism and the adaptations.</p>
    </div>`,
  ]);

// ---- Spacewar! --------------------------------------------------------------------
// The site kept a text-only front page for old browsers, so that is the one here.

const SPACEWAR = P('spacewar1962.github.io/spacewar', 'SPACEWAR! (1962)',
  'Spacewar! (1962): A Critical Code Studies Reading', [
    `<!--bg:wbspace-->
    <div class="ns-prose">
    ${shot('spacewar-title', 'SPACEWAR! Reading the code at the origin of computational play. PDP-1, Macro assembly, MIT, 1961 to 63.')}
    <p class="wb-nav">[ Why? | Timeline | Code | Ports | Restorations | People | Play | Bibliography ]<br>
    View this page as: Default (graphical) | Text (this page) | Vector display</p>
    <hr>
    <p><i>Spacewar!</i> is where code first becomes play. Written across 1961-62 by Steve Russell and a circle of MIT hackers for the DEC PDP-1, in roughly two thousand words of Macro assembly it gave the computer a starfield, two ships, gravity, and a panic button. It is one of the founding objects of computational culture: real-time interactive graphics, the hacker ethic, the demo, and the free circulation of source.</p>
    <p>This project reads that program as a cultural text. Following Critical Code Studies, the source is approached in its multiplicity, as literature, as mechanism, as spatial form, and as a repository of the social formation that produced it. Reading about the origins of computing is not the same as reading the origin's code, and the aim here is the latter.</p>
    <h2>Critical Code Studies</h2>
    <p>Critical Code Studies (CCS) applies the interpretive methods of the humanities to computer source code, reading code, architecture, and documentation within their sociohistorical context. Its premise is that lines of code are not value-neutral: meaning grows out of what the code does but is never exhausted by it.</p>
    <h2>A companion to Inventing ELIZA</h2>
    <p>This study is a companion to <i>Inventing ELIZA: How the First Chatbot Shaped the Future of AI</i> (Sarah Ciston, David M. Berry, Anthony C. Hay, Mark C. Marino, Peter Millican, Arthur I. Schwarz, Jeff Shrager and Peggy Weil, MIT Press, 2026). They are two foundational programs of the long 1960s, read side by side: <a href="findingeliza.org">ELIZA</a> teaches the machine to talk, <i>Spacewar!</i> teaches it to play.</p>
    <h2>A short history of Spacewar!</h2>
    <p><i>Spacewar!</i> was conceived in 1961 by Martin Graetz, Wayne Wiitanen, and Steve Russell, members of the circle around MIT's Tech Model Railroad Club. Russell wrote the core over the winter of 1961-62. Peter Samson replaced the random background with the <i>Expensive Planetarium</i>, the actual night sky; Dan Edwards added a central star whose gravity pulled both ships toward it; Graetz added hyperspace, a panic button. By spring 1962 Alan Kotok and Bob Saunders had built dedicated control boxes. Almost as soon as it existed it circulated, copied from PDP-1 to PDP-1, an open artefact decades before &ldquo;open source&rdquo; had a name.</p>
    <h2>The object</h2>
    <p>There is no single <i>Spacewar!</i> source code. What survives is a family of versions: the early MIT releases (1, 2B, 3.1), the forked 4.x generation of 1963, later reconstructions such as the Computer History Museum's 4.1f, and the many ports and clones of its long journey, each in its own dialect of assembly.</p>
    <pre>
/ spacewar 2b - 2 apr 1962 - pdp-1 macro assembly
/ one of many surviving versions (reconstructed by Norbert Landsteiner)

  define index A,B,C
    idx A
    sas B
    jmp C
  term

  define swap
    rcl 9s
    rcl 9s
  term

  define count A,B
    isp A
    jmp B
  term</pre>
    <h2>The machine, in numbers</h2>
    <pre>
  First played     1962
  Word length      18-bit
  Core memory      4096 words
  Type 30 CRT      1024 x 1024 points, P7 phosphor
  PDP-1 price      ~$120,000</pre>
    <h2>The reading</h2>
    <ol>
    <li><b>The machine that owns itself.</b> A self-contained program with the whole PDP-1 to itself.</li>
    <li><b>A language for ships.</b> The Macro assembler's macros and the outline compiler as a small language Russell built to write the game in.</li>
    <li><b>The expensive planetarium.</b> Samson's real star catalogue; Edwards's gravity.</li>
    <li><b>Hyperspace, or the random jump.</b> Contingency and risk designed into a deterministic machine.</li>
    <li><b>The demo and the gift.</b> Collective authorship and the free circulation of the source.</li>
    <li><b>The founding myth.</b> A critical reading of the origin story of hacker culture and what it means for <i>Spacewar!</i></li>
    </ol>
    <hr>
    <p><small>A Critical Code Studies project initiated by David M. Berry and Mark C. Marino. Emulator after Silverman &amp; Gerasimov.<br>Last updated: 17 June 2026. Best viewed with any browser.</small></p>
    </div>`,
  ]);

// ---- Finding ELIZA -----------------------------------------------------------------

const FINDING_ELIZA = P('findingeliza.org', 'FINDING ELIZA',
  'The first chatbot · ELIZA (1964–68)', [
    `<!--bg:wbeliza-->
    <div class="ns-prose">
    ${shot('findingeliza-console', '7094 Data Processing System. Joseph Weizenbaum, 1966. ELIZA, the first chatbot. A console of indicator lamps, with switches: watch how it works, talk to ELIZA, start reading.')}
    <p class="wb-kick">THE ELIZA ARCHAEOLOGY PROJECT</p>
    <p>ELIZA was a small program with an enormous afterlife. Written in MAD-SLIP on MIT&rsquo;s Compatible Time-Sharing System, it let a person type ordinary English and receive a reply that seemed to understand. People confided in it. Weizenbaum spent the rest of his life warning us not to.</p>
    <p>This is an interdisciplinary investigation of ELIZA as a cultural and technical artifact, built around the original source code we recovered from Weizenbaum&rsquo;s papers in the MIT archive in 2021. We read the code, the DOCTOR script, the hardware it ran on, and the long shadow it cast over how we talk about thinking machines.</p>
    <p>It is a companion to the Critical Code Studies group&rsquo;s collectively authored book <i>Inventing ELIZA</i> (MIT Press).</p>
    <pre>
LISTF
W 1618.6

  READ            Overview
  THE CODE        The program
  THE SCRIPT      DOCTOR
  THE DICTIONARY  DOCTOR dictionary
  WATCH           How it works
  TALK            Try ELIZA

R 1618.6+.35</pre>
    <h2>ELIZA is a multiplicity</h2>
    <p>For sixty years a proliferation of BASIC and Lisp copies treated the DOCTOR therapy script as if it were ELIZA itself, rather than one demonstration of a general-purpose system. The archive tells a richer story: at least five major versions between 1965 and 1968, and scripts far beyond DOCTOR, from arithmetic tutoring to a Nixon parody. The program reached print in the January 1966 <i>Communications of the ACM</i>; the roughly 420 lines of MAD-SLIP behind it stayed lost until we recovered the source from the MIT archive in 2021.</p>
    <h2>DIT, and how ELIZA fakes a vocabulary</h2>
    <p>One of DOCTOR&rsquo;s keywords, DIT, is not an English word at all. Weizenbaum invented it as a collecting point for a single set of replies, the ones about likeness and resemblance:</p>
    <pre>
(DIT
    ((0)
        (IN WHAT WAY)
        (WHAT RESEMBLANCE DO YOU SEE)
        (WHAT DOES THAT SIMILARITY SUGGEST TO YOU)
        (WHAT OTHER CONNECTIONS DO YOU SEE)
        (WHAT DO YOU SUPPOSE THAT RESEMBLANCE MEANS)
        (WHAT IS THE CONNECTION, DO YOU SUPPOSE)
        (COULD THERE REALLY BE SOME CONNECTION)
        (HOW)))</pre>
    <p>Three near-synonyms carry no replies of their own. Each is defined as nothing but a pointer to DIT:</p>
    <pre>
(ALIKE 10 (=DIT))
(SAME  10 (=DIT))
(LIKE  10 (=DIT))</pre>
    <p>The (=DIT) directive tells ELIZA to substitute DIT and run its rules instead. So &ldquo;Men are all alike&rdquo; matches ALIKE, defers to DIT, and produces &ldquo;IN WHAT WAY&rdquo;, the famous first line of the 1966 dialogue. ELIZA recognises a keyword and pours your own words into a shared template; it understands nothing.</p>
    <h2>Inventing ELIZA</h2>
    <p>How the First Chatbot Shaped the Future of AI. The story of how the lost source was recovered, and what a close reading reveals about the program and the politics it still carries. MIT Press, Software Studies.</p>
    </div>`,
  ]);

// ---- SHRDLU ------------------------------------------------------------------------

const SHRDLU = P('critical-code-studies.github.io/shrdlu', 'SHRDLU (1968-70)',
  'SHRDLU (1968–70): A Critical Code Studies Reading', [
    `<!--bg:wbshrdlu-->
    <div class="ns-prose">
    ${shot('shrdlu-title', 'SHRDLU. Reading the code of symbolic AI’s most celebrated demonstration. A wireframe gripper over a table of blocks.')}
    <p class="wb-nav">MAIN &nbsp; SHRDLU &nbsp; THE CODE &nbsp; PEOPLE &nbsp; TIMELINE &nbsp; ABOUT</p>
    <hr>
    <p class="wb-kick">THE ARGUMENT</p>
    <p>SHRDLU is where code first appears to understand. Written across 1968&ndash;70 by Terry Winograd at the MIT Artificial Intelligence Laboratory, it let a person type ordinary English commands and questions, and watch a simulated arm rearrange coloured blocks and pyramids on a screen in answer. Ask it to pick up a big red block and it does; ask why it did something and it tells you. For a moment in the early 1970s it seemed that the problem of machine understanding had been opened.</p>
    <p>This project reads that program as a cultural text. The aim is to sit with the MacLisp and the Micro-Planner, the grammar written as procedures, the hand-built microworld, and the famous scripted dialogue, and to ask what this code knows, what it only appears to know, and what its founding demonstration leaves out.</p>
    <h2>A companion reading</h2>
    <p>Three programs, three claims about what a computer could be made to do: <a href="findingeliza.org">ELIZA</a> teaches the machine to talk, <a href="spacewar1962.github.io/spacewar">Spacewar!</a> teaches it to play, and SHRDLU teaches it to understand.</p>
    <h2>Why read this program now</h2>
    <p>We are once again surrounded by machines that appear to understand language. The large language models of the 2020s answer in fluent prose across an open domain, where SHRDLU could converse only about a tabletop of blocks. Yet the two stand in an instructive symmetry. SHRDLU's understanding was grounded, every word tied to procedures over a world it could inspect and act on, and it could explain its reasoning step by step, but it could not leave its microworld. Today's models are general but, in the classic phrase, arguably ungrounded: fluent everywhere, anchored nowhere, and opaque as to why they say what they say.</p>
    <h2>The object: a conversation about blocks</h2>
    <pre>
pick up a big red block.

OK.</pre>
    <p>SHRDLU's world was a simulated tabletop, the paradigmatic &ldquo;microworld&rdquo; of the Minsky&ndash;Papert research programme: a box, a table, and a handful of blocks, cubes and pyramids in red, green and blue, moved by a simulated arm. The system was built from four parts, all in MacLisp under the ITS operating system: a parser; a grammar of English written as procedures; programs for semantic analysis; and a deductive problem-solver in Micro-Planner.</p>
    <h2>The machine and its world</h2>
    <pre>
  Written      1968-70
  Language     MacLisp, under ITS
  Machine      PDP-6 + DEC-340 display
  World        ~50 words
  Thesis       AI-TR-235, Feb 1971</pre>
    <h2>The reading</h2>
    <ol>
    <li><b>A name that means nothing.</b> ETAOIN SHRDLU: a pseudo-acronym drawn from Linotype letter-frequency columns by way of <i>Mad</i> magazine and, probably, a 1942 science-fiction story about an AI typesetter.</li>
    <li><b>Procedures as representation.</b> The thesis at the program's heart: that to represent knowledge as procedures is to let a machine understand.</li>
    <li><b>The closed world.</b> The blocks world as microworld: what gets modelled, and what is abstracted.</li>
    <li><b>The goal stack speaks.</b> A machine that can answer &ldquo;why?&rdquo; because its reasoning is an explicit stack of goals.</li>
    <li><b>Demo or die.</b> The scripted dialogue as artefact. Winograd's own later verdict, the &ldquo;Potemkin village&rdquo;, and the microworld scaling problem that bridges to the AI winter.</li>
    <li><b>Grounded but not general.</b> SHRDLU read against the large language models.</li>
    </ol>
    <hr>
    <p><small>With grateful acknowledgement to Terry Winograd, whose own SHRDLU pages preserve the source code, the demonstration dialogue, and the story of the program's name, on which this project draws.<br>Project co-leads: David M. Berry, University of Sussex; Mark C. Marino, University of Southern California.</small></p>
    </div>`,
  ]);

export const BENCH_SITES = [ABLITERATOR, MELVILLE, SPACEWAR, FINDING_ELIZA, SHRDLU];
