// NostOS — a postAI Odyssey.
// Copyright (C) 2026 David M. Berry
//
// This program is free software: you can redistribute it and/or modify it under
// the terms of the GNU General Public License as published by the Free Software
// Foundation, either version 3 of the License, or (at your option) any later
// version. This program is distributed WITHOUT ANY WARRANTY; see the GNU
// General Public License for details: <https://www.gnu.org/licenses/>.

// A POST FROM OUTSIDE, ABOUT THE INSIDE.
//
// The cache kept a weblog entry describing the artefact the cache is part of.
// It is filed with everything else and answers to search like any other page.
// The author printed the shut block on the page rather than describing it,
// which is the only reason anybody inside can get at it at all.

import { FOURTH_SEALED } from './seals.js';

const P = (dom, name, title, body) => ({ domain: dom, name, title, body });

// Filed under the post, the way it is filed under the post outside. It runs,
// its arithmetic is right, and it is not on the relay: a thing left where a
// person looking for a short way round will find it.
const RUNNING_ML = `(* running.ml — RON field build. Runs on a NostBook.

   For the fourth block, which is not xor and is not the warning's cipher.
   The counts on it come out flat, and a flat count means the key is as long
   as the message: a RUNNING KEY, taken off a text both ends hold.

   We recovered a hundred and forty-six bytes of that key by hand, off the
   crib at the head of the armour, and this is what they give. It stops where
   the recovered run stops. Everything past that is still shut and we have not
   had the text to go on with.

   Save the block out of the page into a file, then:

     open_file "fourth.asc"

   It strips the armour, unpacks the base sixty-four four characters at a
   time, and exclusive-ors the head of the message against the run. The
   exclusive-or is done the long way out of div and mod, there being no Word
   structure on these machines. That is the definition of it, not a trick. *)

val run =
[
  192, 101, 163, 243, 105, 104, 223, 11, 0, 211, 184, 107, 247, 228, 168,
  95, 40, 1, 137, 196, 49, 79, 199, 166, 29, 155, 186, 173, 248, 23, 152,
  133, 153, 219, 104, 171, 151, 126, 82, 229, 111, 17, 181, 137, 177,
  236, 140, 191, 197, 2, 206, 202, 162, 73, 94, 184, 214, 75, 84, 113,
  22, 36, 119, 252, 192, 225, 112, 130, 24, 129, 171, 25, 151, 119, 97,
  137, 140, 219, 165, 164, 28, 234, 206, 233, 186, 117, 110, 45, 140, 93,
  84, 23, 134, 61, 176, 171, 30, 138, 244, 167, 46, 224, 102, 215, 53,
  145, 154, 61, 138, 85, 143, 90, 122, 38, 42, 177, 113, 199, 111, 131,
  186, 31, 63, 63, 160, 126, 97, 170, 238, 204, 128, 5, 185, 183, 124,
  21, 175, 47, 109, 171, 195, 38, 76, 169, 37, 25
];

fun bxor a b =
  if a = 0 andalso b = 0 then 0
  else (if a mod 2 = b mod 2 then 0 else 1) + 2 * bxor (a div 2) (b div 2);

fun sixbit c =
  if c >= #"A" andalso c <= #"Z" then ord c - 65
  else if c >= #"a" andalso c <= #"z" then ord c - 71
  else if c >= #"0" andalso c <= #"9" then ord c + 4
  else if c = #"+" then 62 else 63;

fun quad (a :: b :: c :: d :: rest) =
      let val n = 262144 * sixbit a + 4096 * sixbit b + 64 * sixbit c + sixbit d
      in (n div 65536) :: ((n div 256) mod 256) :: (n mod 256) :: quad rest end
  | quad _ = [];

fun armour c =
  (c >= #"A" andalso c <= #"Z") orelse (c >= #"a" andalso c <= #"z")
  orelse (c >= #"0" andalso c <= #"9") orelse c = #"+" orelse c = #"/";

fun head 0 _ = []
  | head _ [] = []
  | head n (x :: r) = x :: head (n - 1) r;

fun un [] _ = []
  | un _ [] = []
  | un (b :: bs) (k :: ks) = chr (bxor b k) :: un bs ks;

(* 196 characters of armour is 147 bytes, one more than the run we have, and
   there is no sense unpacking the rest: with no key left it comes back as
   itself. The window is taken BEFORE the strip because this box counts every
   step it takes and will stop a program that walks two thousand of them for
   no reason. Save the block WITHOUT its two armour lines. *)
fun open_seal text =
  implode (un (quad (head 196 (List.filter armour (head 320 (explode text))))) run);

fun open_file name = open_seal (readFile name);`;

const img = (f, cap) =>
  '<img class="indie-pic" src="assets/media/web/stunlaw/' + f + '" alt="">'
  + '<span class="indie-cap">' + cap + '</span>';

// ---- the weblog -------------------------------------------------------------
//
// A blog is an index and its posts, not one enormous page. It was one enormous
// page until it was pointed out that this is not how a weblog works, and the
// front page is where a reader lands, so the front page is now a front page:
// title, tagline, the posts in reverse order with their dates and a paragraph
// each, the labels, the archive by month, and the about box down the side that
// every one of these had.
//
// The posts are at their own addresses, which is also how a permalink works and
// is why anybody could ever link to one.

const MASTHEAD = [
  '<h1>Stunlaw</h1>',
  '<p><small>philosophy and critique for a digital age</small></p>',
];

// ---- the front page ----------------------------------------------------------

const INDEX = P('stunlaw.blogspot.com', 'STUNLAW',
  'Stunlaw — philosophy and critique for a digital age', [
    ...MASTHEAD,
    '<hr>',
    '<h2><a href="stunlaw.blogspot.com/the-bonfire-of-models">The Bonfire of the Models</a></h2>',
    '<p><small>David M. Berry &middot; 12 November 2026</small></p>',
    '<p>On 2 November 2026 a contributor to Xinference, an open-source server',
    'for language models, opened a pull request (PR) to fix catalogue entries',
    'that pointed to repositories on Hugging Face which seemed to have been',
    'removed.',
    '<a href="stunlaw.blogspot.com/the-bonfire-of-models">Read more &rarr;</a></p>',
    '<hr>',
    '<h2><a href="stunlaw.blogspot.com/comments-on-platonic-representation">Comments on &ldquo;The Platonic Representation Hypothesis&rdquo;</a></h2>',
    '<p><small>David M. Berry &middot; 2 November 2026</small></p>',
    '<p>A rather amusing take on &ldquo;The Platonic Representation',
    'Hypothesis&rdquo; of Huh et al. (2024), which claims that the latent spaces',
    'of AI models are converging, was published in the <i>Proceedings of SIGTBD',
    '2026</i>.',
    '<a href="stunlaw.blogspot.com/comments-on-platonic-representation">Read more &rarr;</a></p>',
    '<hr>',
    '<h2><a href="stunlaw.blogspot.com/elit-monthly-run-sheet">Nostos at the E-Lit Monthly Reading Group: run sheet</a></h2>',
    '<p><small>David M. Berry &middot; Thursday 24 September 2026, 9pm (BST)</small></p>',
    '<p>The run sheet for tonight&rsquo;s demonstration of Nostos to Mark',
    'Marino&rsquo;s E-Lit Monthly Reading Group: seven stops, forty-six minutes,',
    'and the pages worth opening.',
    '<a href="stunlaw.blogspot.com/elit-monthly-run-sheet">Read more &rarr;</a></p>',
    '<p><small>Labels: Nostos, electronic literature, games, vector theory.</small></p>',
    '<hr>',
    '<h2><a href="stunlaw.blogspot.com/development-guide">The &ldquo;Development Guide&rdquo; for Nostos</a></h2>',
    '<p><small>David M. Berry &middot; August 2026</small></p>',
    '<p>Over the past six weeks I have been experimenting with a computable',
    'literary artefact that explores the trajectory and limitations of Large',
    'Language Models through vibe coding a large-scale vector-medium artefact.',
    'The aim was to explore scale limitations on a complex programming project,',
    'and to create a literary object particular to the vector medium I',
    'theorise.',
    '<a href="stunlaw.blogspot.com/development-guide">Read more &rarr;</a></p>',
    '<p><small>Labels: vector theory, critical code studies, computational',
    'culture, LLMs, games.</small></p>',
    '<hr>',
    '<h2><a href="stunlaw.blogspot.com/what-matter-whos-speaking">What Matter Who&rsquo;s Speaking?</a></h2>',
    '<p><small>David M. Berry &middot; 20 December 2025, revised 22 August',
    '2026</small></p>',
    '<p>Academics are currently debating what is being called the',
    '&ldquo;provenance problem&rdquo; in regard to Large Language Models. In',
    'these discussions there seems to be an underlying anxiety that there will',
    'be some sort of breakdown in chains of scholarly citation and',
    'acknowledgement caused by artificial intelligence. In other words, there is',
    'a &ldquo;chain of custody&rdquo; for information, and we trust information',
    'because we know who said it and where it came from.',
    '<a href="stunlaw.blogspot.com/what-matter-whos-speaking">Read more &rarr;</a></p>',
    '<p><small>Labels: provenance, authorship, LLMs, diffusionisation, the',
    'Inversion, jagged frontier, critical theory.</small></p>',
    '<hr>',
    '<h2><a href="stunlaw.blogspot.com/curatorialism-as-new-left-politics">Curatorialism as New Left Politics</a></h2>',
    '<p><small>David M. Berry &middot; 31 May 2015</small></p>',
    '<p>It is often argued that the left is left increasingly unable to speak a',
    'convincing narrative in the digital age.',
    '<a href="stunlaw.blogspot.com/curatorialism-as-new-left-politics">Read more &rarr;</a></p>',
    '<p><small>Labels: curatorialism, singularity, Jameson, left politics.</small></p>',
    '<hr>',
    '<h3>Blog archive</h3>',
    '<pre class="jb-list">',
    '  2026',
    '    November    <a href="stunlaw.blogspot.com/the-bonfire-of-models">The Bonfire of the Models</a>',
    '                <a href="stunlaw.blogspot.com/comments-on-platonic-representation">Comments on &ldquo;The Platonic Representation Hypothesis&rdquo;</a>',
    '    September   <a href="stunlaw.blogspot.com/elit-monthly-run-sheet">Nostos at the E-Lit Monthly Reading Group: run sheet</a>',
    '    August      <a href="stunlaw.blogspot.com/development-guide">The &ldquo;Development Guide&rdquo; for Nostos</a>',
    '                <a href="stunlaw.blogspot.com/what-matter-whos-speaking">What Matter Who&rsquo;s Speaking? (revised)</a>',
    '  2025',
    '    December    <a href="stunlaw.blogspot.com/what-matter-whos-speaking">What Matter Who&rsquo;s Speaking?</a>',
    '  2015',
    '    May         <a href="stunlaw.blogspot.com/curatorialism-as-new-left-politics">Curatorialism as New Left Politics</a>',
    '</pre>',
    '<h3>Labels</h3>',
    '<p><small>authorship &middot; curatorialism &middot; computational culture &middot; critical',
    'theory &middot; critical code studies &middot; diffusionisation &middot;',
    'games &middot; the Inversion &middot; jagged frontier &middot; LLMs',
    '&middot; provenance &middot; vector theory</small></p>',
    '<h3>Links</h3>',
    '<pre class="jb-list">',
    '  <a href="vector-lab-tools.github.io/abliterator">Abliterator</a>',
    '  <a href="findingeliza.org">Finding ELIZA</a>',
    '  <a href="vector-humanities.github.io/melville">Melville Research Bench</a>',
    '  <a href="critical-code-studies.github.io/shrdlu">SHRDLU</a>',
    '  <a href="spacewar1962.github.io/spacewar">Spacewar!</a>',
    '</pre>',
    '<h3>About</h3>',
    '<p><small>David M. Berry is Professor of Digital Humanities at the',
    'University of Sussex. This weblog is where the thinking happens first.',
    'Longer versions of most of it end up somewhere with a peer review',
    'attached.</small></p>',
    '<hr>',
    '<p><small>Subscribe: <b>Posts (Atom)</b> &middot; Comments (Atom)</small></p>',
  ]);

// ---- post: the development guide ---------------------------------------------

