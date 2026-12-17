# Format « Pubs » (une fonctionnalité, une vidéo)

A 20-second ad (9:16, 1080×1920, 30 fps, silent track) for **one feature of the app**, in the app's own look. The
styles were compared in the « Pubs Animart » artifact (https://claude.ai/artifact/6jTLM4fyRuHtLsqP4shhw6): style A
« Natif » chosen for our accounts (2026-11-20); style C (kinetic type) kept for paid ads later. Once the account
reaches the follower count that unlocks Instagram's trial reels, many variants of these ads get tested that way
(trial reels are shown to non-followers only).

## Why this is our main format (2026-12-11)

Our followers must be **people who could use and pay for the app** (people who go to museums and exhibitions), not
the widest audience: no watering the content down for views. So every video shows a feature as the answer to a
problem the viewer lived. The path in their head: « ah oui, ça m'arrive » → « grave, c'est relou » → « attends, ça
existe ? » → « je le veux » → « je m'inscris ». Only museum-goers recognise those problems: they are the ones who stay.

- **Let the viewer play** when the feature is a game: one cell of a grid, three candidates, a second to choose.
- **Ask for a keyword in the comments** (« Commente ORSAY… ») rather than only « waitlist en bio »: it makes people
  comment, and the link goes in a DM to people who asked for it.
- What to watch on each post: saves, comments with the keyword, waitlist signups; not the views.

**2026-12-13: PubSalle rejected** (« trop pub, mal fait, les gens skip ») : slogan boxes, the app rebuilt as a fake
phone and a red end card read as an ad in the first second. Two tests replace it:
1. `PubQuiz.tsx`: the video IS the game (3 rounds of a grid, big paintings, 3 s each, the answer full screen with
   what it teaches); the app shows only in one quiet line at the end.
2. A real screen recording of the app on an iPhone (to film: the simulator has no camera to scan).

**2026-12-13, PubQuiz V1 rejected too**, the other way round: silent, the grid concept never explained, no call to
action, and the clues too abstract (« Lisse comme une photo + Pas un visage »): nobody wants to answer. V2 (now in
`PubQuiz.tsx`, ~61 s): a host's voice (`src/episodes/PubQuiz.script.json`, `scripts/voice-gemini.py`), Kevin MacLeod's
*Investigations* as a suspense bed rising during each timer, ticks and a ding; the grid explained first (one cell lit
by its row and column, a painting scanned into it); clues spoken as plain sentences; a spoken call to action over the
filled grid (« lien en bio pour jouer en premier »). Export with its sound: `bash scripts/pub-export.sh PubQuiz --sound`.

**V2 rejected, V3 now** (« le début est vide, la voix fait IA, la musique est nulle et connue, les bruitages et
l'écriture font IA, reprends les trucs de l'app, le CTA est pas bon »): the opening is a Vox paper scene (Orsay's
nave, the app's Guide walking in, taped headline strips; then a gallery, the grid, the Guide looks with his loupe,
scans with his phone, the painting flies into the cell); the app's fonts (Inter, EB Garamond for titles) and the
app's own sounds (`public/sfx/app/`); a relaxed voice-note delivery (Gemini « Sadachbia », 4 voices tried); a lo-fi
bed (`public/music/lofi-upbeat.mp3`, CC BY: credit in the post; the user may swap it if the video works); the call to
action names the grids to collect in Paris's museums (counts from the app's test packs) and the waitlist in bio.