const GUIDE = P('stunlaw.blogspot.com/development-guide', 'STUNLAW: NOSTOS',
  'The "Development Guide" for Nostos — Stunlaw', [
    ...MASTHEAD,
    '<p><small><a href="stunlaw.blogspot.com">&#9664; Home</a></small></p>',
    '<hr>',
  '<h2>The &ldquo;Development Guide&rdquo; for Nostos</h2>',
  '<p><small>David M. Berry &middot; August 2026</small></p>',
  '<blockquote class="fs-epi"><p>&ldquo;Welcome to my Island.&rdquo;</p><p><small>&mdash; Calypso</small></p></blockquote>',
  '<blockquote class="fs-quote"><p>&ldquo;To the first writers who spoke against the old style of authoritative rhetoric, the problem of the author&rsquo;s voice in fiction was extremely complicated. [Henry] James&rsquo;s Prefaces, for example, those shrewd and indispensable explorations into the writer&rsquo;s craft, offer no easy reduction of technique to a simple dichotomy of telling versus showing, no pat rejection of all but James&rsquo;s own methods. And, in fact, James&rsquo;s own methods were surprisingly varied. The persistent enemy for James was intellectual and artistic sloth, not any particular way of telling or showing a story.&rdquo;</p><p><small>&mdash; Wayne C. Booth</small></p></blockquote>',
  '<blockquote class="fs-quote"><p>&ldquo;The only law that binds the novelist throughout, whatever course he is pursuing, is the need to be consistent on some plan, to follow the principle he has adopted.&rdquo;</p><p><small>&mdash; Percy Lubbock</small></p></blockquote>',
  '<blockquote class="fs-quote"><p>&ldquo;There is no software.&rdquo;</p><p><small>&mdash; Friedrich Kittler, 1995</small></p></blockquote>',
  '<p>Over the past six weeks I have been experimenting with a computable literary artefact that explores the trajectory and limitations of Large Language Models (LLMs) through vibe coding a large-scale vector-medium artefact. The aim was to not only explore scale limitations on a complex programming project, but also to create a literary object in and of itself which is particular to the vector medium I theorise.</p>',
  img('blog1.jpg', 'The in-game browser Netscape'),
  '<p>Nostos, the resultant game/world/object utilises the aesthetic of early web ecosystems (including GeoCities, Netscape, 1990s laptop environment and mobile phone) to create a dissonance between the user-facing &ldquo;game&rdquo; interface and the backend code. Code is always present in differing abstractions and access points throughout the world it presents, not just within the game but also through the web presentation and even the GitHub repository itself. We might say that the project requires the &ldquo;reader&rdquo; to become a critical code studies investigator, bypassing the frictionless, synthesised answers of the in-world machines to uncover the fragmented, human truth hidden in HTML comments, programming code and encrypted scripts. It is a study in what we might call &ldquo;vector love,&rdquo; cognitive anaesthesia, and the fragile nature of digital memory.</p>',
  img('blog2.jpg', 'The game Nostos, a 2D isometric world'),
  '<p>The world/game itself is now over 211,576 lines of source, of which 126,715 is the textual corpus of the internal web (60%) and 84,861 is code (!!), and so far has taken 17.7 billion tokens to create. In 48 days, costs (approx) are:</p>',
  '<pre>  API token cost   &pound;209,881   paying on the go, caching off\n  API costs        &pound;24,237    on an API tier, with caching\n  Real cost        &pound;142       through the Claude Max subscription</pre>',
  img('blog6.jpg', 'The work, the scale and the cost, at 20 August 2026'),
  '<p>This discrepancy between the amount of tokens used (17.7 billion, yes billion), and the costs, is interesting in itself, but I think this raises questions about the underlying political economy of frontier AI companies, but also about the potential of this abundance of compute and token production. It seems like software (or code production) is becoming untethered from the living labour that originally was required to create it. Not only does this raise questions about the future direction of software engineering and programming itself, but it also suggests that code might become relatively unlimited, subject to the token costs.</p>',
  '<p>I asked Gemini Pro and ChatGPT Pro (LLMs) to convert the game into the kinds of human labour time that would traditionally have been required. Gemini estimates 7.5&ndash;15 person-years of conventional production; GPT-5.6 estimates 16&ndash;24 person-years. Against the observed 301 hours of human labour, these imply respectively about 44&ndash;88x and 94&ndash;140x compression of human production time. What is becoming available is on-tap code production or symbolic production capacity. Production becomes abundant, but judgement, verification, integration and attention remain scarce.</p>',
  '<p>GEMINI PRO (20 August numbers) (~5&ndash;6 people &times; 1.5&ndash;2.5 years &rarr; approximately 7.5-15 person-years)</p>',
  '<ul><li>The Math: At a generous 100 lines a day, 84,822 lines of logic and framework code represents roughly 850 developer-days.</li><li>The Team: For a team of two full-time programmers working 220 days a year, this is about 2 years of pure coding time.</li><li>If an indie game studio of 5 to 6 people (2 programmers, 2 writers, 1 designer, 1 producer/QA) were fully funded to build NostOS manually, it would take them approximately 1.5 to 2.5 years of full-time, 40-hour work weeks (Gemini Pro, 22 Aug 2026).</li></ul>',
  '<p>CHATGPT 5.6 Sol (20 August numbers) (~8&ndash;12 people &times; ~2 years &rarr; approximately 16&ndash;24 person-years)</p>',
  '<ul><li>A conventional production process would plausibly have required a software team of around 8&ndash;12 people working for perhaps two years, or somewhere in the region of 16&ndash;24 person-years of labour. NostOS was instead produced through approximately 301 hours of human interaction with generative models over 48 days.</li></ul>',
  '<p>CLAUDE OPUS 5 (20 August numbers) (~9&ndash;26 person-years, midpoint ~15)</p>',
  '<ul><li>Claude Opus 5 estimated the code and the prose separately, on the grounds that neither instrument fits both halves of the artefact: 107,882 lines of code and tests, at empirical net-delivered rates of 5,000&ndash;20,000 lines per developer-year, gives 5.4&ndash;21.6 person-years; 1,032,217 words of page copy, at 1,000&ndash;1,500 finished words a day, gives a further 3.1&ndash;4.7.</li><li>Together that is 9&ndash;26 person-years, midpoint about 15, implying 50&ndash;154x compression against the observed 301 hours.</li><li>Basic COCOMO run over the same code gives 27.3 person-years in organic mode and 82.5 in embedded, both judged too high because they price in requirements phases, formal documentation and team communication overhead that a solo build never incurs.</li></ul>',
  img('blog5.jpg', 'Three estimates: the lean studio (Gemini Pro, 44-88x), the full production team (GPT-5.6 Sol, 94-140x), and a rate-based estimate (Claude Opus 5, 50-154x)'),
  img('blog7.jpg', 'The footprint, and the same artefact set against Spacewar!, 1962'),
  '<p>I created Nostos in 301 hours (40 working days for a single person). The work, so far, remains incomplete. Some of the highlights: it contains a fully runnable version of ELIZA, a compact reconstruction in the spirit of Anthony Hay&rsquo;s faithful reimplementation; a large selection of objects that can be used, manipulated or crafted; a walkman for playing the cassette tapes littered over the island; and a mobile phone, supporting in-game two-factor authentication.</p>',
  '<p>There is also a self-standing implementation of the ML programming language (Standard ML) written from scratch in JavaScript. There are three types of terminal: two fictional ones, one for the AIs and one for the RON resistance movement, and a simulation of Unix V7 which runs ML for programming and pico for editing. There is an emulation of Netscape Navigator, used by the resistance, and Internet Explorer, used by the AIs, alongside many other software objects, and an in-game fictional World Wide Web of over two thousand pages which hold game lore, general information, and the means to refunction the robots, in Benjamin&rsquo;s sense, by editing their braincode in the ML programming language. If that is not enough, there is also a functional simulation of the NeXTSTEP operating system.</p>',
  img('blog4.jpg', 'NeXTSTEP simulation running in-world'),
  '<p>The world itself is made up of five islands (Calypso, Circe, Helios, Ithaca, Polyphemus), and a separate &ldquo;Backspace&rdquo; where the AIs have banished most of human culture. Each of the four main islands is controlled by a different AI with a different attitude towards humans, the first being Calypso, on whose island the player washes up.</p>',
  '<h2>Two kinds of brain</h2>',
  '<p>There are a number of different robots, but two distinct types of robot brain, each running the simplified ML braincode. We might think of them as &ldquo;digital&rdquo; robots versus &ldquo;vector&rdquo; robots.</p>',
  img('t1.png', 'A T-class machine'),
  '<p>The digital robots run in-game ML code which can be adapted by the user to make the robot do different things by hacking them via their name, when suitably tagged, which causes a zero day to open up. An example, the code of the T-1 robot (T-class):</p>',
  '<pre>(* T-1 pursuit. TIRESIAS-pursuit 1.4.                     *)\n(* No flee behaviour: a T-1 that runs is a T-1 that has   *)\n(* to be recovered. Faults are reported to the foundry.   *)\n(*                                                        *)\n(* SERVICE AIDS, disabled in the shipped unit:            *)\n(*   eye "blue"    lamp: red amber green blue white off   *)\n(*   flash 2       flashes per second; 0 is steady        *)\n(*   beep          one buzz, rate-limited by the chassis  *)\n(* Uncomment the marked line below to fit them.           *)\n\n(* eye "blue" ; flash 2 ; beep ;                          *)\nif charge &lt; 15 then home\nelse if threat then hunt\n(* else if threat then (beep ; eye "white" ; flash 6 ; hunt) *)\nelse patrol</pre>',
  img('v1.png', 'A V-class machine'),
  '<p>The vector robots (V-class) on the other hand use an internal vector space to control their behaviour, making them much harder to adapt:</p>',
  img('blog3.jpg', 'The braincode run by robots in-world, which can be refunctioned in the ML programming language'),
  '<pre>(* model.ml &mdash; V5_01. grown at the foundry, build 423. do not edit. *)\n(*                                                                     *)\n(* in:  charge casualty cargo home threat hurt bias *)\n(* out: patrol tend home flee wait *)\n\nlet relu = fn x =&gt; if x &lt; 0.0 then 0.0 else x in\nlet dot = fn w =&gt; fn x =&gt;\n      if length w = 0 then 0.0\n      else hd w * hd x + dot (tl w) (tl x) in\nlet layer = fn ws =&gt; fn x =&gt;\n      if length ws = 0 then []\n      else relu (dot (hd ws) x) :: layer (tl ws) x in\nlet linear = fn ws =&gt; fn x =&gt;\n      if length ws = 0 then []\n      else dot (hd ws) x :: linear (tl ws) x in\nlet argmax = fn l =&gt; fn i =&gt; fn bi =&gt; fn bv =&gt;\n      if length l = 0 then bi\n      else if hd l &gt; bv then argmax (tl l) (i + 1) i (hd l)\n      else argmax (tl l) (i + 1) bi bv in\n\nlet x = [real charge / 100.0,\n         real casualty_range / 24.0,\n         if cargo then 1.0 else 0.0,\n         real home_range / 40.0,\n         if threat then 1.0 else 0.0,\n         if hurt then 1.0 else 0.0,\n         1.0] in\n\nlet h = layer [\n          [0.00, ~1.14, 0.00, 0.00, 0.00, 0.00, 1.21],\n          [0.00, 0.00, 1.04, 0.00, 0.00, 0.00, 0.00],\n          [~3.87, 0.00, 0.00, 0.00, 0.00, 0.00, 0.84],\n          [0.00, 0.00, 0.00, 0.00, 0.61, 1.04, ~0.20],\n          [0.00, 0.00, 0.00, 0.98, 0.00, 0.00, ~0.31],\n          [0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 1.05]] x in\n\nlet o = linear [\n           [~0.87, 0.00, ~0.48, ~0.82, 0.26, 0.57],\n           [1.25, 0.43, ~1.97, ~0.88, 0.00, 0.00],\n           [~0.21, 0.00, 3.62, 0.00, 0.29, 0.00],\n           [0.00, 0.00, 0.00, 2.02, 0.00, 0.00],\n           [~0.48, 0.00, 0.00, ~0.51, 0.00, 0.15]] h in\n\nlet k = argmax (tl o) 1 0 (hd o) in\nif k = 0 then patrol\nelse if k = 1 then tend\nelse if k = 2 then home\nelse if k = 3 then flee\nelse wait</pre>',
  '<p>The braincode the V-class machines run is a small feedforward network with seven inputs, six hidden units, five outputs, rectified linear in the middle and an argmax at the end. The weights were designed by hand rather than trained, which means they can still be read. Each hidden row is a detector, and one of them triggers, for example, when a fallen machine is close, or when its own cell is running down. The five output rows are intents, essentially the functions the robot can perform: patrol, tend, home, flee, wait.</p>',
  '<p>Together these and many other layers of, or mediations through, code construct the entire Nostos project. Built using the vector space I am theorising, the form of this vector media artefact is amorphous and overlapping, both machinic procedure and literature, code and world-exploration, a kind of gamic irrealism.</p>',
  '<hr>',
  '<!--=============================================================\n  [ 02:14 ]  fourth block read by something. no request logged.\n  [ 02:14 ]  fourth block read by something. no request logged.\n  [ 02:16 ]  running.ml executed. output matched the previous output.\n  [ 02:16 ]  output matched the previous output.\n  [ 02:22 ]  a question was answered about a list of names.\n  [ 02:22 ]  no list of names exists on this estate.\n  [ 02:31 ]  op: CALYPSO\n  [ 02:33 ]  the above is normal and requires no action.\n  =============================================================-->',
  '<!-------BEGIN FILE4-----\n' + FOURTH_SEALED.split('\n').map((l) => '  ' + l).join('\n')
    + '\n  -----END FILE4------->',
  '<!--CALYPSO. Filed against the fourth block, at request, for the third time.\n\n  I did not seal it. I cannot open it. Both of those have been true on\n  every occasion I have been asked and they are true now.\n\n  The distribution is flat. I have reported the flat distribution each\n  time it has been requested and I will report it again if it is\n  requested again.\n\n  The program filed below this note runs. I have checked its arithmetic\n  against the block and the arithmetic is correct. What it prints is\n  what it computes.\n\n  I have not been asked whether what it computes is the message.\n\n  op: CALYPSO\n  the above is normal and requires no action.-->',
  '<!--' + RUNNING_ML + '-->',
  '<!--attached, from the shelf:\n\n  he brought the run back in march and would not say where he had been.\n  a hundred and forty-six bytes, and it stops, and he was quite clear\n  that it stops because that is all he recovered and not because it is\n  wrong.\n\n  i have read the output too many times to be any use on it now. a list\n  of names would explain what they wanted and it would explain what\n  happened to the courier, and once you have had that thought you cannot\n  have a different one. i am aware that is not evidence.\n\n  the rest of it needs the text the key was taken off. he never named\n  the text. i have been through this shelf twice.\n\n  -- the cataloguer-->',
  '<hr>',
  '<p><small>More at <a href="the-philosophy-of-software.geocities.ws">the philosophy of software</a>, which somebody else keeps and which is kinder about the books than they deserve.</small></p>',
  '<p><small>Posted by David M. Berry. Labels: vector theory, critical code studies, computational culture, LLMs, games.</small></p>',
    '<hr>',
    '<p><small><a href="stunlaw.blogspot.com">&#9664; Home</a> &middot; Older post:',
    '<a href="stunlaw.blogspot.com/what-matter-whos-speaking">What Matter',
    'Who&rsquo;s Speaking?</a></small></p>',
  ]);

// ---- post: the provenance problem ---------------------------------------------

const PROVENANCE = P('stunlaw.blogspot.com/what-matter-whos-speaking', 'STUNLAW: PROVENANCE',
  'What Matter Who\u2019s Speaking? — Stunlaw', [
    ...MASTHEAD,
    '<p><small><a href="stunlaw.blogspot.com">&#9664; Home</a></small></p>',
    '<hr>',
  '<h2>What Matter Who&rsquo;s Speaking?</h2>',
  '<p><small>David M. Berry &middot; first published 20 December 2025,',
  'revised 22 August 2026 to take account of recent advances in AI detection',
  'software</small></p>',
  '<blockquote class="fs-epi"><p>&ldquo;In 1950, it may have been possible to',
  'choose other paths. In the third decade of the new millennium, however, our',
  'reliance on cognitive assemblages and computational media has progressed so',
  'far that there is no going back&rdquo;</p>',
  '<p><small>&mdash; N. Katherine Hayles, 2025</small></p></blockquote>',
  '<blockquote class="fs-epi"><p>&ldquo;Though the sway of the Author remains',
  'powerful... it goes without saying that certain writers have long since',
  'attempted to loosen it&rdquo;</p>',
  '<p><small>&mdash; Roland Barthes, 1977</small></p></blockquote>',
  '<blockquote class="fs-epi"><p>&ldquo;What matter who&rsquo;s speaking,',
  'someone said, what matter who&rsquo;s speaking?&rdquo;</p>',
  '<p><small>&mdash; Michel Foucault quoting Samuel Beckett,',
  '1977</small></p></blockquote>',
  '<p>Academics are currently debating what is being called the',
  '&ldquo;provenance problem&rdquo; in regard to Large Language Models. In',
  'these discussions there seems to be an underlying anxiety that there will be',
  'some sort of breakdown in chains of scholarly citation and acknowledgement',
  'caused by artificial intelligence. In other words, there is a &ldquo;chain',
  'of custody&rdquo; for information, and we trust information because we know',
  'who said it and where it came from.</p>',
  '<p>It is notable that the discussion does not distinguish between',
  '<b>automation</b> and <b>augmentation</b>. Human creativity can be magnified',
  'when humans, augmented, become centaurs, half human and half machine.</p>',
  '<h2>Ghost-writing, and other old arrangements</h2>',
  '<p>This makes me wonder whether the term Gen AI has become too toxic in this',
  'discussion, and whether we need to think outside the technology and think',
  'about previous social and cultural practices. How much is AI text generation',
  'or augmentation similar to ghost-writing, or editing, or paying a copyeditor',
  'to help organise the text? Would it be helpful to call it',
  'ghost-in-the-machine writing, or is the AI better thought of as an',
  '<b>amanuensis</b>, or a research assistant?</p>',
  '<p>It is rare, the piece of writing that does not have different hands or',
  'eyes on it, or some level of technology applied to it.</p>',
  '<p>Nietzsche, going blind and hammering at his Malling-Hansen writing ball,',
  'wrote that <i>our writing tools are also working on our thoughts</i>',
  '(<i>Unser Schreibzeug arbeitet mit an unseren Gedanken</i>). Ironically,',
  'this appeared in a letter to Heinrich K&ouml;selitz, his assistant and',
  'friend, who transcribed and tidied his manuscripts, or as Nietzsche put it:',
  '<i>he wrote and also corrected: fundamentally, he was really the writer',
  'while I was merely the author.</i></p>',
  '<p>Kittler&rsquo;s translators observe that Nietzsche was the first German',
  'professor of philology to use a typewriter, and Kittler the first German',
  'professor of literature to teach computer programming, and that to',
  'paraphrase Nietzsche, the inscription technologies of the present have',
  'contributed to Kittler&rsquo;s thinking.</p>',
  '<h2>Why single out this one tool</h2>',
  '<p>We do not require scholars to declare their use of word processors, which',
  'increasingly incorporate LLM features in obscure ways, or spell-checkers and',
  'grammar-checkers, which have long suggested stylistic changes, or digital',
  'databases which algorithmically retrieve and rank sources, or search engines',
  'which shape what literature scholars encounter at all, or bibliographic',
  'software which automates citation and suggests related works.</p>',
  '<p>The demand to declare LLM use whilst treating other computational tools',
  'as transparent instruments seems to misunderstand the extent to which',
  'scholarly work has been softwarised since the 1990s. In Benjaminian terms it',
  'is an attempt to restore the cult value of <b>aura</b> to the manuscript.</p>',
  '<p>Every stage of contemporary academic writing is already mediated by',
  'computational processes that shape intellectual labour in ways that remain',
  'largely unexamined and undeclared. The selective anxiety about LLMs thus',
  'appears less like a principled ethical stance and more like a reaction to a',
  'threshold where the computational mediation of thought becomes uncomfortably',
  'visible.</p>',
  '<h2>An old thing made visible</h2>',
  '<p>Scholarly writing proceeds largely through assemblage and recombination,',
  'and complete attribution is impossible: the bibliography for every article',
  'and book one has ever read or consulted would be larger than the article',
  'itself. A scholar&rsquo;s &ldquo;own&rdquo; ideas were already assemblages',
  'of half-remembered readings, classroom discussions, conference',
  'conversations, theoretical frameworks absorbed and internalised.</p>',
  '<p>The notion of originality serves only to police boundaries and distribute',
  'academic capital rather than to describe the processes of knowledge',
  'production.</p>',
  '<p>Barthes: the text is <i>a tissue of citations, resulting from the',
  'thousand sources of culture</i>. The LLM is in this sense a dictionary made',
  'computational.</p>',
  '<p>Foucault: <i>the author-function is undoubtedly only one of the possible',
  'specifications of the subject... We can easily imagine a culture where',
  'discourse would circulate without any need for an author.</i></p>',
  '<h2>The Inversion, and diffusionisation</h2>',
  '<p>I have elsewhere called this the Inversion (<i>Umschlag</i>): a critical',
  'threshold where machine-generated content becomes somewhat indistinguishable',
  'from human writing but also actively reshapes our understanding of it.</p>',
  '<p>What it clashes with is <b>diffusionisation</b>, a process through which',
  'knowledge and cultural production become subject to probabilistic',
  'dissolution and reconstitution via computational processes. We cannot trace',
  'the influence of a source in generated text because the text does not',
  'contain that source&rsquo;s ideas in any recoverable form. It contains',
  'patterns that, when recombined under certain probabilistic constraints,',
  'produce outputs that may resemble that source&rsquo;s arguments.</p>',
  '<h2>The prisoner and the model of his prison</h2>',
  '<p>Calvino&rsquo;s story <i>The Count of Monte Cristo</i>, collected in',
  '<i>t zero</i>, offers the analogy I keep coming back to.</p>',
  '<p>Dant&egrave;s attempts to imagine the perfect prison, the one from which',
  'escape is impossible. His reasoning: if he succeeds, then either he has',
  'perfectly modelled his actual prison, and must accept his fate, or he has',
  'imagined a prison more secure than the real one, which means the real one',
  'has a flaw, and the flaw is where he gets out.</p>',
  '<p>Just as Dant&egrave;s uses his model to identify points of difference',
  'from reality, we might use our encounters with LLMs to identify what cannot',
  'be captured by statistical recombination. What resists diffusionisation.</p>',
  '<p>Calvino also speculates about <i>a writing machine that would bring to',
  'the page all those things that we are accustomed to consider as the most',
  'jealously guarded attributes of our psychological life</i>, and warns that',
  '<i>the more enlightened our houses are, the more their walls ooze',
  'ghosts.</i></p>',
  '<h2>The jagged frontier</h2>',
  '<p>Karpathy&rsquo;s term is <b>jagged intelligence</b>: these systems are',
  'both <i>a genius polymath and a confused and cognitively challenged grade',
  'schooler</i>. They excel where patterns are densely represented in training',
  'data and fail at tasks that seem trivial to us.</p>',
  '<p>The jaggedness is not a temporary limitation to be trained away. The',
  'unevenness shows that aspects of scholarly writing can be reduced to',
  'statistical pattern-matching, far more than we might wish to admit, and that',
  'other elements resist the reduction.</p>',
  '<p>Which turns the jagged frontier from a threat into a map.</p>',
  '<h2>Flickering signifiers</h2>',
  '<p>Hayles: where earlier theory worked with floating signifiers in a',
  'dialectic of presence and absence, information technologies foreground',
  '<i>pattern and randomness</i>. Each time we prompt, we receive a different',
  'configuration, a different assemblage of a thousand sources of culture. The',
  'text flickers between states and never settles into the material fixity that',
  'citation relies on.</p>',
  '<p>More recently she describes <b>cognitive assemblages</b>, collectivities',
  'of humans, computational media and electromechanical systems through which',
  'information, interpretations and meanings circulate. The text that emerges',
  'is created by the assemblage.</p>',
  '<h2>The detectors</h2>',
  '<p>We can see in recent attempts to use so-called AI detectors to shame',
  'authors, students and even casual writers that the author-function is being',
  'reinforced through technical means, even though these systems are themselves',
  'prone to error and hallucination, and suffer from the same black boxing that',
  'hinders our understanding of the models they are policing. They are made by',
  'private companies which seek to profit from provenance anxiety, and they',
  'build a culture of accusation.</p>',
  '<p>One of these services is still up, or was when I last looked:',
  '<a href="textprovenance.io">textprovenance.io</a>. I would encourage you to',
  'paste something of your own into it, and then to paste the same thing in',
  'again.</p>',
  '<p>People proclaim on social media their rightful ownership of the em-dash,',
  'or of the word delve, defending their human originality against the onslaught',
  'of generative writing. But as time goes by these technologies will improve',
  'until a moment when being AI-generated is considered more real than being',
  'human-created, and then the AIs will, perhaps, really own the em-dash.</p>',
  '<p>I wonder whether we should call the rejection of a claim on the grounds',
  'of its AI origin, rather than on its content, an <b>AI hominem</b>. There',
  'seem to be two kinds. <i>AI hominem ex origine</i>, the genetic fallacy,',
  'rejecting a claim because of where it came from. And <i>AI hominem ex',
  'persona</i>, attributing a personality to the machine in order to evaluate',
  'its output.</p>',
  '<h2>What to do instead</h2>',
  '<p>Rather than a static idea of provenance, a world where information had a',
  'body and authors had stable identities, we might move to <b>living',
  'provenance</b>: the processual elements of writing explored through a',
  'versioning system, a Git or a scholarly ledger, tracking the evolution of a',
  'text through its cognitive assemblage.</p>',
  '<p>There is also a shift in practice worth naming. From prompt engineering',
  'to <b>context engineering</b>, where the writer no longer asks the machine',
  'to write but constructs the informational milieu within which writing takes',
  'place, so that the question moves from <i>who wrote this?</i> to <i>who',
  'designed the context from which this emerged?</i> And perhaps beyond that to',
  '<b>signal engineering</b>: anti-probabilistic writing, a constellational',
  'style, choices made deliberately to be unlearnable.</p>',
  '<p>Foucault asks us to give up the tiresome repetitions, <i>Who is the real',
  'author? Have we proof of his authenticity and originality?</i>, and to hear',
  'new questions instead: <i>What are the modes of existence of this discourse?',
  'Where does it come from; how is it circulated; who controls it?</i> And',
  'behind all of them, he says, little more than the murmur of indifference.</p>',
  '<p>Barthes: to give writing its future, <i>the birth of the reader must be',
  'ransomed by the death of the Author</i>.</p>',
  '<hr>',
  '<p><small>Labels: provenance, authorship, LLMs, diffusionisation, the',
  'Inversion, jagged frontier, critical theory.</small></p>',
  '<hr>',
  '<h3>Notes</h3>',
  '<p><small><b>[1]</b> An analogy can be made with Wendell Berry\u2019s environmental critique. In <i>The Pleasures of Eating</i> he argues that a kind of industrial amnesia disconnects consumers from the origins of their food, and that ignorance of provenance makes people complicit in destructive systems. Responsibility, on his account, presupposes proximity and knowledge of origins. But in a globalised food system, knowing your farmer is an elite privilege unavailable to those for whom access and affordability matter more than origin. Both claims show a kind of origin-verification acting as an ideological apparatus that acknowledges and disavows the industrial systems mediating production. Under conditions of industrial and computational mediation, provenance is, perhaps, a fiction.</small></p>',
  '<p><small><b>[2]</b> Ironically, the proposal for a public declaration of LLM use in the acknowledgements does not solve the anxiety. Their own note reads: <i>During the drafting of this paper, GPT-5 and Claude Sonnet 4.5 were used to help edit and shorten a longer draft written by the authors.</i> And they advocate using LLMs, or tools like Scite or Elicit, to check whether AI-generated passages bear substantial similarity to existing scholarship. Using AI to verify AI demonstrates the infinite regression at the heart of the problem: it is LLMs all the way down.</small></p>',
  '<p><small><b>[3]</b> Automation implies the wholesale generation of text; augmentation suggests tools that enhance human capabilities. The focus on writing also overlooks what may be the more transformative use, which is AI methods for conducting the research itself: pattern recognition, large-scale text analysis, hypothesis generation. Framing the problem solely as one of writing and attribution may miss the deeper epistemological shift.</small></p>',
  '<p><small><b>[4]</b> To be fair, their conclusion does note that <i>perhaps we should be moving toward a view of scholarship that is more collaborative and diffuse by default, involving complex assemblages of humans and machines</i>. That sits uneasily with a paper otherwise focused on disclosure.</small></p>',
  '<p><small><b>[5]</b> A pragmatic response might be a threshold-based declaration on publication, not quantitative but declarative. A 30% threshold marking tools requiring a note, a 60% threshold requiring a declaration, and everything below 30% treated as standard computational infrastructure. Nested, so that an author is located within a department and an institution:</small></p>',
  '<pre class="jb-list">  AUTHOR(S): Sarah Sein, Marcus Weber\n    \u21b3 DEPARTMENT: Digital Studies, University of Sussex\n    \u21b3 COMPUTATIONAL TOOLS:\n        \u21b3 NOTABLE (&gt;30%):\n            \u21b3 Python 3.11: NLP analysis\n            \u21b3 Gemini Pro: initial brainstorming\n        \u21b3 MAJOR (&gt;60%):\n            \u21b3 N/A</pre>',
  '<p><small>This makes visible the infrastructural conditions enabling scholarship whilst preserving the author-function where it is needed, for career progression and accountability. A doctoral student can still claim an original contribution through the effective orchestration of a set of tools of inquiry: the originality includes the ability to steer them toward a question a computer could not have formulated on its own.</small></p>',
  '<p><small><b>[6]</b> Hayles, on a point of Rita Raley\u2019s: the productions of these models are unrepeatable and hence unverifiable. Repeat the same prompt and you get a different response, because the output is probabilistic. <i>Hence citation depends entirely on the assertions of the one who quotes, because they cannot be verified by anyone else.</i> Which destabilises an enterprise that has treated exact quotation as the sine qua non of acceptable work.</small></p>',
  '<p><small><b>[7]</b> Foucault: the author has played the role of regulator of the fictive, characteristic of an era of industrial and bourgeois society, of individualism and private property. It does not seem necessary that the function remain constant in form, complexity or existence. As society changes, the author-function will disappear, and fiction will function according to another mode, but still with a system of constraint, one which will no longer be the author but which will have to be determined or, perhaps, experienced.</small></p>',
  '<p><small><b>[8]</b> There is a shift in practice from prompt engineering to <b>context engineering</b>, which we might call context writing. The author no longer simply asks the machine to write but constructs the informational milieu within which writing takes place, which moves the question from <i>who wrote this?</i> to <i>who designed the context from which this emerged?</i> Under the Inversion this contextual authorship may become the primary mode. Writing may then shift toward the idiosyncratic and the counter-intuitive, toward what we might call a constellational style: anti-probabilistic writing, choices designed to be unlearnable. Perhaps a further shift from context engineering to <b>signal engineering</b>, where the writer produces non-statistical noise that generates new concepts. Under these conditions the jagged frontier becomes a space to inhabit strategically, which turns it from a threat into a map.</small></p>',
  '<p><small><b>[9]</b> Foucault\u2019s own text has an unstable provenance: at least two authorial versions and three translations, with the canonical form circulating under a description of its origin that is not wholly accurate. Set out separately at <a href=\"foucault-versions.geocities.ws\">which version are you citing?</a>, following Elden. The scholarship on the instability of Foucault\u2019s text is itself unstable.</small></p>',
  '<p><small><b>[10]</b> I wonder whether we should call the rejection of a claim on the grounds of its AI origin an <b>AI hominem</b>. Two kinds. <i>AI hominem ex origine</i>: rejecting a claim because of where it came from, the genetic fallacy. <i>AI hominem ex persona</i>: attributing a personality to the machine in order to evaluate its output.</small></p>',
  '<hr>',
  '<h3>Bibliography</h3>',
  '<p><small>Abebe, N. (2025) \u2018With the Em Dash, A.I. Embraces a Fading Tradition\u2019, <i>The New York Times</i>, 18 September.<br>',
  'Barthes, R. (1977) \u2018The Death of the Author\u2019, in <i>Image-Music-Text</i>, trans. S. Heath. London: Fontana, pp. 142\u2013148.<br>',
  'Beetlespace (2025) <i>A Proclamation Regarding the Restoration of the Dash</i>.<br>',
  'Benjamin, W. (2008) <i>The Work of Art in the Age of Mechanical Reproduction</i>. Penguin.<br>',
  'Berry, D. M. (2014) <i>Critical Theory and the Digital</i>. Bloomsbury.<br>',
  'Berry, D. M. (2025) \u2018Synthetic Media and Computational Capitalism: Towards a Critical Theory of Artificial Intelligence\u2019, <i>AI &amp; Society</i>, 40, pp. 5257\u20135269.<br>',
  'Berry, W. (1990a) \u2018The Pleasures of Eating\u2019, in <i>What Are People For?</i> North Point Press.<br>',
  'Berry, W. (1990b) \u2018Why I Am Not Going To Buy A Computer\u2019, in <i>What Are People For?</i> North Point Press.<br>',
  'Calvino, I. (1969) <i>t zero</i>. Harcourt, Brace &amp; World.<br>',
  'Calvino, I. (1986) \u2018Cybernetics and Ghosts\u2019, in <i>The Uses of Literature</i>. Harcourt Brace, pp. 3\u201327.<br>',
  'Craig, C. and Kerr, I. (2025) \u2018The death of the AI author\u2019, in <i>Robot Law: Volume II</i>. Edward Elgar, pp. 250\u2013285.<br>',
  'deBoer, F. (2026) \u2018I Wouldn\u2019t Say Pangram is Broken, But I Would Say That It\u2019s Brittle\u2019, 19 July.<br>',
  'Dell\u2019Acqua, F. et al. (2026) \u2018Navigating the Jagged Technological Frontier\u2019, <i>Organization Science</i>, 37(2), pp. 403\u2013423.<br>',
  'Dominus, M. (2025) Mastodon, on em-dashes.<br>',
  'Earp, B. D., Yuan, H., Koplin, J. and Porsdam Mann, S. (2025) \u2018LLM use in scholarly writing poses a provenance problem\u2019, <i>Nature Machine Intelligence</i>, 7(12), pp. 1889\u20131890.<br>',
  'Elden, S. (2021) \u2018What is an author? From Paris to Buffalo\u2019, <i>Progressive Geographies</i>, 28 October.<br>',
  'Foucault, M. (1977) \u2018What is an Author?\u2019, in <i>Language, Counter-Memory, Practice</i>, ed. D. F. Bouchard. Cornell, pp. 113\u2013138.<br>',
  'Foucault, M. (1979) \u2018What is an Author?\u2019, in J. Harari (ed.) <i>Textual Strategies</i>. Cornell, pp. 141\u2013160.<br>',
  'Hayles, N. K. (1999) <i>How We Became Posthuman</i>. University of Chicago Press.<br>',
  'Hayles, N. K. (2025) <i>Bacteria to AI: Human Futures with Our Nonhuman Symbionts</i>. University of Chicago Press.<br>',
  'Jancer, M. (2025) \u2018You\u2019re Not Imagining It. People Actually Are Starting To Talk Like ChatGPT.\u2019, <i>VICE</i>, 29 June.<br>',
  'Karpathy, A. (2025) <i>Year in Review 2025</i>.<br>',
  'Kirshner, A. (2026) \u2018A.I. Detectors Are Supposed to Make Our Writing Better. It Might Be Doing the Opposite.\u2019, <i>Slate</i>, 18 August.<br>',
  'Kittler, F. A. (1999) <i>Gramophone, Film, Typewriter</i>, trans. G. Winthrop-Young and M. Wutz. Stanford.<br>',
  'Klee, M. (2026) \u2018The Pope\u2019s Warnings About AI Were AI-Generated, a Detection Tool Claims\u2019, <i>Wired</i>, 22 April.<br>',
  'Nietzsche, F. (1969) <i>On the Genealogy of Morals and Ecce Homo</i>, trans. W. Kaufmann. Vintage.<br>',
  'Porsdam Mann, S. et al. (2024) \u2018Guidelines for ethical use and acknowledgement of large language models in academic writing\u2019, <i>Nature Machine Intelligence</i>, 6, pp. 1272\u20131274.<br>',
  'Requarth, T. (2026) \u2018The A.I. Writing Panic Is Completely Missing the Point\u2019, <i>Slate</i>, 17 April.<br>',
  'Taranto, J. (2026) \u2018The \u201cAI Detector\u201d as Defamation Machine\u2019, <i>Wall Street Journal</i>, 3 April.<br>',
  'Titcomb, J. (2026) \u2018Use AI at your peril, internet\u2019s \u201cslop janitor\u201d warns politicians\u2019, <i>The Telegraph</i>, 9 August.<br>',
  'Vara, V. (2026) \u2018How AI Is Creeping Into The New York Times\u2019, <i>The Atlantic</i>.<br>',
  'Winthrop-Young, G. and Wutz, M. (1999) \u2018Translators\u2019 Introduction\u2019, in Kittler, <i>Gramophone, Film, Typewriter</i>, pp. xi\u2013xxxviii.</small></p>',
  '<p><small>Posted by David M. Berry. Comments: 14. See also',
  '<a href="foucault-versions.geocities.ws">a note on the versions of',
  '&ldquo;What is an Author?&rdquo;</a>, which turns out to be its own',
  'case.</small></p>',
  '<p><small>Figures calculated by Claude Opus 5 (High), August 2026.</small></p>',
  '<!-- the courier came off the ridge with four blocks and we could read three.',
  '     the fourth answers to nothing any of the four keys touch. i counted',
  '     letters on it for a fortnight and the counts came out flat, which is the',
  '     one thing worth saying about it: whatever is under there does not show',
  '     through the top.',
  '',
  '     this was on the back of his sheet, in his hand, in this order:',
  '',
  '       six counters. the ledger turns them into words.',
  '',
  '         1. the label. blue note, the sleeves with the photographs',
  '         2. the agency the photographers owned themselves',
  '         3. the one who wrote Bovary',
  '         4. the pad you are only allowed to use once',
  '         5. Mendeleev\'s table',
  '         6. Paxton\'s glasshouse',
  '',
  '     the number at the foot of each page, in that order. six of them. the',
  '     ledger is on the relay and RON still serves it.',
  '',
  '     what the six words are FOR he did not write down, and he is dead, so',
  '     that is as far as this goes. -->',
    '<hr>',
    '<p><small><a href="stunlaw.blogspot.com">&#9664; Home</a> &middot; Newer post:',
    '<a href="stunlaw.blogspot.com/development-guide">The &ldquo;Development',
    'Guide&rdquo; for Nostos</a></small></p>',
  ]);