**V3 rejected, V4 now** (« je voulais pas Lorenzo, un autre personnage qui n'a rien à voir; le bruit de foule c'est
de la merde; toute l'animation est à changer; de la musique classique, piano, violon; dis Animarte »): the cast is
Manet's *Fifer* (an Orsay painting) cut out like a paper puppet (`public/art/fifre/`: the cut-out, the same cut-out
kept on the canvas box, and the canvas emptied of him); he steps out of his painting in the nave, hops down, then
scans a painting into the grid, and hops in beside the app's name at the end. No room tone, no steps. Bed: Chopin's
« Minute » waltz (`public/music/chopin-minute-waltz.mp3`; Vivaldi's *Spring* kept as a spare). The app's name is
spelled « Animarte » in the voice's `say`.

## The skeleton (every ad)

| time | role | on screen |
|---|---|---|
| 0–2 s | hook: a dare or a problem everyone lived, ≤ 6 words | white text boxes (the platforms' own style) over the feature's images |
| 2–5 s | the problem / what it is | one line |
| 5–15 s | the feature in action | the phone, the app's real screen rebuilt from `../Animart/src/theme`, one gesture at a time |
| 15–18 s | the result | what you get from it |
| 18–20 s | waitlist | « Animart » + one line + « Commente <MOT> pour … » (or « waitlist en bio ») |

## Rules

- **Only features that will be in the app at launch** (`../Animart/docs/MVP.md`), shown as they look in the app.
- Names on screen (a friends' ranking) are made up and say nothing about real people.
- No nudity in the paintings shown (Détails README).
- Text: white boxes, black bold Inter, never at the very top (platform UI).

## The series

| # | feature | hook | state |
|---|---|---|---|
| 1 | La grille du jour | « Je parie que tu fais pas 9/9. » | `PubGrille.tsx` |
| 2 | Le scan | « POV : tu lis plus jamais un cartel. » | prototype in the artifact |
| 3 | L'audio dans la poche | « L'audioguide à 6 €, c'est fini. » | to do |
| 4 | Les grilles au musée | « Au musée, tu passes devant les tableaux… comme ça. » The wall becomes the grid, the viewer plays « Regarde ailleurs × que des petits points », Seurat close up | `PubSalle.tsx` (pilot, 2026-12-11) |
| 5 | La course entre potes | « On s'est fait une course à Orsay. » | to do |
| 6 | Explorer et les rappels | « T'as encore raté une expo ? » | to do |
| 7 | Le photo dump de visite | « Ton photo dump de musée, avec tes potes. » | to do |

## Make one

One file per ad in this folder (copy `PubGrille.tsx`: `In` shows a block between two times, `Boxes` the text
boxes), registered in `compositions.tsx`. Then:

```bash
npx remotion still PubGrille out/s.png --frame=300 --scale=0.4   # look at frames
bash scripts/pub-export.sh PubGrille                             # → ~/Desktop/marketing_animart
```

The post's text is written by hand in `out/<slug>.post.md` (see `pub-grille.post.md` in the exports folder).

**V4 rejected, V5 now** (« j'aime pas l'animation, le texte cache le tableau révélé, les exemples sont pas bons »).
Of three proposals the user picked the gallery walk: a Louvre room in CSS 3D (red silk walls, gilt cornice and dado,
glass roof, parquet), one room per case, the three candidates hung one above the other on the end wall; the camera
walks in while the clues are read, stops for the timer, the wrong ones dim with their reason, the camera pushes
into the answer, which lands in the reveal's box. The reveal keeps the painting in its own box at the top: the camera
goes to each clue in it, circles it, ticks it; title and fact below. Grid « Mollien » (Louvre pack): Radeau de la
Méduse, Femmes d'Alger, Eylau; nude-heavy works of the grid (Liberté, Sardanapale, Scio) stay off screen.


### V6 (2026-12-13), « ça fait Claude / IA »
User: fonts, text boxes moving everywhere and sound effects still read as AI. Restyled with the craft + frontend-design rules: every text is a museum cartel (paper, square corners, EB Garamond 500) or plain set type; no Inter 900, pills, springs, tilts, glows, gradients or middle dots; things fade in over ~0.2 s and only the camera moves. End screen = a directory board with hairlines. Sounds cut to those tied to a visible event: the scan shutter, the timer ticks, the pencil circles.

### V7 (2026-12-13), picks from the canvas « Vidéo quiz Louvre : choix écran par écran »
Hook: phone held in front of the gallery shows the app grid (Room.tsx rebuilt). Rule: the phone zooms on the grid's clues, then scans the Crusaders with the Détails scan screen (CameraScreen, now exported from details/app.tsx), the case fills. Questions: clues painted in gold on the wall; all text gold lettering. Reveal: painting full screen, pencil circles + handwritten clue (Caveat). End: the phone's collection, 8 real grids from the app test pack (public/art/grids, nudes left as blurred cells) scrolling under a close-up, then Animart and the waitlist.

### V8 (2026-12-13): 44 s, 4 cases, loop
Tighter script (same facts), voice +6 %, 2 s timers, a pause after « tu le scannes… » so the scan reads. Case 4 (Jaffa, answer C) comes after the app ad and stays open: « A, B ou C ? Réponds en commentaire ». Rooms open by walking through a doorway (no fade to black); the last frame is the first (doorway before room 1) so the video loops.

### V9 (2026-12-13), V8 rejected (« on rush le truc », the doorway frame is odd, the sped-up voice is bad)
Back to V7 exactly (its voice take, pacing, fades through black). Added only: the bonus case after the app (« Et une case bonus, rien que pour toi… », spliced take 4, the most natural of five), answered in the comments, and a fade back to the first frame so the video loops. 69 s.

### PubQuiz V10 (2026-12-13)
V9 minus the bonus case: the video ends on the CTA and its loop (53.8 s). « Dis-moi en commentaire » under « T'as eu combien ? ».
Dead air cut without touching the voice's speed: each question starts with its room's walk (no silent corridor),
the answer comes 0.7 s after the timer (was 0.9) and the next room 0.5 s after it (was 0.7).

### PubQuiz V11 (2026-12-13)
The CTA moves between case 2 and case 3 (after case 3 people leave), shorter: « Complète toutes les autres cases… ».
The grid's cases still to find are ringed, then the collection, then the brand. New rule line (photo, « il se colle
dans ta grille »), and a last line « T'as eu combien ? Dis-moi en commentaire. » over the grid with the three cases;
the phone then goes back to the hand in room 1: the last frame is the first. 56 s.
The cta segment's `say` (written « Animarte ») must follow its text: an old `say` made Gemini read the old CTA.

### PubQuiz V12 (2026-12-13)
One voice take for the whole script (take 5): spliced lines sounded like another person (rule and CTA ~135 Hz vs
~105 Hz for the questions). Takes were compared on median pitch per line (librosa pyin) and checked with Whisper
medium. End line adds « Et abonne-toi : demain, nouvelle grille. » and loops 0.3 s after it. The viewfinder starts
on « prends-le », so the grid and its clues stay ~1 s longer.

### PubQuiz V13 (2026-12-13)
Smoother: the push into the answer 0.85 s (was 0.55), the room → painting cross-fade 0.35 s (was 0.15), the answer's
voice once the painting is there (reveal + 0.95), fades between rooms 0.5 s, the grid → viewfinder cross-fade, the
phone leaving in 0.8 s, the loop 0.9 s. On screen: « Indice 1 : … », « Indice 2 : … », and « Choisis le bon tableau »
replaces « Case n sur 3 » during the timer (on screen only, not voiced).

### PubQuiz V14 (2026-12-13)
During the CTA, a small gold hourglass (turned over, then its sand runs out) and « Case 3 dans N s » counted down to
the last case, on a dark label at the top that stays readable over the close-up: the video isn't over.

### PubCulture, first try (2026-12-14)
Episode 2 of the quiz series: a culture test in four levels (painter, century, story; no visual clues), same gallery
and gold lettering. Hook over a room already there at frame 0. App between levels 3 and 4 with « Niveau 4 dans N s ».
End: the four answers and « T'es allé jusqu'à quel niveau ? », then the loop. Wall images are 1400 px copies in
public/art/culture/ (the full-size scans alias on the 3D wall). Facts and sources: out/pub-culture.post.md.
Try 2: three levels (facile: Sacre; moyen: Diseuse; difficile: Noces de Cana), shorter answers and CTA, 50 s. The three
candidates share one wide frame on the wall (DR 0.56, cropped with object-position) so they read much larger.
Try 3: new clues built so each wrong one *seems* to fit for an ordinary viewer (Joconde / Sacre / Diseuse), one anecdote
per answer tied to a clue or the painter, and the reveal zooms on the detail the anecdote names (`focus`). 56 s.

PubCulture try 4 (2026-12-14): new look picked from 11 options (canvas « Test de culture : pistes de DA »): the app's look, Inter on black,
the clues in a top band, the three works as full-width bands, the answer's band opens to the whole screen. No 3D gallery, no gold.
The wrong ones' reasons stay ~1 s (push = reveal + 0.75). Frame 0 shows the title over the first level's works.

PubCulture try 5 (2026-12-15): Bodoni Moda lettering (F5; app screens keep Inter); voice Achird, spoken-style prompt, tempo 1.1
(the user found every Gemini voice's intonation "IA" and won't record their own; a faster natural pace helped). New clues, no dates:
1 histoire vraie × naufrage → Radeau (Jaffa, Barque de Dante); 2 plus grand tableau du Louvre × Bible → Cana (Sacre, Bergers d'Arcadie);
3 le peintre a tué un homme × quelqu'un se fait voler → Diseuse (Mort de la Vierge, Tricheur). Facts: Delacroix posed for the face-down
man (POP Joconde notice 01370010973, his Journal 11/04/1824); Cana taken from Venice 1797, never returned, faces the Mona Lisa (Wikipedia);
Caravaggio killed Ranuccio Tomassoni in 1606 (Wikipedia, exile). Avoided: Géricault's shaved head (Louvre: "on raconte"), Cana "cut in two
for transport" (disputed). CTA = the camera scans the Radeau, its screen opens (WorkUnlocked) and tells its story; the Radeau lines:
wreck July 1816 off Africa, 147 on the raft, 15 left after 13 days (Wikipedia).

PubCulture try 6 (2026-12-15): the rule is in the question itself (« Lequel de ces tableaux… et… ? »), the hook just « Test de culture
au Louvre : trois niveaux » (the user disliked an explained rule). At the reveal both clues' ✓/✗ show at once on every work with the answer,
held ~2 s, no « why » lines. The CTA is the Détails reels' ad (details/app.tsx Phone): a phone rises over the Noces de Cana, recognises it,
its story slides up, then « Rejoins la waitlist · lien en bio »; the user called the hand-built app screens "claqué".
Level 1 clues: histoire vraie × sur l'eau; level 2: plus de 9 m de large × Bible (decoys Sacre 979 cm, El Greco's Christ en croix 171 cm).

### PubCulture try 7 (2026-12-16): the skit opening
- The user chose the « premier date » hook; the guy and the girl are cut from Timothée Chalamet and Kylie Jenner but never named (the user: they only stand for « le mec et la meuf ») (their call, told the image-rights risk), in paper cut-outs like the reference reel they sent (instagram.com/share/FcYk9o4Bq).
- Cut-outs: frames of their David di Donatello red carpet (YouTube HmoTFL_ty3I, The Hollywood Fix), public/art/culture/celeb/.
- Backgrounds: « Louvre 2023-09.jpg » and « Intérieur de la Grande Galerie du Louvre.jpg », Wikimedia Commons, CC BY-SA 4.0: credit them in the post.
- The ad moved after level 3 (stats: −10 points at the mid ad); the end asks to share (« envoie-la à ton pote qui fait le malin au musée »).
- Episode 3's questions (episode 2's are posted): L1 « Un autoportrait » + « Le peintre s'est coupé l'oreille » (Van Gogh self-portrait 1887; Rembrandt Louvre 1639; Van Gogh's Bedroom), L2 « Il y a un miroir » + « Il y a de l'argent » (Metsys, Le Prêteur et sa femme; Titian, La Femme au miroir; La Tour, Le Tricheur), L3 « Peint par une femme » + « Une mère et son enfant » (Vigée Le Brun et sa fille 1786; Chardin, Le Bénédicité; Vigée Le Brun, Marie-Antoinette à la rose).
- Sources: en.wikipedia Vincent van Gogh (« more than 43 self-portraits… when he lacked models »); fr.wikipedia Le Prêteur et sa femme (« les regards des trois personnages », the third in the convex mirror); fr.wikipedia Élisabeth Vigée Le Brun (Colin Jones: the 1786 portrait with her daughter, first smile showing teeth, judged scandalous).

### PubCulture, skit gags and quiz duo (2026-12-16)
Props in `public/art/culture/props/` (Wikimedia Commons): beret « Black beret.jpg » (CC BY-SA 3.0), baguette « Bagietka.jpg » (CC BY-SA 3.0),
sunglasses « Black sun glasses.jpg » (CC BY-SA 4.0), Joséphine Baker « photo Henri Manuel » (public domain), Vigée Le Brun « Marie-Antoinette à la rose »
(public domain), Leonardo's presumed self-portrait (public domain), the pointing hand from « Marinus Willett » (Met, CC0). The quiz duo (he tapped a
wrong work during each timer) was dropped: it confused more than it helped; he comes back on the end screen in a dunce cap instead. Drawn mouths were tried and dropped (the user: they looked bad).

### PubCulture4 (2026-12-17): the animated opening
- No skit: the user wants the quiz itself to hook (the skit drew 2 follows for 1,127 viewers, the plain quiz 21 for 1,078).
- Opening on Vivaldi's Spring (a quaver = 0.3125 s): famous works flip in a paper frame on each quaver, « Teste ta culture G en art. »
  all there at frame 0, each word knocks when said; the three levels drop as a staircase, « la dernière » turns Pro red, a crown
  lands on « vrai pro »; the pills fly to the quiz's tracker; the rule on a demo level (Joconde / Radeau / Sacre) with the reveal's
  ✓/✗ chips; « T'as trois secondes » starts the clock; level 1's works push the demo out.
- Works from several museums, clues of several kinds. Sources checked 2026-12-17:
  1. New York × Van Gogh → La Nuit étoilée (MoMA); Tournesols (National Gallery, London); Washington Crossing the Delaware (Met).
     The « another failure » letter (to Bernard, Nov. 1889) doesn't name the painting: not used.
  2. Petits points × un dimanche → Seurat, Grande Jatte (Art Institute of Chicago, 1884–86, about two years); Signac, Femmes au
     puits (Orsay, pointillist); Renoir, Bal du moulin de la Galette (Orsay, a Sunday afternoon in Montmartre).
  3. Feuille d'or × volé par les nazis → Klimt, Adele Bloch-Bauer I (gold and silver leaf; seized 1938; Maria Altmann, her niece,
     won it back in 2006; bought by Lauder for a reported $135M, Neue Galerie); Le Baiser (gold, Belvedere since 1908); Vermeer,
     L'Astronome (seized from the Rothschilds by the ERR in 1940, returned after the war, Louvre).
- Images: Wikimedia Commons (public domain), 1400 px; the Grande Jatte at 3840 px so the zoom on « points » shows the dots.
- 2026-12-17, after the user's review: band crops reframed on each work's subject (Adele's and the Kiss's faces, Washington's boat);
  the app ad scans the Joconde (earlier episodes used the Noces de Cana); the end asks to send the video to someone who
  wouldn't pass the three levels (Instagram's send icon pressed), then follow. The end line re-voiced alone (`--splice end`,
  median pitch 154 Hz vs ~150 Hz for the rest).