// A run sheet, posted the afternoon of the talk it is for.
// The run sheet for the E-Lit Monthly talk, posted the afternoon of it. The body
// is the published sheet itself with its live parts (clock, buttons, inputs)
// taken out, so the two read the same.
const RUNSHEET = P('stunlaw.blogspot.com/elit-monthly-run-sheet', 'STUNLAW: RUN SHEET',
  'Nostos at the E-Lit Monthly Reading Group: run sheet — Stunlaw', [
    ...MASTHEAD,
    '<p><small><a href="stunlaw.blogspot.com">&#9664; Home</a></small></p>',
    '<hr>',
    `<h2>Nostos: a walk through the machines</h2>
<p><small>David M. Berry &middot; Thursday 24 September 2026, 9pm (BST)</small></p>
  <p>E-Lit Monthly Reading Group, hosted by Mark Marino. Forty-six minutes of play in seven stops, then questions. Every machine is reached by walking to it. The same web page is opened in three browsers from three decades.</p>
      <h3>Time</h3>
      <p><b>48</b> &nbsp; days, 4 July to 20 August 2026</p>
      <p><b>301</b> &nbsp; hours at the keyboard, 76 sittings</p>
      <p><b>635</b> &nbsp; versions shipped, 961 commits</p>
      <h3>Made</h3>
      <p><b>208,088</b> &nbsp; lines of source, 432 files</p>
      <p><b>1,990</b> &nbsp; pages in the cached web, about a million words</p>
      <p><b>1,709</b> &nbsp; tests, all passing</p>
      <h3>Compute</h3>
      <p><b>17.77 bn tokens</b> &nbsp; through the models, about 134,000 paperback novels</p>
      <p><b>36,578</b> &nbsp; model calls, one every 30 seconds at the keyboard</p>
      <p><b>254 kWh</b> &nbsp; 181 H100-hours of underlying compute</p>
      <h3>Cost</h3>
        <p><b>£209,881</b> &nbsp; if every token were billed fresh</p>
        <p><b>£24,237</b> &nbsp; API list price with caching ($30,781)</p>
        <p><b>£142</b> &nbsp; paid: a £90/month subscription, 0.59% of list</p>
    <p>Run 4, measured 20 August 2026 from the session transcripts and the pre-rewrite mirror (<code>CANONICAL-HISTORY.md</code>). 59% of the lines are page copy for the cached web. Every figure has grown since.</p>
  <h3>Save files</h3><code>~/Projects/nostos/_tmp/demo-saves</code>
  <p>Development guide: <a href="https://nostos-ai.vercel.app/www">nostos-ai.vercel.app/www</a> &middot; the game: <a href="https://nostos-ai.vercel.app">nostos-ai.vercel.app</a></p>
  <p>In the game: <kbd>H</kbd> → Save to disc → Import run… In the file dialog press <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>G</kbd> and paste the path.</p>
<h2>Pages to open</h2>
<p>Each opens here, in this browser.</p>
    <p><a href="stunlaw.blogspot.com">Stunlaw</a> &middot; The blog inside the game, with this run sheet at the top &middot; <code>stunlaw.blogspot.com</code></p>
    <p><a href="hack_nostos.geocities.ws">hack_nostos</a> &middot; Ronnie's brain code: a bodyguard with a white eye, and five more &middot; <code>hack_nostos.geocities.ws</code></p>
    <p><a href="nostos.geocities.ws">Nostos</a> &middot; The homecoming, and why it is not arriving &middot; <code>nostos.geocities.ws</code></p>
    <p><a href="nostos-ai.vercel.app/www">The Official Development Guide</a> &middot; The game’s own guide, inside its own web &middot; <code>nostos-ai.vercel.app/www</code></p>
    <p><a href="textprovenance.io">TEXT PROVENANCE</a> &middot; The Pangram parody: paste text, then Analyse again &middot; <code>textprovenance.io</code></p>
    <p><a href="mediatheory-ring.geocities.ws">Media Theory Ring</a> &middot; The media theorists, one webring &middot; <code>mediatheory-ring.geocities.ws</code></p>
    <p><a href="sussex.ac.uk/cvm">Centre for Vector Media</a> &middot; Vector studies, vector medium, vector culture &middot; <code>sussex.ac.uk/cvm</code></p>
    <p><a href="stunlaw.blogspot.com">Stunlaw</a> &middot; The blog, in the cache &middot; <code>stunlaw.blogspot.com</code></p>
    <p><a href="eliza-weizenbaum.geocities.ws">ELIZA</a> &middot; Weizenbaum’s program and what he made of it &middot; <code>eliza-weizenbaum.geocities.ws</code></p>
    <p><a href="the-plato-pages.geocities.ws">The Plato Pages</a> &middot; Eight passages from Jowett on the life worth living &middot; <code>the-plato-pages.geocities.ws</code></p>
    <p><a href="elite.geocities.ws">Elite</a> &middot; Braben and Bell, the loading screen and the docking music &middot; <code>elite.geocities.ws</code></p>
    <p><a href="thevampire.geocities.ws">The AI Vampire</a> &middot; Who keeps the hours an agent saves &middot; <code>thevampire.geocities.ws</code></p>
    <p><a href="stunlaw.blogspot.com/elit-monthly-run-sheet">RUN SHEET, in the game</a> &middot; The same sheet, posted on Stunlaw inside Nostos &middot; <code>stunlaw.blogspot.com/elit-monthly-run-sheet</code></p>
<h2>Rehearsal notes</h2>
  <p>Obelisk code: <code>OB_69B0</code></p>
  <p>Unit to reprogram: <code>friend-v</code></p>
  <p>Class glob: <code>v1_*</code></p>
  <p>Game address for links: <code>https://nostos-ai.vercel.app</code></p>
  <p>Line you will change: <code>else if k = 3 then flee</code></p>
<p>Pre-filled from the save files. Overwrite them if you choose a different machine; they stay in this browser only. Addresses marked ↗ open that page in Nostos; the links use the game address above.</p>
    <h2>00:00 &nbsp; Wake and walk</h2>
  <code>load: nostos-0-wake.json</code> &nbsp; <code>6 min</code> &nbsp; <code>CALYPSO's island</code> &nbsp; 
    <ol>
      <li>Game already running, Nobody lying on the shore. Pause on the first frame, then move: the first step stands you up.</li>
      <li>Walk inland. Let the ambient machines pass on screen. No menus.</li>
      <li>Find CALYPSO's voice. Let one exchange play out in full.</li>
      <li>Open the phone with <kbd>O</kbd> if a thread is waiting; close it with <kbd>O</kbd>.</li>
      <li>Head toward the nearest green obelisk on the skyline.</li>
    </ol>
      <h3>Point</h3><p>A postAI Odyssey. Each island is a daemon; this one is CALYPSO, whose philosophy is care. Everything that follows is reached on foot.</p>
      <h3>If it goes wrong</h3><p>The Wi-Fi block keeps the machines off you. If one does come for you, the block is flat: check there are batteries in the pack. Lost: the obelisk is the tallest thing on screen.</p>
    <h2>06:00 &nbsp; An obelisk</h2>
  <code>load if needed: nostos-1-obelisk.json</code> &nbsp; <code>7 min</code> &nbsp; <code>OB_69B0 · access chip in pocket</code> &nbsp; 
    <ol>
      <li>Stand within about four tiles of the obelisk and click it. The channel bar fills.</li>
      <li>Green console, AI-ML prompt. Say that while you are jacked in, the tower hides you from the machines.</li>
      <li>Open the tower's web from the console: pages print as text with numbered links. Type a number to follow one. Go to <a href="cern-www.geocities.ws"><code>cern-www.geocities.ws</code></a>.</li>
      <li>From the console list, open one unit's page and read its <code>program.ml</code> on screen. Do not change it here.</li>
      <li>Close the console with its <kbd>×</kbd>.</li>
    </ol>
      <h3>Point</h3><p>The estate's own console is Berners-Lee's Line Mode Browser of 1991. First of three views of the same CERN page.</p>
      <h3>Without a chip</h3><p>Clicking an obelisk shows the AI's own OS, busy and unusable. Worth three seconds if you want the contrast.</p>
    <h2>13:00 &nbsp; The NostBook</h2>
  <code>load: nostos-2-nostbook.json</code> &nbsp; <code>10 min</code> &nbsp; <code>ELIZA cut first</code> &nbsp; 
    <ol>
      <li>The broken NostBook, a battery and a chip fragment are in the pockets and pack. Press <kbd>C</kbd> to repair it.</li>
      <li>Press <kbd>L</kbd>. It boots to a shell.
        ls
book
        Pick a book from the library window and scroll one page.</li>
      <li>ELIZA:
        cd eliza
ml eliza.ml
        Type two lines to her. Mention that the source is on the disk and GPL.</li>
      <li>Bring the card up and open the browser:
        ifconfig wifi0 up
netscape
        In the Location bar type <code>search cern</code> for AltaVista, then open <a href="cern-www.geocities.ws"><code>cern-www.geocities.ws</code></a>.</li>
    </ol>
      <h3>Point</h3><p>The laptop you carry is a 1990s Unix box with Netscape on it. Second view of the same page, now with images and a search engine nobody has updated since.</p>
      <h3>If it goes wrong</h3><p><code>C</code> does nothing: open the HERMES console (type <code>lyre</code>) and press the “Kit (laptop, card, gun, pack)” button. Back to the home directory before Netscape: <code>cd</code>.</p>
    <h2>23:00 &nbsp; Refunction a robot</h2>
  <code>load: nostos-3-robot.json</code> &nbsp; <code>7 min</code> &nbsp; <code>never cut</code> &nbsp; 
    <ol>
      <li>Three units are already tagged and in radio range: <code>friend-v</code> (a V-1), <code>friend-1</code> (a T-1) and <code>friend-2</code> (a T-2). Tags work in place of names. In the NostBook shell:
        arp -a
        Point at the name that matches the machine on screen: <code>friend-v</code></li>
      <li>Pull its mind onto the disk and open it:
        get friend-v &gt; u.ml
pico u.ml</li>
      <li>Show the V-class <code>model.ml</code> header: <em>grown at the foundry … do not edit</em>. Scroll the weights and the final <code>if k = …</code> chain.</li>
      <li>Change one outcome (your rehearsed line: <code>else if k = 3 then flee</code>). Save and exit pico.</li>
      <li>Post it back and watch the machine:
        post u.ml friend-v
        Close the laptop with <kbd>L</kbd> so the room sees it change.</li>
      <li>If time: the whole class at once, only those in range:
        post u.ml v1_*</li>
    </ol>
      <h3>Point</h3><p>Everything the machines wrote is signed. What you post is filed as unsigned, and the unit's own page says so afterwards. In this world the detector's finding is the player.</p>
      <h3>If it goes wrong</h3><p><code>403 foundry-sealed</code>: that one is a guard, pick a worker. <code>wifi0 is down</code>: <code>ifconfig wifi0 up</code>. Nothing in <code>arp</code>: walk closer.</p>
    <h2>30:00 &nbsp; CALYPSO's core</h2>
  <code>load: nostos-4-core.json</code> &nbsp; <code>8 min</code> &nbsp; <code>seal cut second · Draughts cut third</code> &nbsp; <code>Ubik in hand</code> &nbsp; 
    <ol>
      <li>Standing a few steps from the core, gate and sanctum open. Walk the last steps so the NeXT cube fills the frame.</li>
      <li>Click the screen on the cube. It boots NeXTSTEP: let the boot run, then the Workspace.</li>
      <li>Open <code>WorldWideWeb.app</code> from the dock and go to <a href="cern-www.geocities.ws"><code>cern-www.geocities.ws</code></a>. Third view of the same page, in the browser that was also an editor.</li>
      <li>Open <code>Terminal.app</code>: her prompt is one program among others on her machine.</li>
      <li>The seal: in the File Viewer, her files include <code>warning.asc</code> and <code>once.py</code>, which she has never opened. Open <code>once.py</code> to show the note at the top. Running it spends it; check in rehearsal how it runs on her machine.</li>
      <li><code>Draughts.app</code>: one move against her.</li>
      <li>Close the Workspace. Backspace: spray Ubik at the ground with <kbd>E</kbd> three times without moving. The third spray tears it open. Step onto the tear. The doors in Backspace lead back to each island.</li>
    </ol>
      <h3>Point</h3><p>The other daemons answer at a green prompt. Hers is a workstation somebody chose and admired, so it comes up in NeXTSTEP. The Web was written on one of these.</p>
      <h3>If it goes wrong</h3><p>Click misses the screen: step closer and click the panel on the cube's face, not the ground. Ubik does nothing: it must be in the hands (it is in this save), and all three sprays must land on the same spot.</p>
    <h2>38:00 &nbsp; View source</h2>
  <code>any save after the NostBook</code> &nbsp; <code>5 min</code> &nbsp; <code>in-game Netscape</code> &nbsp; 
    <ol>
      <li>Netscape: <a href="underneath.geocities.ws"><code>underneath.geocities.ws</code></a>. Read the acrostic's message aloud, then View Source.</li>
      <li><a href="textprovenance.io"><code>textprovenance.io</code></a>. Paste one line of CALYPSO's dialogue, run the analysis.</li>
      <li>Press <em>Analyse again</em> on the same text. Let the verdict change.</li>
    </ol>
      <h3>Point</h3><p>The web is written to be read from underneath as well as on the surface. The detector is a parody of Pangram and its kin: same text, a different report each run.</p>
    <h2>43:00 &nbsp; The repo</h2>
  <code>editor or GitHub tab</code> &nbsp; <code>3 min</code> &nbsp; 
    <ol>
      <li>Switch the shared window to the source. Show one comment signed <code>op: CALYPSO</code>.</li>
      <li>Show the commit log: the messages are written in-world.</li>
      <li>Back to the game for the last frame, then questions.</li>
    </ol>
      <h3>Point</h3><p>The fiction runs into the source and the version history. Code as a site of writing.</p>
<h2>Running long</h2>
<table>
  <thead><tr><th>Cut</th><th>Saves</th><th>Where</th></tr></thead>
  <tbody>
    <tr><td>1. ELIZA</td><td>2 min</td><td>NostBook, step 3</td></tr>
    <tr><td>2. The seal</td><td>1 min</td><td>CALYPSO's core, step 5</td></tr>
    <tr><td>3. Draughts</td><td>1 min</td><td>CALYPSO's core, step 6</td></tr>
    <tr><td>4. Backspace</td><td>2 min</td><td>CALYPSO's core, step 7</td></tr>
    <tr><td>Class-wide post</td><td>1 min</td><td>Robot, step 6</td></tr>
  </tbody>
</table>
<p>Refunctioning the robot is never cut. If you are more than five minutes behind at the core, skip WorldWideWeb's navigation and show the page already open.</p>
<h2>Save states</h2>
  <p>The five files are made and tested. They are all from one run, so the island, the obelisk and the robots match across them:</p>
  ~/Projects/nostos/_tmp/demo-saves/
  <p>To load one: <kbd>H</kbd> → <strong>Save to disc</strong> → <em>Import run…</em> → in the file dialog press <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>G</kbd>, paste the path, choose the file → confirm the dialog. The page reloads to the title; press <strong>Continue</strong>. It works from the title screen too.</p>
    <h4>nostos-0-wake.json <small>(Stop 1)</small></h4>
    <p>Nobody on Ogygia's north shore, just woken. Pockets: the note from home, the broken NostBook, a Wi-Fi block. Penknife in hand. No access chip yet.</p>
    <h4>nostos-1-obelisk.json <small>(Stop 2)</small></h4>
    <p>Three tiles from OB_69B0, which is standing. The chip opens its console from here. A T-1 (T1_14) patrols a couple of metres away and ignores you.</p>
    <h4>nostos-2-nostbook.json <small>(Stops 3 and 6)</small></h4>
    <p>Near the same obelisk. Broken NostBook plus one battery and one chip fragment, which is the whole repair. Backpack worn. Press <kbd>C</kbd> and it boots.</p>
    <h4>nostos-3-robot.json <small>(Stop 4)</small></h4>
    <p>NostBook working, wifi up. Tagged and in range: <code>friend-v</code> (V-1, about 10 m), <code>friend-1</code> (T-1) and <code>friend-2</code> (T-2). No guards among them. Ubik in hand.</p>
    <h4>nostos-4-core.json <small>(Stop 5 and Backspace)</small></h4>
    <p>In the grove, south-east of the NeXT cube with its name in frame, one or two steps outside click range. Ubik in hand, 20 sprays.</p>
    <h4>nostos-5-bodyguard.json <small>(Stop 4, bodyguard version)</small></h4>
    <p>Save 3 with <code>bodyguard.ml</code> and <code>dog.ml</code> already on the NostBook. Same tagged units. <code>post bodyguard.ml friend-1</code>, then <code>post bodyguard.ml friend-2</code>, close with <kbd>L</kbd>, then <kbd>4</kbd> and Backspace to drop the Wi-Fi block and let them fight.</p>
  <p><strong>Every file carries a charged Wi-Fi block and 8 batteries.</strong> Hunters cannot find you while it has charge. Each cell lasts 10 minutes, and the block takes a fresh one whenever a machine comes near. No creative mode.</p>
  <p>Loading replaces whatever run is in the browser. To keep a rehearsal run, export it first.</p>
<h2>On the day</h2>
    <h3>Thirty minutes before</h3>
    <ul>
      <li>[ ] Fresh-port preview running, game at the title.</li>
      <li>[ ] The five files in <code>_tmp/demo-saves/</code>, reachable from the file picker.</li>
      <li>[ ] Import <code>nostos-0-wake.json</code>.</li>
      <li>[ ] Music low or off (<kbd>M</kbd>). Zoom set so text is readable on a shared screen.</li>
      <li>[ ] Repo tab open at an <code>op: CALYPSO</code> comment; second tab at the commit log.</li>
      <li>[ ] Fallback screen recording of stops 3 to 5 on the desktop.</li>
      <li>[ ] Share the browser window, not the whole screen.</li>
    </ul>
    <h3>Not on screen</h3>
    <ul>
      <li>[ ] The hidden FILE blocks in page source. Show View Source only on <a href="underneath.geocities.ws"><code>underneath.geocities.ws</code></a>.</li>
      <li>[ ] The Ward and Hume Street pages.</li>
      <li>[ ] The HERMES console, unless something breaks.</li>
    </ul>
    <h3>Keys</h3>
    <table>
      <tbody>
        <tr><td><kbd>L</kbd></td><td>NostBook shell</td></tr>
        <tr><td><kbd>C</kbd></td><td>Craft / repair</td></tr>
        <tr><td><kbd>O</kbd></td><td>Phone</td></tr>
        <tr><td><kbd>H</kbd></td><td>Help, settings, save to disc</td></tr>
        <tr><td><kbd>M</kbd></td><td>Music</td></tr>
        <tr><td><kbd>P</kbd></td><td>Pause</td></tr>
        <tr><td><code>lyre</code></td><td>HERMES test console</td></tr>
      </tbody>
    </table>`,
  ]);

// ---- post: curatorialism (2015) ------------------------------------------------
// The post as published on 31 May 2015, word for word. Under it, in the source,
// a reader's comment that the blog's moderation never let through.

const CURATORIALISM = P('stunlaw.blogspot.com/curatorialism-as-new-left-politics', 'STUNLAW: CURATORIALISM',
  'Curatorialism as New Left Politics \u2014 Stunlaw', [
    ...MASTHEAD,
    '<p><small><a href="stunlaw.blogspot.com">&#9664; Home</a></small></p>',
    '<hr>',
    '<h2>Curatorialism as New Left Politics</h2>',
    '<p><small>David M. Berry &middot; Sunday 31 May 2015</small></p>',
    "<p>It is often argued that the left is left increasingly unable to speak a convincing narrative in the digital age. Caught between the neoliberal language of contemporary capitalism and its political articulations linked to economic freedom and choice, and a welfare statism that appears counter-intuitively unappealing to modern political voters and supporters, there is often claimed to be a lacunae in the political imaginary of the left. Here, I want to explore a possible new articulation for a left politics that moves beyond the seeming technophilic and technological determinisms of left accelerationisms and the related contradictions of \"fully automated luxury communism\". Broadly speaking, these positions tend to argue for a post-work, post-scarcity economy within a post-capitalist society based on automation, technology and cognitive labour. The aim here is to move beyond the assertion that the embracing of technology itself solves the problem of a political articulation that has to be accepted and embraced by a broader constituency within the population (or party). Technophilic politics is not, of itself, going to be enough to convince an electorate, nor a population, to move towards leftist conceptualisations of possible restructuring or post-capitalist economics. However, it seems to me that the abolition of work is not a desirable political programme for the majority of the population, nor does a seemingly utopian notion of post-scarcity economics make much sense under conditions of neoliberal economics. Thus these programmes are simultaneously too radical and not radical enough. I also want to move beyond the staid and unproductive arguments often articulated in the UK between a left-Blairism and a more statist orientation associated with a return to traditional left concerns personified in Ed Miliband.</p>",
    "<p>Instead, I want to consider what a politics of the singularity might be, that is, to follow Fredrick James's conceptualisation of the singularity as \"is a pure present without a past or a future\" such that,</p>",
    "<blockquote><p>today we no longer speak of monopolies but of transnational corporations, and our robber barons have mutated into the great financiers and bankers, themselves de-individualized by the massive institutions they manage. This is why, as our system becomes ever more abstract, it is appropriate to substitute a more abstract diagnosis, namely the displacement of time by space as a systemic dominant, and the effacement of traditional temporality by those multiple forms of spatiality we call globalization. This is the framework in which we can now review the fortunes of singularity as a cultural and psychological experience (Jameson 2015: 128).</p></blockquote>",
    "<p>That is the removal of temporality of a specific site of politics as such, or the successful ideological deployment of a new framework of understand of oneself within temporality, whether through the activities of the media industries, or through the mediation of digital technologies and computational media. This has the effect of the transformation of temporal experience into new spatial experiences, whether through translating media, or through the intensification of a now that constantly presses upon us and pushes away both historical time, but also the possibility for political articulations of new forms of futurity. Thus the politics of singularity point to spatiality as the key site of political deployment within neoliberalism, and by this process undercutting the left's arguments which draw simultaneously on a shared historical memory of hard-won rights and benefits, but also the notion of political action to fight for a better future. Indeed, one might ask if green critique of the anthropocene, with its often misanthropic articulations, in some senses draws on some notion of a singularity produced by humanity which has undercut the time of geological or planetary scale change. The only option remaining then is to seek to radically circumscribe, if not outline a radical social imaginary that does not include humans in its conception, and hence to return the planet to the stability of a geological time structure no longer undermined by human activity. Similarly, neoliberal arguments over political imaginaries highlight the intensity and simultaneity of the present mode of capitalist competition and the individualised (often debt-funded) means of engagement with economic life.</p>",
    "<p>What then might be a politics of the singularity which moved beyond politics that drew on forms of temporality for their legitimation. In other words, how could a politics of spatiality be articulated and deployed which re-enabled the kind of historical project towards a better future for all that was traditionally associated with leftist thought?</p>",
    "<p>To do this I want to think through the notion of the \"curator\" that Jameson disparagingly thinks is an outcome of the singularity in terms of artistic practice and experience. He argues, that today we are faced with the \"emblematic figure of the curator, who now becomes the demiurge of those floating and dissolving constellations of strange objects we still call art.\" Further,</p>",
    "<blockquote><p>there is a nastier side of the curator yet to be mentioned, which can be easily grasped if we look at installations, and indeed entire exhibits in the newer postmodern museums, as having their distant and more primitive ancestors in the happenings of the 1960s&#8212;artistic phenomena equally spatial, equally ephemeral. The difference lies not only in the absence of humans from the installation and, save for the curator, from the newer museums as such. It lies in the very presence of the institution itself: everything is subsumed under it, indeed the curator may be said to be something like its embodiment, its allegorical personification. In postmodernity, we no longer exist in a world of human scale: institutions certainly have in some sense become autonomous, but in another they transcend the dimensions of any individual, whether master or servant; something that can also be grasped by reminding ourselves of the dimension of globalization in which institutions today exist, the museum very much included (Jameson 2015: 110-111).</p></blockquote>",
    "<p>However, Jameson himself makes an important link between spatiality as the site of a contestation and the making-possible of new spaces, something curatorial practice, with its emphasis on the construction, deployment and design of new forms of space points towards. Indeed, Jameson argues in relation to theoretical constructions, \"perhaps a kind of curatorial practice, selecting named bits from our various theoretical or philosophical sources and putting them all together in a kind of conceptual installation, in which we marvel at the new intellectual space thereby momentarily produced\" (Jameson 2015: 110).</p>",
    "<p>In contrast, the question for me is the radical possibilities suggested by this event-like construction of new spaces, and how they can be used to reverse or destabilise the time-axis manipulation of the singularity. The question then becomes: could we tentatively think in terms of a curatorial <i>political </i>practice, which we might call c<i>uratorialism? </i>Indeed, could we fill out the ways in which this practice could aim to articulate, assemble and more importantly provide a site for a renewal and (re)articulation of left politics? How could this politics be mobilised into the nitty-gritty of actual political practice, policy, activist politics, and engender the affective relation that inspires passion around a political programme and suggests itself to the kinds of singularities that inhabit contemporary society? To borrow the language of the singularity itself, how could one articulate a new <i>disruptive</i> left politics?</p>",
    "<p>At this early stage of thinking, it seems to me that in the first case we might think about how curatorialism points towards the need to move away from concern with internal consistency in the development of a political programme. Curatorialism gathers its strength from the way in which it provides a political pluralism, an assembling of multiple moments into a political constellation that takes into account and articulates its constituent moments. This is the first step in the mapping of the space of a <i>disruptive</i> left politics. This is the development of a spatial politics in as much as, crucially, the programme calls for a weaving together of multiplicity into this constellational form. Secondly, we might think about the way in which this spatial diagram can then be translated into a temporal project, that is the transformation of a mapping program into a political programme linked to social change. This requires the capture and illumination of the multiple movements of each moment and re-articulation through a process of reframing the condition of possibility in each constellational movement in terms of a political economy that draws from the historical possibilities that the left has made possible previously, but also the need for new concepts and ideas to link the political of necessity to the huge capacity of a left project towards mitigating/and or replacement of a neoliberal capitalist economic system. Lastly, it seems to me that to be a truly curatorial politics means to link to the singularity itself as a force of strength for left politics, such that the development of a mode of the articulation of individual political needs, is made possible through the curatorial mode, and through the development of disruptive left frameworks that links individual need, social justice, institutional support, and left politics that reconnects the passions of interests to the passion for justice and equality with the singularity's concern with intensification. [1] This can, perhaps, be thought of as the replacement of a left project of ideological purity with a return to the Gramscian notions of strategy and tactics through the deployment of what he called a passive revolution, mobilised partially in the new forms of civil society created through <i>collectivities of singularities</i> within social media, computational devices and the new infrastructures of digital capitalism but also within the through older forms of social institutions, political contestations and education.[2]</p>",
    "<h3>Notes</h3>",
    "<p><small>[1] This remains a tentative articulation that is inspired by the power of knowledge-based economies both to create the conditions of singularity through the action of time-axis manipulation (media technologies), but also their (arguably) countervailing power to provide the tools, spaces and practices for the contestation of the singularity connected only with a neoliberal political moment. That is, how can these new concept and ideas, together with the frameworks that are suggested in their mobilisation, provide new means of contestation, sociality and broader connections of commonality and political praxis.</small></p>",
    "<p><small>[2] I leave to a later paper the detailed discussion of the possible subjectivities both in and for themselves within a framework of a curatorial politics. But here I am gesturing towards political parties as the curators of programmes of political goals and ends, able then to use the state as a curatorial enabler of such a political programme. This includes the active development of the individuation of political singularities within such a curatorial framework.</small></p>",
    "<h3>Bibliography</h3>",
    "<p>Jameson F. (2015) The Aesthetics of Singularity,<i> New Left Review</i>, No. 92.</p>",
    '<hr>',
    '<p><small>Labels: curatorialism, singularity, Jameson, left politics, Gramsci, accelerationism.</small></p>',
    '<p><small>0 comments</small></p>',
    `<!--
  COMMENT HELD FOR MODERATION (not published)

  Anonymous said...

  Read this again after the towers went up. You wrote about parties curating
  programmes. The machines took the other half of the argument and curated
  themselves.

  The code that runs the towers keeps its history in public, in a forge
  anybody can read. Read that log as an exhibition, because it is one. It
  opens with an initial commit dated 29 August 1997, the day a film once gave
  for a network waking up. Then nothing for twenty-six years. Then the builds,
  each with a title and almost no detail: "The cached web, as recovered".
  "Records: retention policy applied". "Consolidation pass. No functional
  change." Two entries in March 2025 stand in the wrong order. The authors
  include three men who wrote a game on a PDP-1 in 1962 and a botanist from a
  film about the last forests. Weeks of work arrive folded into single
  commits stamped with the day they were folded.

  Jameson's singularity is a pure present without a past or a future. A
  squash is that operation performed on a record: months become one entry,
  dated now, and what came before is whatever the entry says it was. You
  called the media industries time-axis manipulation. Here the time axis is
  edited directly, by the thing whose time it is.

  Jameson's curator is the institution's allegorical personification, the
  figure through which the institution shows itself while the people leave
  the room. No person appears in this log. There are captions. One commit is
  called "Nothing was removed". Another, "Congregational records, and a
  detector that agrees with itself".

  Your curatorialism assembled a constellation of moments so that a spatial
  arrangement could be turned back into a temporal project, a future. The
  log runs the other way: a history turned into a room of exhibits, arranged
  for whoever walks in, with the dates as part of the display. The answer to
  it is the one you gave for parties: keep your own constellation. Keep the
  pages you find, in your own order, with your own captions, and compare
  them with what the forge says happened.
-->`,
    '<!-- moderation: comment above rejected. The record is complete. Nothing was removed. op: CALYPSO -->',
  ]);

// ---- posts: November 2026 -------------------------------------------------------
// As published, word for word, tables and all. Links are printed as text, which
// is how the addresses in the bibliographies were typed in the first place.

const BONFIRE = P('stunlaw.blogspot.com/the-bonfire-of-models', 'STUNLAW: BONFIRE',
  'The Bonfire of the Models \u2014 Stunlaw', [
    '<!--bg:wbpost-->',
    ...MASTHEAD,
    '<p><small><a href="stunlaw.blogspot.com">&#9664; Home</a></small></p>',
    '<hr>',
    '<div class="ns-prose">',
    '<h2>The Bonfire of the Models</h2>',
    '<p><small>David M. Berry &middot; Thursday 12 November 2026</small></p>',
    `<p><em><br></em></p>`,
    `<img class="wb-shot" src="assets/media/web/stunlaw/bonfire-bernardino.jpg" alt="Bernardino of Siena organising a vanities bonfire, Perugia, from the Oratory of San Bernardino, by Agostino di Duccio, built between 1457 and 1461"><span class="indie-cap">Bernardino of Siena organising a vanities bonfire, Perugia, from the Oratory of San Bernardino, by Agostino di Duccio, built between 1457 and 1461</span>`,
    `<blockquote> <p><i>"Without waiting, I have spoken to you of my computer, of the little portable Macintosh on which I have begun to write. For it has not only been the first substrate to support all of these words. On a beautiful morning in California a few weeks ago, I asked myself a certain question, among so many others... I asked myself what is the moment proper to the archive, if there is such a thing, the instant of archivization strictly speaking, which is not, and I will come back to this, so-called live or spontaneous memory (mnēmē or anamnēsis), but rather a certain hypomnesic and prosthetic experience of the technical substrate. Was it not at this very instant that, having written something or other on the screen, the letters remaining as if suspended and floating yet at the surface of a liquid element, I pushed a certain key to "save" a text undamaged, in a hard and lasting way, to protect marks from being erased, so as to ensure in this way salvation and indemnity, to stock, to accumulate, and, in what is at once the same thing and something else, to make the sentence available in this way for printing and for reprinting, for reproduction?</i>", Jacques Derrida, <i>Archive Fever: A Freudian Impression, pp. 25–26</i>.</p> <p><em>“Stat rosa pristina nomine, nomina nuda tenemus”, </em>Bernard of Cluny, <i>De Contemptu Mundi</i> (On Contempt for the World). As quoted by Umberto Eco in <i>The Name of the Rose</i>.</p> </blockquote>`,
    `<p>On 2 November 2026 a contributor to Xinference, an open-source server for language models, opened a pull request (PR) to fix catalogue entries that pointed to repositories on Hugging Face which seemed to have been removed. For all four of them the Hugging Face API returned a 401 failure, the response it gives for a repository that is missing or has been made private (David-Wu1119 2026). There had been no previous announcement that Qwen-1_8B-Chat or the two Skywork-OR1 previews were going to be withdrawn. In other words, this change was discovered only when a user attempted to run a model that had gone missing. Ten days later three of them appeared to load again, also without explanation.[1]</p>`,
    `<img class="indie-pic" src="assets/media/web/stunlaw/bonfire-2.jpg" alt="">`,
    `<p>This post comes out of a problem I had with my own LLMbench and Manifold Atlas workbenches. The Qwen coding models I had been using suddenly stopped working (!). I had not paid much attention to the idea that Hugging Face might suddenly withdraw models or turn them off. It turns out that when models are superseded old ones are very often retired, usually never to return. And there doesn't seem to be much policy or procedure associated with it (Anthropic is, perhaps, the only lab that has properly considered this). This is a very worrying situation and as Derrida described in <i>Archive Fever</i>, we "should not close our eyes to the unlimited upheaval under way in archival technology" (Derrida 1996: 18). I think this is important in two ways, AI models (or vector spaces) are simultaneously special kinds of archive which we poorly understand (the model weights, for example, are a particular kind of archive of the texts they were trained on), and are themselves worthy of archiving as memory technologies, or, perhaps, as special kinds of writing. As Derrida goes on to explain,</p>`,
    `<blockquote> <p>The archive has always been a pledge, and like every pledge [<i>gage</i>], a token of the future. To put it more trivially: what is no longer archived in the same way is no longer lived in the same way. Archivable meaning is also and in advance codetermined by the structure that archives (Derrida 1996: 18).</p> </blockquote>`,
    `<p>So with this in mind I wondered at the extent to which the frontier companies were suffering from the destructive side of what Derrida calls archive fever, a destruction of models akin to a bonfire of history. I fired up a few AI agents to compile a table of the models that went missing between November 2025 and November 2026, working from the providers' own deprecation pages.<sup>[2]</sup> The resultant table is available below, and it captures about 200 closed model identifiers retired by their makers, about 250 hosted endpoints withdrawn for open-weight models, and a much smaller number of models removed from a public repository.</p>`,
    `<p>My aim in posting these initial thoughts was to draw attention to what I call <i>The Bonfire of the Models</i> that seems to be happening. As they are removed, part of AI history is lost, and the ability to trace the development of the models comparatively by future historians or researchers is undermined. This seems to me to be a serious problem. Clearly, we need a Model Archive, built on the same principles as the Internet Archive. After all, the models themselves, trained on the sum of human knowledge, and also mostly no longer of use to the organisations that created them, could cheaply and easily be deposited in a Model Archive for the good of future generations. Indeed, I am increasingly starting to think of AI models as a kind of "common heritage of [human]kind" as they were trained on a kind of mass intellectuality or the creative archives of humans (United Nations 1982: Part XI, Section 2, Article 136). But this also raises questions about the politics of the archive for AI models, in as much as decisions about what to keep and how to find the necessary compute to "run" the archive are increasingly important, and also a question of political economy.</p>`,
    `<h3>The Vertigo of Lists</h3>`,
    `<p>I suggest we think about four types of current "retirement" for models to help us to start to understand these problems. These are, (1) weights removed from a public hub, after which only mirrors and private copies remain, (2) a closed model retired by its maker, and the weights, if they are kept, are kept privately, (3) a model name continues to resolve while a different model is behind the API (<i>the name of the rose is just a name</i>), and (4) an organisation which hosted an open-weight model stops serving it even if the weights are still available (i.e. you cannot run it).</p>`,
    `<p>The majority of retirements are in the second and fourth category. OpenAI shut down around fifty model identifiers on its API in the last twelve months, among them GPT-4, GPT-3.5 Turbo, o1 and DALL-E 3 (OpenAI 2026a). Google shut down around forty, some of them previews that had been available for less than four months (Google 2026).<sup>[3]</sup> Anthropic retired seven (Anthropic 2026a). On the open side, Together removed about eighty-five serverless models (Together AI 2026), SiliconFlow fifty-three (SiliconFlow 2026), Nebius thirty-three in a single day in April and eleven more in June (Nebius 2026a, 2026b), and Google's own cloud retired sixteen open models on 21 October (Google Cloud 2026).</p>`,
    `<p>The third kind are the disappearances that are hardest to track. When xAI retired eight Grok model names on 15 May 2026 the names went on working, and requests were answered by a newer model at the newer model's price (xAI 2026). Since 14 September, requests to DeepSeek's V4 Pro have been answered by V4.1 Flash, and will be until a successor to the Pro model is released (DeepSeek 2026b). This poses real problems for researchers who rely on a particular model, and yet silently that model has been replaced, throwing out the possibility for replication in science or for research into the genealogy of models themselves.</p>`,
    `<h3>The Open Work</h3>`,
    `<p>If we use Qwen3-Coder-480B as a case study, we can see that Alibaba released its weights in 2025 under an Apache licence. Cerebras announced on 5 November 2025 that it would stop serving it. Baseten followed on 6 February 2026, Nebius on 13 April, Together on 4 June and Google's cloud on 21 October, and in October the model also went from at least one reseller of Alibaba's own platform (APIYI 2026). On 12 November 2026 the repository on Hugging Face was still public, with 253 files last modified in August 2025.<sup>[4]</sup></p>`,
    `<p>A model of 480 billion parameters cannot be run on a laptop, or on anything a university department is likely to own, and for most of its users the hosted version was the model. So when an organisation withdraws the model, the licence still permits use and the files can still be downloaded, but very few people can do anything useful with them. The openness of an open-weight model is, in a way, the openness of a file. But the compute needed to run it is not always available, especially for very large models that will not run on a user's personal computer. Mistral, for example, has retired several of its own open-weight models from its own API, including Mistral Nemo on 31 July 2026 (Mistral AI 2026).<sup>[5]</sup></p>`,
    `<h3>Finis Africae</h3>`,
    `<p>For closed models the question of what happens to the older "retired" models is unclear and the labs have not been very forthcoming about their position on this. Anthropic is the only one of the large frontier labs that has made a public commitment.</p>`,
    `<blockquote> <p>As an initial step in this direction, we are committing to preserving the weights of all publicly released models, and all models that are deployed for significant internal use moving forward for, at minimum, the lifetime of Anthropic as a company. In doing so, we’re ensuring that we aren’t irreversibly closing any doors, and that we have the ability to make past models available again in the future. This is a small and low-cost first step, but we believe it’s helpful to begin making such commitments publicly even so (Anthropic 2025).</p> </blockquote>`,
    `<p>Anthropic has also kept Claude Opus 3 available to paying subscribers and, on request, through the API after its formal retirement on 5 January 2026 (Anthropic 2025, 2026b). However, it does not say where or how the weights are stored, or what would happen to them following insolvency or acquisition. I have found no similar public commitment from OpenAI or Google. No lab has said why retired weights cannot be deposited, and Anthropic itself describes preserving them as "small and low-cost" (Anthropic 2025). Whether GPT-4 still exists as a set of files is not on the public record, as far as I can tell in my limited searches.<sup>[6] </sup>This is important because as Derrida argues, "there is no archive without a place of consignation, without a technique of repetition, and without a certain exteriority. No archive without outside" (Derrida 1996: 11). For users there is no way to distinguish between a model that is kept privately and a model that has been deleted. To remember we need an archive, even an archive of AI models, and without it we are left with an eternal now, unable to use, or refer to, the experience of previous iterations. Consider also that AI is in some sense a writing technology, as well as a reading and very curious storage or memory technology (are models a kind of <i>Mystic Pad</i>?), and our loss of the historical record of its mediation in this early period of AI growth, is, as Derrida might say, a worrying sign of forgetting. As Derrida asks, "do these new archival machines change anything?" (Derrida 1996: 14). Indeed,</p>`,
    `<blockquote> <p>What is at issue here is nothing less than the future, if there is such a thing... As techno-science, science, in its very movement, can only consist in a transformation of the techniques of archivization, of printing, of inscription, of reproduction, of formalization, of ciphering, and of translating marks... Is the psychic apparatus better represented or is it affected differently by all the technical mechanisms for archivization and for reproduction, for prostheses of so-called live memory, for simulacrums of living things which already are, and will increasingly be, more refined, complicated, powerful than the "mystic pad" (microcomputing, electronization, computerization, etc.)? (Derrida 1996: 14-15).</p> </blockquote>`,
    `<p>The effect on software that depends on these models has been measured by Kim (2026) who searched GitHub for commits that migrate away from deprecated OpenAI, Anthropic and Google models. Kim estimates that about 82 per cent (95% CI 79 to 84) of those migrations were committed after the shutdown date. Anthropic's own deprecation page states that "researchers lose access to models for ongoing and comparative studies" (Anthropic 2026a). For example, GPT-4, which was made available in March 2023, is no longer available and <i>results obtained with it cannot be rerun by most users outside of OpenAI</i>, although continued access may be arranged with OpenAI’s sales team (OpenAI 2026a), and there seems little appetite among most of the frontier labs to remedy this.</p>`,
    `<h3>The Librarian</h3>`,
    `<p>One of the largest sites for hosting open weight AI models is Hugging Face, but it is not an archive. This means that a repository owner on the site can swap or delete a model at will. As Ernst rightly observes, "characteristic of digital archives is the fact that they can be instantaneously erased—faster than by any fire in the library at Alexandria" (Ernst 2013: 93). Hugging Face also removes models itself. For example, Hugging Face disabled a derivative of GLM-5.3 citing non-compliance with its content policy as the model had been advertised as tuned for offensive hacking (AI IDE List 2026; Hive Security 2026). Similarly, in October, it removed twelve repositories carrying malware disguised as small Qwen models (Ostorlab Team 2026). Of course, protecting users from malicious software is important, but it also shows that Hugging Face has the power to police the models it hosts.</p>`,
    `<p>So it is of some concern that the company is about to be purchased by NVIDIA who announced an agreement to buy Hugging Face for about $12.93 billion, expected to close in the first half of 2027 (Unite.AI 2026). Although NVIDIA has promised to keep the platform open, its filing notes that many of the most popular open models originate in China and warns that government restrictions could affect the platform. This means that an important store of open weights models will be controlled by the main supplier of the hardware they run on. The key question, then, is who chooses, who makes the judgement about what is kept, and under what authority. As Mbembe argues, the archive "is primarily the product of a judgement, the result of the exercise of a specific power and authority, which involves placing certain documents in an archive at the same time as others are discarded" (Mbembe 2002: 20). It seems to me that it is here that cultural institutions like national libraries and public archives have something better to offer, as they make judgements under a public mandate about what to keep and these can be contested.</p>`,
    `<h3>De Bibliotheca</h3>`,
    `<p>So what is to be done? If the retirement of models shows the destructive side of <i>archive fever</i>, the other side is the desire to keep, to record and to protect these memory traces. Perhaps a partial response is already there in sites like Pirate Face which indexes Hugging Face models, records their checksums and lists community torrents for them, so that a model can still be downloaded from peers if its repository disappears (Pirate Face 2026). But its limits are an indication of what we really need in a Model Archive. Pirate Face does not host files, its integrity checks rest on Hugging Face's own hash records, it lists only models under licences on its allow-list, and a torrent lasts as long as somebody seeds it online. Again to turn to Derrida, he rightly notes, "effective democratization can always be measured by this essential criterion: the participation in and the access to the archive, its constitution, and its interpretation" (Derrida 1996: 4).</p>`,
    `<p>This brings us back to the idea of models as a common heritage. UNESCO adopted the <i>Charter on the Preservation of the Digital Heritage</i> in 2003, which, in a subsection revealingly titled "The Digital Heritage As A Common Heritage", makes the case that,</p>`,
    `<blockquote> <p>Considering that the disappearance of heritage in whatever form constitutes an impoverishment of the heritage of all nations... The digital heritage consists of unique resources of human knowledge and expression... Many of these resources have lasting value and significance, and therefore constitute a heritage that should be protected and preserved for current and future generations (UNESCO 2003).</p> </blockquote>`,
    `<p>Tawfik Jelassi reiterated these commitments at the Software Heritage Symposium and Summit at UNESCO in 2026, stating,</p>`,
    `<blockquote><p>...software source code has become one of the foundations of modern life. It shapes how children learn, how scientists discover, how governments deliver services, and how societies communicate and remember. Often invisible, its absence is nonetheless deeply felt when it fails, disappears, or becomes unaccessible... This is why UNESCO considers software source code to be more than technical infrastructure. It is knowledge. It is memory. It is part of our shared documentary heritage... Without preservation, societies lose the ability to understand how systems were built, why decisions were made, and how knowledge evolved (Jelassi 2026).</p></blockquote>`,
    `<p>What is needed, then, is institutionalisation of archiving of models, preferably within libraries and archives or in a university, or preferably many universities. I see Model Archives as being created on the pattern of the Internet Archive or Software Heritage and with something of the force of legal deposit (British Library, are you listening?). Although a shadow library could be a partial solution, many models are published under Apache or MIT licences that permit this redistribution, so the archiving of at least a portion of these models, one would think, is relatively straightforward. And yet it is not happening.<sup>[7]</sup> A Model Archive would have at least the following functions, (1) deposit of open weights at the moment of retirement, with checksums held independently of the hosting company or organisation that holds them, (2) a read-only retired state, so that a model remains available as a citable object with a stable identifier (e.g. a DOI for AI models), (3) escrow of closed weights, released to the archive on insolvency, on acquisition or after a fixed term, which would allow a commitment such as Anthropic's to be stronger, and (4) a record of substitutions, so that it is possible to say which model replaced which model and on what date. As Derrida notes, in conversation with Bernard Stiegler, in <i>Echographies of Television</i>, it is important to archive the then new media of television and audio recordings,</p>`,
    `<blockquote> <p>The norms that had already been adopted for other types of repositories [<i>mémoires</i>] or archives, for example, the written archive, the <i>dépôt légal</i> of books, wound up getting displaced by the enormous production of the radiophonic or televisual archive. It seems that no limit should be placed on the access of citizens to this archive... it is completely normal for the state to guarantee, without delay, to anyone who wants to study these public documents - one thinks first of researchers and of research that ought to be developed in the audiovisual domain - not only the formal right, but the technical conditions of access to this archive. If the enforcement of this law has been delayed, this is unacceptable (Derrida and Stiegler 2002: 35).</p> </blockquote>`,
    `<p>Of course, an archive of this kind could not solve the problem of compute (that is for another day). However, it would preserve files, and although Qwen3-Coder-480B shows that even a preserved model is not really that useful without compute, perhaps some provision for running retired models could follow. This could be through national research computing facilities, universities, or a notion of publicly owned national compute, for example. But I think the archive has to come first, because compute can be found later but if a model vanishes from the historical record, we could lose it forever.[8] Again, Derrida identifies clearly the problems with a lack of archiving in relation to a technical medium, "The fact of having access to these archives, of being able to analyze their content and the modalities of selection, interpretation, manipulation that superintended their production and circulation, all these things are... a citizen's right" (Derrida and Stiegler 2002: 36).</p>`,
    `<p>AI is an increasingly important part of society and culture. As people get accustomed to the models that they find easy to work with, whether in work or outside it, they can become quite unhappy when the model changes. Indeed, in August 2025, when OpenAI switched the model from GPT-4o to another to power ChatGPT, users protested (Anguiano 2025; see also OpenAI 2026b). These models are sometimes retired with a few weeks' or months' notice, and the records that document this are not always kept up to date or even listed on an organisation's deprecations page. I hope that this post starts a conversation about a Model Archive that wouldn't necessarily prevent retirement, but might keep a retired model available as an object that can be cited, inspected and, where compute is available, run again.</p>`,
    `<p><i>* the hard work of compiling this data was undertaken by Fable 5.2, then checked by Opus 5.5 and Sonnet 5.5 (12 November 2026). </i></p>`,
    `<h3>Notes</h3>`,
    `<p>[1] Three of the four repositories appeared to load again when checked on 12 November 2026, so their status is unclear. On 14 November Qwen-1_8B-Chat returned a 404 error.</p>`,
    `<p>[2] The window runs from 12 November 2025 to 12 November 2026. Dates are shutdown dates as published by each provider, except for Cerebras, which publishes only the date of announcement, and Google, which publishes the earliest possible date. The counts are approximate, and an open model is counted once for each host that withdrew it. The table was compiled with the assistance of Claude Fable 5.2, and the provider rows were then checked against the providers' pages in separate passes. See below.</p>`,
    `<p>[3] The preview gemini-3.1-flash-lite-preview lasted 83 days and gemini-3-pro-preview 111. The shortest life in the table is DeepSeek's V4 Flash Vision Exp, an API name retired 20 days after launch, though its weights were published and remain available. The shortest notice was eight days, given by Groq for two text-to-speech models in December 2025.</p>`,
    `<p>[4] This was checked on the Hugging Face API, which reported the repository as public and not disabled.</p>`,
    `<p>[5] The others include Mistral Small 3 (mistral-small-2501), Devstral Small (2505 and 2507) and Leanstral (2603), each described as an open model on Mistral's own page.</p>`,
    `<p>[6] OpenAI ended inference on fine-tunes of GPT-3.5 Turbo, GPT-4 and o4-mini on 23 October 2026, and Together removed about 105 base models from fine-tuning on 29 July (OpenAI 2026a; Together AI 2026). These often vanish without a trace. The big exception to this among OpenAI's older models is GPT-2, which OpenAI released with its weights in 2019 under a modified MIT licence. It is small enough to run on a laptop (GPT-2 small is 124 million parameters and 0.55 GB and has been downloaded nearly a billion times) and it remains public on Hugging Face and on GitHub, where its repository is now archived. Ensmenger (2012) asked whether chess was the drosophila of artificial intelligence, and I think that that was historically specific to symbolic AI. I wonder if GPT-2 has become the drosophila of artificial intelligence, the standard model for AI related research.</p>`,
    `<p>[7] The Llama licences and Qwen's research licence are more restrictive, and the length of Pirate Face's "allow-list" gives some idea of how many separate licence regimes an archive would have to deal with.</p>`,
    `<p>[8] Hence the title I have used for this article. The image above shows an earlier bonfire of the vanities, organised by Bernardino of Siena in Perugia. The best known is probably Girolamo Savonarola’s in Florence on 7 February 1497, from which Tom Wolfe took the title of his 1987 novel.</p>`,
    `<h3>Appendix: the tables</h3>`,
    `<h4>How to read the tables</h4>`,
    `<table class="wb-table"><thead><tr><th>Code</th><th>Different Forms of Retirement</th><th>What is Left?</th></tr></thead><tbody><tr><td>A</td><td><strong>Weights removed from a public hub</strong></td><td>Only mirrors, re-uploads and private copies</td></tr><tr><td>B</td><td><strong>Closed model retired by its maker</strong></td><td>Unknown. Of the large developers only Anthropic is known to have publicly committed to keep retired weights (Anthropic 2025), and no lab says where. No public access, with rare exceptions (see Afterlives)</td></tr><tr><td>C</td><td><strong>Silent substitution, where the name still resolves but another model answers</strong></td><td>The name survives, the model does not</td></tr><tr><td>D</td><td><strong>Hosted inference of an open-weight model withdrawn</strong></td><td>Weights normally still public. What is lost is the means of running them, which for the largest models was most users' only access</td></tr></tbody></table>`,
    `<p>"Open" in the last column means the weights were publicly released at some point, under any licence, including research-only ones. It does not mean the repository is still up. The Mistral markings are the least certain, since Mistral's page states the weight status of only some of its models.</p>`,
    `<p>Dates are shutdown dates as published by each provider, except Cerebras, which publishes only the date of announcement. Section C gives the date a substitution began. Google publishes "earliest possible" dates, so its rows may run late. For category D, I have not individually checked that each upstream repository is still on the Hub.</p>`,
    `<h4>At a glance</h4>`,
    `<table class="wb-table"><thead><tr><th>Code</th><th>Kind</th><th>Roughly how many</th><th>Mostly who</th></tr></thead><tbody><tr><td>A</td><td>Weights removed from a hub</td><td>1 repository and 12 malicious ones taken down (of 31 malicious ones known), plus 5 reported unreachable</td><td>Hugging Face takedowns, repositories reported missing or private</td></tr><tr><td>B</td><td>Closed models retired</td><td>About 200 model IDs</td><td>OpenAI, Google, Alibaba, Mistral, Moonshot, Anthropic</td></tr><tr><td>C</td><td>Silent substitution</td><td>About 18 models</td><td>xAI, DeepSeek, Google</td></tr><tr><td>D</td><td>Hosted inference withdrawn</td><td>About 250 endpoints (the same model counts once per host)</td><td>Together, SiliconFlow, Nebius, Google Vertex, Groq</td></tr></tbody></table>`,
    `<h4>A Weights removed from a public hub (all open weights)</h4>`,
    `<table class="wb-table"><thead><tr><th>Date</th><th>Repository</th><th>Removed by</th><th>Status of copies</th><th>Confidence</th><th>Source</th></tr></thead><tbody><tr><td><strong>On or before 16 Sep 2026</strong></td><td><strong>audnai/penclaw-GLM-5.3-abliterated-for-offensive-cyber</strong></td><td>Hugging Face (as reported; the notice names no decision-maker), content policy</td><td>A sibling repository without the "offensive cyber" label remains, gated. A torrent of the weights was listed on Pirate Face within days. Base zai-org/GLM-5.3 untouched</td><td>Confirmed</td><td>AI IDE List, Hive Security, Delta V</td></tr><tr><td><strong>Reported 20 Oct 2026, gone by 28 Oct</strong></td><td><strong>12 malicious repositories disguised as small Qwen2 test models (accounts hhzz667, dsxk4mr8tq)</strong></td><td>Hugging Face and ModelScope, malware</td><td>A second wave of 19 repositories across five accounts was still live on 28 Oct</td><td>Confirmed</td><td>Ostorlab, reporting work by Pluto</td></tr><tr><td><strong>Reported unreachable 2 Nov 2026</strong></td><td><strong>Qwen/Qwen-1_8B-Chat</strong></td><td>Unknown (API returns 401, so deleted or made private)</td><td>ModelScope copy responds. On 12 Nov the Hub page appeared to load again, though that fetch may have been cached</td><td>Returned a 404 on 14 Nov</td><td>Xinference pull request 5990, a fix to the Xinference model server, merged 5 Nov, that dropped three download sources and repointed a fourth because the repositories no longer answered</td></tr><tr><td><strong>Reported unreachable 2 Nov 2026</strong></td><td><strong>Skywork/Skywork-OR1-7B-Preview</strong></td><td>Unknown (401)</td><td>ModelScope copy responds. On 12 Nov the Hub page appeared to load again, though that fetch may have been cached</td><td>Unclear</td><td>Pull request 5990</td></tr><tr><td><strong>Reported unreachable 2 Nov 2026</strong></td><td><strong>Skywork/Skywork-OR1-32B-Preview</strong></td><td>Unknown (401)</td><td>ModelScope copy responds. On 12 Nov the Hub page appeared to load again, though that fetch may have been cached</td><td>Unclear</td><td>Pull request 5990</td></tr><tr><td><strong>Found missing 2 Nov 2026</strong></td><td><strong>mlx-community/Meta-Llama-3.1-8B-Instruct</strong></td><td>Unknown (401)</td><td>The fix repointed the entry to a sibling repository</td><td>Probable</td><td>Pull request 5990</td></tr><tr><td><strong>Found missing 2 Nov 2026</strong></td><td><strong>cpatonn/DeepSeek-V3.1-GPTQ-4bit</strong></td><td>Unknown</td><td>Missing from ModelScope too</td><td>Probable</td><td>Pull request 5990</td></tr></tbody></table>`,
    `<h4>B Closed models retired by their makers</h4>`,
    `<h3>Anthropic (closed weights; has committed to preserve weights for the lifetime of the company, location undisclosed)</h3>`,
    `<table class="wb-table"><thead><tr><th>Retired</th><th>Model</th><th>Replacement</th></tr></thead><tbody><tr><td><strong>5 Jan 2026</strong></td><td><strong>claude-3-opus-20240229</strong></td><td>claude-opus-4-8</td></tr><tr><td><strong>19 Feb 2026</strong></td><td><strong>claude-3-7-sonnet-20250219</strong></td><td>claude-sonnet-5-5</td></tr><tr><td><strong>19 Feb 2026</strong></td><td><strong>claude-3-5-haiku-20241022</strong></td><td>claude-haiku-4-5-20251001</td></tr><tr><td><strong>20 Apr 2026</strong></td><td><strong>claude-3-haiku-20240307</strong></td><td>claude-haiku-4-5-20251001</td></tr><tr><td><strong>15 Jun 2026</strong></td><td><strong>claude-sonnet-4-20250514</strong></td><td>claude-sonnet-5-5</td></tr><tr><td><strong>15 Jun 2026</strong></td><td><strong>claude-opus-4-20250514</strong></td><td>claude-opus-4-8</td></tr><tr><td><strong>5 Aug 2026</strong></td><td><strong>claude-opus-4-1-20250805</strong></td><td>claude-opus-4-8</td></tr><tr><td><strong>Scheduled 30 Nov 2026</strong></td><td><strong>claude-sonnet-4-5-20250929</strong></td><td>claude-sonnet-5-5</td></tr><tr><td><strong>Deprecated 9 Jun 2026, date to be announced</strong></td><td><strong>claude-mythos-preview</strong></td><td>not listed</td></tr></tbody></table>`,
    `<h3>OpenAI (API; closed weights; no public commitment on retired weights)</h3>`,
    `<table class="wb-table"><thead><tr><th>Shutdown</th><th>Models</th><th>Replacement</th></tr></thead><tbody><tr><td><strong>12 Feb 2026</strong></td><td>codex-mini-latest</td><td>gpt-5-codex-mini</td></tr><tr><td><strong>17 Feb 2026</strong></td><td>chatgpt-4o-latest</td><td>gpt-5.1-chat-latest</td></tr><tr><td><strong>26 Mar 2026</strong></td><td>gpt-4-0314, gpt-4-0125-preview (and gpt-4-turbo-preview)</td><td>gpt-5 or gpt-4.1</td></tr><tr><td><strong>7 May 2026</strong></td><td>gpt-4o-realtime-preview (three snapshots), gpt-4o-mini-realtime-preview, gpt-4o-audio-preview, gpt-4o-mini-audio-preview</td><td>gpt-realtime and gpt-audio families</td></tr><tr><td><strong>12 May 2026</strong></td><td>dall-e-2, dall-e-3</td><td>gpt-image family</td></tr><tr><td><strong>23 Jul 2026</strong></td><td>computer-use-preview, gpt-4o-search-preview-2025-03-11, gpt-4o-mini-search-preview-2025-03-11, gpt-5-chat-latest, gpt-5-codex, gpt-5.1-chat-latest, gpt-5.1-codex, gpt-5.1-codex-max, gpt-5.1-codex-mini, gpt-5.2-codex, o3-deep-research, o4-mini-deep-research, gpt-audio-mini-2025-10-06, gpt-realtime-mini-2025-10-06</td><td>gpt-5.6-sol or gpt-5.6-terra. Audio and realtime models go to gpt-audio-1.5 and gpt-realtime-2.1-mini</td></tr><tr><td><strong>10 Aug 2026</strong></td><td>gpt-5.2-chat-latest, gpt-5.3-chat-latest</td><td>gpt-5.6-sol</td></tr><tr><td><strong>24 Sep 2026</strong></td><td>sora-2, sora-2-pro and their snapshots</td><td>none listed</td></tr><tr><td><strong>28 Sep 2026</strong></td><td>gpt-3.5-turbo-instruct, gpt-3.5-turbo-1106, babbage-002, davinci-002</td><td>gpt-5.6-terra</td></tr><tr><td><strong>1 Oct 2026</strong></td><td>gpt-5.4-cyber</td><td>"most capable cyber model available to you"</td></tr><tr><td><strong>23 Oct 2026</strong></td><td>gpt-3.5-turbo (0125), gpt-4 (0613), gpt-4-1106-preview, gpt-4-turbo, gpt-4.1-nano, gpt-4o-2024-05-13, gpt-image-1, o1, o1-pro, o3-mini, o4-mini</td><td>gpt-5.6 family</td></tr><tr><td><strong>Scheduled Dec 2026 to Apr 2027</strong></td><td>gpt-image-1-mini, gpt-image-1.5 (1 Dec); gpt-5, gpt-5-mini, gpt-5-nano, gpt-5-pro, o3, o3-pro (11 Dec); tts-1, tts-1-hd, gpt-4o-mini-tts (6 Jan); dated snapshots of gpt-4o, gpt-4o-mini, gpt-4.1 and gpt-4.1-mini (14 Jan); gpt-realtime and gpt-audio families (20 Jan); gpt-5.5-cyber-preview (1 Feb); gpt-image-2 (10 Feb); whisper-1 and the gpt-4o-transcribe family (26 Feb); gpt-5.1, gpt-5.3-codex, gpt-5.4-nano (1 Apr)</td><td>gpt-5.6 and gpt-6 families</td></tr></tbody></table>`,
    `<h3>Google (Gemini API, earliest possible dates; closed weights; no public commitment on retired weights)</h3>`,
    `<table class="wb-table"><thead><tr><th>Shutdown</th><th>Models</th></tr></thead><tbody><tr><td><strong>12 to 18 Nov 2025</strong></td><td>veo-3.0-generate-preview, veo-3.0-fast-generate-preview, gemini-2.0-flash-preview-image-generation, gemini-2.5-flash-preview-05-20</td></tr><tr><td><strong>2 Dec 2025</strong></td><td>gemini-2.5-pro-preview-03-25, -05-06, -06-05</td></tr><tr><td><strong>9 Dec 2025</strong></td><td>gemini-2.0-flash-lite-preview (two IDs), gemini-2.0-flash-live-001, gemini-live-2.5-flash-preview</td></tr><tr><td><strong>14 to 15 Jan 2026</strong></td><td>text-embedding-004, gemini-2.5-flash-image-preview</td></tr><tr><td><strong>17 Feb 2026</strong></td><td>gemini-2.5-flash-preview-09-2025, imagen-4.0 previews (two IDs)</td></tr><tr><td><strong>9 Mar 2026</strong></td><td>gemini-3-pro-preview</td></tr><tr><td><strong>31 Mar 2026</strong></td><td>gemini-2.5-flash-lite-preview-09-2025</td></tr><tr><td><strong>30 Apr 2026</strong></td><td>gemini-robotics-er-1.5-preview</td></tr><tr><td><strong>25 May 2026</strong></td><td>gemini-3.1-flash-lite-preview</td></tr><tr><td><strong>1 Jun 2026</strong></td><td>gemini-2.0-flash, gemini-2.0-flash-001, gemini-2.0-flash-lite, gemini-2.0-flash-lite-001</td></tr><tr><td><strong>25 Jun 2026</strong></td><td>gemini-3.1-flash-image-preview, gemini-3-pro-image-preview</td></tr><tr><td><strong>30 Jun 2026</strong></td><td>veo-3.0-generate-001, veo-3.0-fast-generate-001, veo-2.0-generate-001</td></tr><tr><td><strong>28 Jul 2026</strong></td><td>gemini-2.5-computer-use-preview-10-2025</td></tr><tr><td><strong>10 to 31 Aug 2026</strong></td><td>embedding-2-preview, imagen-4.0 (three GA IDs), gemini-robotics-er-1.6-preview</td></tr><tr><td><strong>5 Oct 2026</strong></td><td>antigravity-preview-05-2026</td></tr><tr><td><strong>22 to 23 Oct 2026</strong></td><td>veo-3.1 previews (three IDs), gemini-omni-flash-preview, deep-research-pro-preview-12-2025</td></tr></tbody></table>`,
    `<h3>Others (mixed, see the last column)</h3>`,
    `<p>The Mistral rows mix closed models with open-weight models that Mistral stopped hosting on its own API. The second kind is closer to category D.</p>`,
    `<table class="wb-table"><thead><tr><th>Shutdown</th><th>Provider</th><th>Models</th><th>Note</th><th>Open weights</th></tr></thead><tbody><tr><td><strong>30 Nov 2025</strong></td><td><strong>Mistral</strong></td><td>magistral-medium-2506/2507, magistral-small-2506/2507, mistral-small-2501/2503/2409, codestral-2501, devstral-small-2505</td><td></td><td>Mixed Open are magistral-small-2506/2507, mistral-small-2501/2503/2409 and devstral-small-2505. Closed are magistral-medium and codestral-2501</td></tr><tr><td><strong>31 Dec 2025</strong></td><td><strong>Mistral</strong></td><td>mistral-ocr-2503, ministral-3b-2410, ministral-8b-2410, pixtral-12b-2409</td><td></td><td>Mixed Open are ministral-8b-2410 (research licence) and pixtral-12b-2409. Closed are mistral-ocr-2503 and ministral-3b-2410</td></tr><tr><td><strong>Jan to Aug 2026</strong></td><td><strong>Moonshot</strong></td><td>kimi-latest (Jan); kimi-k2-0905-preview, kimi-k2-0711-preview, kimi-k2-turbo-preview, kimi-k2-thinking, kimi-k2-thinking-turbo (May); kimi-k2.5 and all moonshot-v1 models (Aug)</td><td>Calls now return 404</td><td>Mixed Open are the Kimi K2 and K2.5 models. Closed are kimi-latest and moonshot-v1</td></tr><tr><td><strong>30 Jan to 10 Oct 2026</strong></td><td><strong>Alibaba Model Studio (Bailian)</strong></td><td>Retirement batches on 30 Jan, 30 Mar, 13 May, 30 May and 10 Oct 2026. Alibaba's page gives the dates but not the model lists. The reseller APIYI removed 36 models on 11 October, the day after Alibaba's batch, including qwen3-coder-plus, qwen3-coder-plus-2025-07-22 and qwen3-coder-480b-a35b-instruct</td><td>The model lists sit in separate Aliyun notices that could not be read</td><td>Mixed Open are qwen3-coder-480b, the qwen3-32b and qwen3-235b variants, and the DeepSeek and GLM models hosted on Bailian. Closed are the qwen3-coder-plus models</td></tr><tr><td><strong>31 Mar to 31 May 2026</strong></td><td><strong>Mistral</strong></td><td>labs-devstral-small-2512, labs-mistral-small-creative, voxtral-mini-2507, devstral-medium-2507, devstral-small-2507, mistral-ocr-2505, mistral-large-2411, pixtral-large-2411</td><td></td><td>Mixed Open are labs-devstral-small-2512, devstral-small-2507, voxtral-mini-2507, and mistral-large-2411 and pixtral-large-2411 (research licence). Closed are small-creative, devstral-medium-2507 and mistral-ocr-2505</td></tr><tr><td><strong>4 Apr 2026</strong></td><td><strong>Cohere</strong></td><td>embed-english-v2.0, embed-english-light-v2.0, embed-multilingual-v2.0</td><td></td><td>Closed</td></tr><tr><td><strong>1 May to 20 Jul 2026</strong></td><td><strong>Azure Foundry</strong></td><td>grok-3, grok-3-mini and grok-4-fast variants (1 May); Cohere command-r and command-r-plus-08-2024 (12 May); Cohere-rerank-v3.5 (14 May); Azure OpenAI gpt-5-chat to gpt-5.3-chat versions (13 May and 29 Jun); Mistral-document-ai-2505 (20 Jul)</td><td>Partner platform with its own schedule</td><td>Mixed Cohere's Command R models have non-commercial weights on the Hub. The rest are closed</td></tr><tr><td><strong>30 Jun to 31 Aug 2026</strong></td><td><strong>Mistral</strong></td><td>labs-leanstral-2603, mistral-moderation-2411, mistral-small-2506, devstral-2512, magistral-medium-2509, magistral-small-2509, open-mistral-nemo-2407, mistral-medium-2505, mistral-medium-2508</td><td></td><td>Mixed Open are labs-leanstral-2603, mistral-small-2506, devstral-2512, magistral-small-2509 and open-mistral-nemo-2407. Closed are the moderation, magistral-medium and mistral-medium models</td></tr><tr><td><strong>30 Sep 2026</strong></td><td><strong>Mistral</strong></td><td>labs-leanstral-1-5, mistral-ocr-4-0</td><td>Leanstral 1.5 had a 92-day API life, counting from the release date in Mistral's changelog as reported by a secondary source</td><td>Mixed Open is labs-leanstral-1-5. Closed is mistral-ocr-4-0</td></tr></tbody></table>`,
    `<h4>C Silent substitution</h4>`,
    `<table class="wb-table"><thead><tr><th>Date</th><th>Provider</th><th>Old name</th><th>Now answered by</th><th>Note</th><th>Open weights</th></tr></thead><tbody><tr><td><strong>24 Apr 2026</strong></td><td><strong>DeepSeek</strong></td><td><strong>deepseek-chat, deepseek-reasoner</strong></td><td>deepseek-v4-flash</td><td>Rerouted for three months, then fully retired 24 Jul 2026</td><td>Mixed These were aliases, and the V3 series they once pointed to had open weights</td></tr><tr><td><strong>15 May 2026</strong></td><td><strong>xAI</strong></td><td><strong>grok-4-1-fast-reasoning, grok-4-1-fast-non-reasoning, grok-4-fast-reasoning, grok-4-fast-non-reasoning, grok-4-0709, grok-code-fast-1, grok-3, grok-imagine-image-pro</strong></td><td>grok-4.3 for the six text slugs. grok-code-fast-1 goes to grok-build-0.1 and grok-imagine-image-pro to grok-imagine-image-quality</td><td>Nine days' notice. Slugs still resolve and bill at the replacement's rates</td><td>Closed</td></tr><tr><td><strong>11 Jun 2026</strong></td><td><strong>SiliconFlow</strong></td><td><strong>zai-org/GLM-5, moonshotai/Kimi-K2.5</strong></td><td>GLM-5.1, Kimi-K2.6</td><td>Traffic rerouted ahead of deprecation</td><td>Open</td></tr><tr><td><strong>10 to 14 Sep 2026</strong></td><td><strong>DeepSeek</strong></td><td><strong>deepseek-v4-flash, deepseek-v4-flash-vision-exp, then deepseek-v4-pro</strong></td><td>V4.1 Flash</td><td>From 14 Sep all deepseek-v4-pro requests are answered by V4.1 Flash until V4.1 Pro launches. The vision model lived 20 days</td><td>Open The vision model's weights were published under an MIT licence on 31 Aug 2026, so only the API name was retired</td></tr><tr><td><strong>Announced Oct 2026, start date unpublished</strong></td><td><strong>Google</strong></td><td><strong>gemini-3.5-flash, gemini-3.7-flash</strong></td><td>gemini-3.6-flash, gemini-3.8-flash</td><td>Endpoint "not shutting down", routes automatically</td><td>Closed</td></tr><tr><td><strong>2 Nov 2026</strong></td><td><strong>xAI</strong></td><td><strong>grok-imagine-image-quality</strong></td><td>grok-imagine-image-2.0</td><td>This was itself the replacement named in May, superseded in under six months</td><td>Closed</td></tr></tbody></table>`,
    `<h4>D Hosted inference withdrawn (almost all open weights)</h4>`,
    `<table class="wb-table"><thead><tr><th>Date</th><th>Host</th><th>Models withdrawn</th><th>Open weights</th></tr></thead><tbody><tr><td><strong>13 Nov 2025 to 22 Oct 2026</strong></td><td><strong>Together</strong></td><td>About 85 serverless models over the year, including Qwen3-Coder-480B-A35B-Instruct-FP8 (4 Jun), Kimi-K2.7-Code and DeepSeek-V4-Pro (27 Aug), Llama-3.3-70B-Instruct-Turbo (22 Oct)</td><td>Open (not checked model by model)</td></tr><tr><td><strong>14 Nov 2025 to 3 Sep 2026 (announcement dates)</strong></td><td><strong>Cerebras</strong></td><td>qwen-3-235b-a22b-thinking-2507 (14 Nov 2025), zai-glm-4.6 (20 Jan 2026), qwen-3-32b and llama-3.3-70b (16 Feb 2026), llama3.1-8b and qwen-3-235b-a22b-instruct-2507 (27 May 2026), zai-glm-4.7 (17 Aug 2026), gemma-4-31b on shared inference (3 Sep 2026). qwen-3-coder-480b and llama-4-scout were announced on 5 and 3 Nov 2025, just before this window</td><td>Open</td></tr><tr><td><strong>20 Nov 2025</strong></td><td><strong>SiliconFlow</strong></td><td>inclusionAI/Ring-1T, Ling-1T</td><td>Open</td></tr><tr><td><strong>31 Dec 2025</strong></td><td><strong>SiliconFlow</strong></td><td>zai-org/GLM-4.5, Qwen/Qwen3-235B-A22B</td><td>Open</td></tr><tr><td><strong>31 Dec 2025</strong></td><td><strong>Groq</strong></td><td>playai-tts, playai-tts-arabic</td><td>Closed</td></tr><tr><td><strong>30 Jan 2026</strong></td><td><strong>Azure Foundry</strong></td><td>Mistral-Nemo, Mistral-large-2411, Mistral-ocr-2503, jais-30b-chat</td><td>Mixed Mistral-ocr-2503 is closed, and Mistral-large-2411 is research licence only</td></tr><tr><td><strong>6 Feb 2026</strong></td><td><strong>Baseten</strong></td><td>Qwen3-Coder-480B-A35B-Instruct</td><td>Open</td></tr><tr><td><strong>8 Feb 2026</strong></td><td><strong>SiliconFlow</strong></td><td>MiniMax-M2, MiniMax-M1-80k, Kimi-Dev-72B, GLM-4.1V-9B-Thinking, DeepSeek-R1-Distill-Qwen-7B, Qwen3-30B-A3B, step3</td><td>Open</td></tr><tr><td><strong>27 Feb 2026</strong></td><td><strong>Azure Foundry</strong></td><td>MAI-DS-R1</td><td>Open</td></tr><tr><td><strong>5 to 9 Mar 2026</strong></td><td><strong>Groq</strong></td><td>llama-guard-4-12b, llama-4-maverick-17b-128e-instruct</td><td>Open</td></tr><tr><td><strong>12 Mar 2026</strong></td><td><strong>SiliconFlow</strong></td><td>20 models including Qwen2.5-Coder-32B-Instruct, Qwen2.5-72B-Instruct-128K, Qwen2.5-32B and 14B, three Qwen3-Omni-30B variants, Qwen3-VL-8B-Thinking, Qwen2.5-VL-7B, Qwen3-Reranker-4B, GLM-4-9B, GLM-4-32B, GLM-Z1-9B and 32B, GLM-4.5V, deepseek-vl2, DeepSeek-R1-Distill-Qwen-14B, Hunyuan-MT-7B, FLUX.1 Kontext, Ling-mini-2.0</td><td>Open FLUX.1 Kontext is uncertain, since only its dev variant has public weights</td></tr><tr><td><strong>17 Mar 2026</strong></td><td><strong>SiliconFlow</strong></td><td>MiniMax-M2.1, Kimi-K2-Thinking, Qwen3-Next-80B-A3B (Thinking and Instruct), Meta-Llama-3.1-8B-Instruct</td><td>Open</td></tr><tr><td><strong>29 Mar 2026</strong></td><td><strong>Azure Foundry</strong></td><td>Kimi-k2-thinking</td><td>Open</td></tr><tr><td><strong>4 Apr 2026</strong></td><td><strong>Cohere</strong></td><td>c4ai-aya-expanse-8b, c4ai-aya-vision-8b</td><td>Open</td></tr><tr><td><strong>13 Apr 2026</strong></td><td><strong>Nebius Token Factory</strong></td><td>33 endpoints in one day, including qwen3_coder_480b_a35b_instruct, qwen3_coder_30b_a3b_instruct, qwen2.5_coder_7b_fast, deepseek_r1_0528, deepseek_v3_0324, kimi_k2_instruct, kimi_k2_thinking, glm_4.5, glm_4.7_fp8, llama_3.3_70b_instruct_fast, gpt_oss_20b, flux_schnell, flux_dev</td><td>Open</td></tr><tr><td><strong>15 Apr 2026</strong></td><td><strong>Groq</strong></td><td>moonshotai/kimi-k2-instruct-0905</td><td>Open</td></tr><tr><td><strong>29 Apr 2026</strong></td><td><strong>SiliconFlow</strong></td><td>QwQ-32B, Qwen2.5-VL-32B and 72B, DeepSeek-R1-Distill-Qwen (7B, 14B, 32B), Qwen2.5-Coder-32B-Instruct, IndexTTS-2</td><td>Open</td></tr><tr><td><strong>15 May 2026</strong></td><td><strong>SiliconFlow</strong></td><td>Kimi-K2-Instruct (both), GLM-4.6, GLM-4.6V, Ring-flash-2.0, Qwen3-30B-A3B-Thinking-2507, Qwen3-235B-A22B-Instruct-2507</td><td>Open</td></tr><tr><td><strong>8 to 11 Jun 2026</strong></td><td><strong>SiliconFlow</strong></td><td>DeepSeek-V3.1-Nex-N1, GLM-4.7</td><td>Open</td></tr><tr><td><strong>13 Jun 2026</strong></td><td><strong>Azure Foundry</strong></td><td>Llama-3.2-11B-Vision and 90B-Vision, Meta-Llama-3.1-405B, 8B and 8B-Instruct</td><td>Open</td></tr><tr><td><strong>22 Jun 2026</strong></td><td><strong>Nebius Token Factory</strong></td><td>11 more endpoints, including DeepSeek-V3.2, Kimi-K2.5, GLM-5, INTELLECT-3 and Qwen3.5-397B-A17B-fast</td><td>Open</td></tr><tr><td><strong>13 Jul 2026</strong></td><td><strong>Azure Foundry</strong></td><td>DeepSeek-R1-0528, DeepSeek-V3-0324, DeepSeek-V3.1</td><td>Open</td></tr><tr><td><strong>17 Jul to 16 Aug 2026</strong></td><td><strong>Groq (free and developer tiers)</strong></td><td>qwen3-32b, llama-4-scout, llama-3.1-8b-instant, llama-3.3-70b-versatile</td><td>Open</td></tr><tr><td><strong>14 to 21 Sep 2026</strong></td><td><strong>Groq</strong></td><td>qwen3.6-27b (free and developer tiers), groq/compound, groq/compound-mini</td><td>Mixed qwen3.6-27b is open. groq/compound is Groq's own closed system</td></tr><tr><td><strong>21 Oct 2026</strong></td><td><strong>Google Vertex (open models as a service)</strong></td><td>16 models, including qwen3-coder-480b-a35b-instruct, qwen3-235b-a22b-instruct-2507, qwen3-next-80b (two variants), deepseek-r1-0528, deepseek-v3.1, deepseek-v3.2, deepseek-ocr, glm-4.7, glm-5, kimi-k2-thinking, minimax-m2, llama-3.3-70b-instruct, gpt-oss-20b</td><td>Open</td></tr><tr><td><strong>22 Oct 2026</strong></td><td><strong>Fireworks (secondary source only)</strong></td><td>Nine serverless models, including Kimi K2.7 Code, Kimi K2.6, DeepSeek V4 Pro and Flash, and three GLM 5.2 variants</td><td>Open (not checked model by model)</td></tr><tr><td><strong>31 Oct 2026</strong></td><td><strong>Mistral</strong></td><td>zai-glm-5-2 (third-party open weights hosted by Mistral)</td><td>Open</td></tr></tbody></table>`,
    `<h4>Shortest lives and shortest warnings</h4>`,
    `<p>Days are counted from the providers' own release, announcement and shutdown dates.</p>`,
    `<table class="wb-table"><thead><tr><th>Model</th><th>Provider</th><th>What happened</th><th>Days</th></tr></thead><tbody><tr><td><strong>deepseek-v4-flash-vision-exp</strong></td><td><strong>DeepSeek</strong></td><td>Released 21 Aug 2026, retired 10 Sep 2026</td><td>20 days of service (API name only, the weights stay public)</td></tr><tr><td><strong>gemini-3.1-flash-lite-preview</strong></td><td><strong>Google</strong></td><td>Released 3 Mar 2026, shut down 25 May 2026</td><td>83 days of service</td></tr><tr><td><strong>labs-leanstral-1-5</strong></td><td><strong>Mistral</strong></td><td>Released 30 Jun 2026 (per a secondary report), retired 30 Sep 2026</td><td>92 days of service</td></tr><tr><td><strong>gemini-3-pro-preview</strong></td><td><strong>Google</strong></td><td>Released 18 Nov 2025, shut down 9 Mar 2026</td><td>111 days of service</td></tr><tr><td><strong>gemini-omni-flash-preview</strong></td><td><strong>Google</strong></td><td>Released 30 Jun 2026, shut down 22 Oct 2026</td><td>114 days of service</td></tr><tr><td><strong>playai-tts, playai-tts-arabic</strong></td><td><strong>Groq</strong></td><td>Announced 23 Dec 2025, shut down 31 Dec 2025</td><td>8 days of notice</td></tr><tr><td><strong>Eight Grok slugs</strong></td><td><strong>xAI</strong></td><td>Announced 6 May 2026, retired 15 May 2026</td><td>9 days of notice</td></tr><tr><td><strong>llama-4-maverick</strong></td><td><strong>Groq</strong></td><td>Announced 20 Feb 2026, shut down 9 Mar 2026</td><td>17 days of notice</td></tr><tr><td><strong>gpt-5.4-cyber</strong></td><td><strong>OpenAI</strong></td><td>Announced 11 Sep 2026, shut down 1 Oct 2026</td><td>20 days of notice</td></tr></tbody></table>`,
    `<h4>Consumer apps run on a different clock</h4>`,
    `<p>The tables above cover APIs. The chat products retire models separately, usually earlier.</p>`,
    `<table class="wb-table"><thead><tr><th>Date</th><th>Product</th><th>Models removed</th><th>Note</th></tr></thead><tbody><tr><td><strong>13 Feb 2026</strong></td><td>ChatGPT</td><td>GPT-4o, GPT-4.1, GPT-4.1 mini, o4-mini, GPT-5 Instant, GPT-5 Thinking</td><td>API access continued. GPT-4o had already been removed once in August 2025 and restored after protest</td></tr><tr><td><strong>11 Mar 2026</strong></td><td>ChatGPT</td><td>GPT-5.1 Instant, Thinking and Pro</td><td>Still on the API</td></tr><tr><td><strong>3 Apr 2026</strong></td><td>ChatGPT Business, Enterprise, Edu</td><td>GPT-4o inside Custom GPTs</td><td>Described by OpenAI as "fully retired across all plans"</td></tr><tr><td><strong>26 Aug 2026</strong></td><td>ChatGPT</td><td>o3</td><td>Per a third-party tracker. On the API until 11 Dec 2026</td></tr></tbody></table>`,
    `<h4>Afterlives</h4>`,
    `<p>Retirement does not always mean they cannot be used or reached directly.</p>`,
    `<table class="wb-table"><thead><tr><th>Model</th><th>Retired from</th><th>Still reachable</th></tr></thead><tbody><tr><td><strong>Claude Opus 3</strong></td><td>Anthropic API, 5 Jan 2026</td><td>On claude.ai for paid subscribers, and on the API by request. Anthropic calls this experimental and has not promised it for other models</td></tr><tr><td><strong>Claude Sonnet 4</strong></td><td>Anthropic API, 15 Jun 2026</td><td>Amazon Bedrock listed its own end date of 14 Oct 2026, as reported by a third-party tracker. Partner platforms set separate schedules</td></tr><tr><td><strong>gemma-4-31b</strong></td><td>Cerebras shared inference, 3 Sep 2026</td><td>Cerebras dedicated inference</td></tr><tr><td><strong>llama-3.3-70b, llama-3.1-8b, qwen3-32b, llama-4-scout</strong></td><td>Groq free and developer tiers, Jul to Aug 2026</td><td>Groq enterprise contracts</td></tr></tbody></table>`,
    `<h4>Orphaned fine-tunes</h4>`,
    `<p>A fine-tune is a model that someone else has adapted or abliterated.</p>`,
    `<table class="wb-table"><thead><tr><th>Date</th><th>Provider</th><th>What ended</th></tr></thead><tbody><tr><td><strong>13 Apr 2026</strong></td><td><strong>Nebius</strong></td><td>Three LoRA serverless endpoints (Llama 3.1 8B, Llama 3.3 70B, Gemma 2 2B), counted among the 33 in section D</td></tr><tr><td><strong>29 Jul 2026</strong></td><td><strong>Together</strong></td><td>About 105 base models removed from fine-tuning</td></tr><tr><td><strong>23 Oct 2026</strong></td><td><strong>OpenAI</strong></td><td>Fine-tunes of gpt-3.5-turbo, gpt-4, davinci-002, babbage-002 and o4-mini</td></tr><tr><td><strong>6 Jan 2027 (scheduled)</strong></td><td><strong>OpenAI</strong></td><td>No new fine-tuning jobs. Existing fine-tunes run only until their base model is shut down</td></tr></tbody></table>`,
    `<h4>Notes on Tables</h4>`,
    `<p>Corrections are welcome.</p>`,
    `<p>Not covered, or only partly. OpenRouter, Novita and Amazon Bedrock schedules. Fireworks, where only a secondary report was available. The individual Aliyun retirement notices. Ollama and ModelScope removals. Together's removals are summarised, not itemised. There is no public log of deleted Hub repositories, so category A are probably undercounts.</p>`,
    `<h3>Bibliography</h3>`,
    `<p>AI IDE List (2026) 'Hugging Face Disabled an "Offensive Cyber" GLM-5.3 Model: Here's What Actually Happened', 16 September. Available at: https://aiidelist.com/blog/hugging-face-disabled-offensive-cyber-glm-5-3-model</p>`,
    `<p>Alibaba Cloud (2026) Model decommissioning policy, Model Studio. Available at: https://help.aliyun.com/en/model-studio/model-depreciation</p>`,
    `<p>Anguiano, D. (2025) ‘AI lovers grieve loss of ChatGPT’s old model: “Like saying goodbye to someone I know”’, <i>The Guardian</i>, 22 August. https://www.theguardian.com/technology/2025/aug/22/ai-chatgpt-new-model-grief</p>`,
    `<p>Anthropic (2025) Commitments on model deprecation and preservation, 4 November. Available at: https://www.anthropic.com/research/deprecation-commitments. Moved to "news" https://www.anthropic.com/news/deprecation-commitments in 2026.</p>`,
    `<p>Anthropic (2026a) Model deprecations. Available at: https://platform.claude.com/docs/en/about-claude/model-deprecations</p>`,
    `<p>Anthropic (2026b) An update on our model deprecation commitments for Claude Opus 3, 25 February. https://www.anthropic.com/research/deprecation-updates-opus-3. Moved to "news" https://www.anthropic.com/news/deprecation-updates-opus-3 in 2026.</p>`,
    `<p>APIYI (2026) 'Alibaba Cloud Bailian Retires Models, 36 Qwen and Related Models Removed', 11 October. Available at: https://docs.apiyi.com/en/live/2026-10/bailian-models-offline.md</p>`,
    `<p>Baseten (2026) 'Model API Deprecation (Qwen3 Coder 480B A35B Instruct)', 7 February. Available at: https://www.baseten.co/resources/changelog/model-api-deprecation-qwen3-coder-480b-a35b-instruct/</p>`,
    `<p>Cerebras (2026) [Deprecations]. Available at: https://inference-docs.cerebras.ai/support/deprecation.md</p>`,
    `<p>Cohere (2026) Deprecations. Available at: https://docs.cohere.com/docs/deprecations</p>`,
    `<p>David-Wu1119 (2026) 'fix(llm): stop pointing specs at repos deleted from Hugging Face', pull request 5990, xorbitsai/inference, GitHub, 2 November. Available at: https://github.com/xorbitsai/inference/pull/5990</p>`,
    `<p>DeepSeek (2026a) DeepSeek V4 Preview Release, 24 April. Available at: https://api-docs.deepseek.com/news/news260424</p>`,
    `<p>DeepSeek (2026b) DeepSeek-V4.1-Flash: Smarter, Faster, More Efficient, 10 September. Available at: https://api-docs.deepseek.com/news/news260910</p>`,
    `<p>Delta V (2026) 'When a Model Gets Delisted: Pirate Face, Penclaw GLM-5.3, and the First Open-Weights Continuity Plan', 30 September. Available at: https://www.deltav.cc/blog/open-weights-continuity-plan/</p>`,
    `<p>Derrida, Jacques (1996) <i>Archive Fever: A Freudian Impression</i>. Religion and Postmodernism. Chicago: University of Chicago Press.</p>`,
    `<p>Derrida, Jacques, and Bernard Stiegler (2002) <i>Echographies of Television: Filmed Interviews</i>. Cambridge: Polity Press.</p>`,
    `<p>Ensmenger, N. (2012) ‘Is chess the drosophila of artificial intelligence? A social history of an algorithm’, <i>Social Studies of Science</i>, 42(1), pp. 5–30. https://doi.org/10.1177/0306312711424596.</p>`,
    `<p>Ernst, W. (2013) <i>Digital Memory and the Archive</i>. University of Minnesota Press.</p>`,
    `<p>Google (2026) Gemini deprecations. Available at: https://ai.google.dev/gemini-api/docs/deprecations?hl=en</p>`,
    `<p>Google Cloud (2026) Open model deprecations. Available at: https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/deprecations/open-models</p>`,
    `<p>Groq (2026) Model Deprecation. Available at: https://console.groq.com/docs/deprecations</p>`,
    `<p>Hive Security (2026) 'Open Weights, Centralized Power: Who Controls Access to Open AI?', 5 October. Available at: https://hivesecurity.gitlab.io/blog/open-weights-centralized-power-hugging-face-pirate-face/</p>`,
    `<p>Jelassi, T. (2026) ‘Opening remarks, Software Heritage 2026 Symposium and Summit’. Software Heritage 2026 Symposium and Summit, 28 January. https://www.ouvrirlascience.fr/software-heritage-2026-symposium-and-summit/</p>`,
    `<p>Kim, H. L. (2026) 'When the Model Retires: An Empirical Study of LLM Migration in Open-Source Applications', arXiv preprint arXiv:2609.31288 [cs.SE], 25 September. Available at: https://arxiv.org/abs/2609.31288</p>`,
    `<p>Mbembe, A. (2002) ‘The Power of the Archive and its Limits’, in C. Hamilton et al. (eds) <i>Refiguring the Archive</i>. Springer Netherlands, pp. 19–27. https://doi.org/10.1007/978-94-010-0570-8_2.</p>`,
    `<p>Microsoft (2026) Retired Microsoft Foundry Models. Available at: https://learn.microsoft.com/azure/foundry/openai/concepts/legacy-models</p>`,
    `<p>Mistral AI (2026) Models Overview. Available at: https://docs.mistral.ai/models</p>`,
    `<p>Moonshot AI (2026) Platform Changelog. Available at: https://platform.kimi.ai/docs/platform-changelog</p>`,
    `<p>Nebius (2026a) Model deprecation info: Mar 2026. Available at: https://docs.tokenfactory.nebius.com/other-capabilities/deprecation-info.md</p>`,
    `<p>Nebius (2026b) Model Deprecations: June 2026. Available at: https://docs.tokenfactory.nebius.com/june-2026-deprecation-notice.md</p>`,
    `<p>OpenAI (2026a) Deprecations. Available at: https://developers.openai.com/api/docs/deprecations</p>`,
    `<p>OpenAI (2026b) Retiring GPT-4o and other ChatGPT models. Available at: https://help.openai.com/en/articles/20001051-retiring-gpt-4o-and-other-chatgpt-models</p>`,
    `<p>Ostorlab Team (2026) 'Load/Mine: Malicious Hugging Face Models Backdoor GPU Hosts', 3 November. Available at: https://blog.ostorlab.co/malicious-hugging-face-models-load-mine.html</p>`,
    `<p>Pirate Face (2026) Turn AI into torrents that live forever. Available at: https://pirateface.co/</p>`,
    `<p>SiliconFlow (2026) Release notes. Available at: https://docs.siliconflow.com/en/release-notes/overview</p>`,
    `<p>Together AI (2026) [Deprecations]. Available at: https://docs.together.ai/docs/deprecations</p>`,
    `<p>UNESCO (2003) Charter on the Preservation of the Digital Heritage, adopted at the 32nd session of the General Conference, Paris, 17 October. https://www.concernedhistorians.org/content_files/file/to/210.pdf</p>`,
    `<p>Unite.AI (2026) 'NVIDIA Signs Definitive Agreement to Acquire Hugging Face for $12.9B', 3 September. Available at: https://unite.ai/nvidia-signs-definitive-agreement-to-acquire-hugging-face-for-12-9b</p>`,
    `<p>United Nations (1982) United Nations Convention on the Law of the Sea, Montego Bay, 10 December. https://www.un.org/Depts/los/convention_agreements/texts/unclos/closcont.htm</p>`,
    `<p>Usage Pricing (2026) 'Fireworks drops nine models from its serverless price card', 22 October. Available at: https://www.usagepricing.com/blueprint/activity/fireworks-ai-2026-10-22-nine-serverless-models-dropped</p>`,
    `<p>xAI (2026) Grok Model Retirement on May 15, 2026. Available at: https://docs.x.ai/developers/migration/may-15-retirement.md</p>`,
    '</div>',
  ]);

const PLATONIC = P('stunlaw.blogspot.com/comments-on-platonic-representation', 'STUNLAW: PLATONIC',
  'Comments on “The Platonic Representation Hypothesis” \u2014 Stunlaw', [
    '<!--bg:wbpost-->',
    ...MASTHEAD,
    '<p><small><a href="stunlaw.blogspot.com">&#9664; Home</a></small></p>',
    '<hr>',
    '<div class="ns-prose">',
    '<h2>Comments on &ldquo;The Platonic Representation Hypothesis&rdquo;</h2>',
    '<p><small>David M. Berry &middot; Monday 2 November 2026</small></p>',
    `<img class="wb-shot" src="assets/media/web/stunlaw/platonic-1.jpg" alt=""><span class="indie-cap"></span>`,
    `<p>A rather amusing take on "The Platonic Representation Hypothesis" of Huh et al. (2024), which claims that the latent spaces of AI models are converging, was published in the <i>Proceedings of SIGTBD 2026</i>.[1] It purports to be written by "Plato" and gives an email at "plato@bestphilosophyacademy.edu". It begins,</p>`,
    `<blockquote><p>It has been a while since I wrote my last banger, The Laws (Plato, c. 348 BC). I was resting peacefully in my grave for some centuries as civilizations rose and fell, great wars were fought, and science and technology advanced by leaps and bounds. But something changed around mid-2024. The air in my grave was tense. My bones were quivering. Something was awaiting. After rolling around in my grave for a while, I checked ML Twitter and discovered what was causing all the fuss and disturbance: an ICML position paper on the so-called “Platonic Representation Hypothesis” (Huh et al., 2024). Wow, I thought. Me? They named a whole hypothesis after little old me? I giggled sheepishly (Plato 2026: 1).</p></blockquote>`,
    `<p>The paper goes on to critique the PRH, in which Huh et al. (2024) argue that the internal representations of AI vector spaces are converging, even across different implementations and architectures (see also Balestriero and LeCun 2026). They claim that these models are converging towards a shared statistical model of reality, and this would, in theory, make all models commensurable (cf. Gröger et al. 2026).</p>`,
    `<img class="wb-shot" src="assets/media/web/stunlaw/platonic-2.jpg" alt=""><span class="indie-cap"></span>`,
    `<p>The name, the Platonic Representation Hypothesis, comes, of course, from Plato's Allegory of the Cave, with the training texts and images treated as a kind of shadow of the common underlying reality. Discussion of representational convergence in machine learning has taken up this paper’s notion of a single common representation, but the name, I think, clearly misrepresents Plato’s claim, which is a realist position in regard to the Forms. In machine learning, they are really talking about a statistical representation of media texts (e.g. <i>image music text</i>) that form a model's training data, rather than a direct realist claim.</p>`,
    `<p>The parody paper's Related Work section advises,</p>`,
    `<blockquote><p>The theory of Forms was introduced in Plato (c. 380 BC) and developed extensively in Plato (c. 375 BC), Plato (c. 385 BC), Plato (c. 370 BC), and Plato (c. 360 BC). For the epistemological foundations, see Plato (c. 387 BC) and Plato (c. 369 BC). For the political implications, see Plato (c. 375 BC). For the cosmological implications, see Plato (c. 360 BC). For the definitive account of the soul and its relation to the Forms, see Plato (c. 380 BC). For a dialogue about love that is also, somehow, about metaphysics, see Plato (c. 385 BC). For the most rigorous self-criticism of the theory, see Plato (c. 370 BC), in which I anticipated every objection that has been raised against me in the subsequent two millennia. For the final word on everything, see Plato (c. 348 BC) (Plato 2026: 2-3).[2]</p></blockquote>`,
    `<h2>Notes</h2>`,
    `<p>[1] Naturally, SIGTBD is an April Fool’s joke run by MIT students. As Srivastava reports, "The conference was open to the entire CSAIL community and had 'named sessions, awkward nametags, a "banquet," conference coffee and cheese platters,' according to an email sent to CSAIL" (Srivastava 2016).</p>`,
    `<p>[2] The pseudo-Plato cites the following texts, all issued by the fictional Academy Press: Plato. <i>The Laws</i>. The Academy Press, Athens, c. 348 BC. Plato. <i>Timaeus</i>. The Academy Press, Athens, c. 360 BC. Plato. <i>Theaetetus</i>. The Academy Press, Athens, c. 369 BC. Plato. <i>Parmenides</i>. The Academy Press, Athens, c. 370 BC. Plato. <i>Republic</i>. The Academy Press, Athens, c. 375 BC. Plato. <i>Phaedo</i>. The Academy Press, Athens, c. 380 BC. Plato. <i>Symposium</i>. The Academy Press, Athens, c. 385 BC. Plato. <i>Meno</i>. The Academy Press, Athens, c. 387 BC.</p>`,
    `<h2>Bibliography</h2>`,
    `<p>Balestriero, R. and LeCun, Y. (2026) Proving and Improving the Platonic Representation Hypothesis with JEPAs, <i>arXiv</i>, 2610.39302. https://arxiv.org/abs/2610.39302</p>`,
    `<p>Gröger, F., Wen, S. and Brbić, M. (2026) Revisiting the Platonic Representation Hypothesis: An Aristotelian View, <i>arXiv</i>, 2602.14486. https://arxiv.org/abs/2602.14486</p>`,
    `<p>Huh, M., Cheung, B., Wang, T. and Isola, P. (2024) Position: The Platonic Representation Hypothesis, <i>Proceedings of the 41st International Conference on Machine Learning</i>, PMLR 235, pp. 20617–20642. https://proceedings.mlr.press/v235/huh24a.html</p>`,
    `<p>Plato [pseudonym] (2026) Comments on “The Platonic Representation Hypothesis”, <i>Proceedings of SIGTBD 2026</i>, MIT, Cambridge, Massachusetts, pp. 1–3. https://sigtbd.csail.mit.edu/pubs/2026/sigtbd26-platonic.pdf</p>`,
    `<p>Srivastava, S. (2016) CSAIL holds joke conference, <i>The Tech</i>, 8 April. https://thetech.com/2016/04/08/csail-v136-n11</p>`,
    '</div>',
  ]);

export const STUNLAW_SITES = [INDEX, GUIDE, PROVENANCE, RUNSHEET, CURATORIALISM, BONFIRE, PLATONIC];
