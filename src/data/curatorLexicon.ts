import { ConceptualPrinciple, ConceptualTheme } from '@/types/absurd';

export interface ThemeLexicon {
  nouns: string[];
  adjectives: string[];
  twists: string[];
  details: string[];
  materials: string[];
  statementOpeners: string[];
  statementClosers: string[];
}

export const THEME_LEXICON: Record<ConceptualTheme, ThemeLexicon> = {
  Bureaucracy: {
    nouns: ['Protocol', 'Compliance', 'Clause', 'Memorandum', 'Addendum', 'Archive'],
    adjectives: ['Redundant', 'Notarized', 'Immovable', 'Stagnant', 'Permanent', 'Unfiled'],
    twists: [
      'sealed inside poured industrial concrete to prevent unauthorized use',
      'carved from solid black veined marble so no clerk may lift it',
      'bound shut with heavy rusted cast-iron chains and padlocked rivets',
      'rendered inoperable by an embossed brass verification collar',
    ],
    details: [
      'stamped brass museum plate reading REG. 1938-A / 408',
      'faded ink inventory stamp across the lower housing',
      'curling strip of blank yellowed ledger paper clamped in tension',
      'numbered lead customs seal dangling from an eyelet',
    ],
    materials: [
      'honed black veined marble, oxidized spring steel, stamped brass plate',
      'weathered oak, poured aggregate concrete, rusted cast-iron chain',
      'enameled cast iron, archival rag paper, tarnished brass rivets',
    ],
    statementOpeners: [
      'By converting an instrument of mundane clerical speed into immobile mineral mass, the work turns routine procedure into physical impasse.',
      'Structured like a silent administrative decree, the sculpture preserves every outward mark of utility while systematically forbidding action.',
    ],
    statementClosers: [
      'Presented without narrative relief, it registers how institutions outlast the human urgency they were built to process.',
      'Its immaculate restraint exposes the quiet comedy of systems designed solely to certify their own permanence.',
    ],
  },
  Loneliness: {
    nouns: ['Monologue', 'Waiting Room', 'Echo', 'Solitude', 'Signal', 'Absence'],
    adjectives: ['Unanswered', 'Domestic', 'Silent', 'Muffled', 'Vacant', 'Stranded'],
    twists: [
      'half-submerged inside raw aggregate concrete with its line permanently severed',
      'bound tightly shut as if awaiting an occupant who cancelled long ago',
      'weighted down by rough granite blocks so its shelter refuses to depart',
    ],
    details: [
      'frayed braided black cotton cord looping toward an empty floor',
      'small tarnished brass bell muted with raw hemp twine',
      'hairline glaze cracks catching directional tungsten studio light',
    ],
    materials: [
      'matte molded bakelite, poured grey concrete, frayed cotton cord',
      'weathered oak timber, oxidized iron chain, tarnished brass bell',
      'waxed charcoal canvas, ash wood, rough-hewn granite, brass wire',
    ],
    statementOpeners: [
      'Constructed around the posture of an abandoned everyday gesture, this ready-made isolates the quiet friction of domestic solitude.',
      'Where communication hardware usually promises immediacy, its deliberate encasement converts contact into a dense geological pause.',
    ],
    statementClosers: [
      'The resulting silence feels neither dramatic nor sentimental—only stubbornly architectural.',
      'Viewed in museum stillness, the object becomes a monument to messages composed without a recipient.',
    ],
  },
  Procrastination: {
    nouns: ['Postponement', 'Draft', 'Pause', 'Suspension', 'Intermission', 'Delay'],
    adjectives: ['Deferred', 'Unfinished', 'Pending', 'Suspended', 'Arrested', 'Dormant'],
    twists: [
      'fitted with heavy carved limestone wings too dense to ever clear the floor',
      'clogged mid-cycle with tangled oxidized copper wire where sand should fall',
      'overgrown with slow preserved moss across the active work mechanism',
    ],
    details: [
      'blank archival strip curled neatly over the idle platen',
      'riveted brass calibration plate marking zero elapsed work',
      'tiny watchmaker gears wedged stationary inside clear glass',
    ],
    materials: [
      'weathered ash wood, dried sorghum straw, patinated bronze, carved limestone',
      'turned dark walnut, hand-blown glass, oxidized copper micro-wire, brass',
      'matte cast iron, preserved forest moss, dry lichen, archival paper',
    ],
    statementOpeners: [
      'By equipping a common labor tool with ceremonial flight anatomy cast in stone, ambition and inertia cancel each other in place.',
      'The sculpture stages postponement not as laziness, but as an elaborate engineering feat dedicated to standing still.',
    ],
    statementClosers: [
      'Every worn joint suggests readiness for motion that the piece’s own physical mass quietly vetoes.',
      'Its meticulous stillness transforms stalled intention into an artifact of patient delay.',
    ],
  },
  Acceleration: {
    nouns: ['Velocity', 'Overdrive', 'Torque', 'Momentum', 'Cadence', 'Friction'],
    adjectives: ['Immobilized', 'Compressed', 'Inert', 'Hyper-Dense', 'Grounded', 'Stalled'],
    twists: [
      'hybridized with heavy bronze-and-limestone wings that ground every impulse',
      'jammed inside a turned walnut chronometer choked with coiled copper',
      'suspended over fragile porcelain as if kinetic impact were paused mid-breath',
    ],
    details: [
      'microscopic brass gears locked rigidly in tangled wire mesh',
      'riveted serial plate stamped with calibration tolerance numbers',
      'fine radial stress crazing along the ceramic load point',
    ],
    materials: [
      'patinated bronze, weathered timber, dried straw, carved limestone',
      'oxidized cast iron, crazed glazed earthenware, turned walnut',
      'hand-blown borosilicate glass, tangled copper wire, brass gears',
    ],
    statementOpeners: [
      'In an era obsessed with frictionless speed, this hybrid object answers acceleration with blunt mineral gravity.',
      'The pairing forces symbols of flight and mechanical urgency into an unyielding deadweight standoff.',
    ],
    statementClosers: [
      'Caught between aerodynamic form and sculptural ballast, velocity turns back into sheer physical volume.',
      'What remains is a forensic portrait of haste forced to confront its own weight.',
    ],
  },
  'Digital Noise': {
    nouns: ['Static', 'Bandwidth', 'Interference', 'Latency', 'Packet', 'Crosstalk'],
    adjectives: ['Tangled', 'Analog', 'Saturated', 'Choked', 'Garbled', 'Oxidized'],
    twists: [
      'stuffed with densely tangled oxidized copper micro-wires instead of sand',
      'encased in concrete aggregate to silence its persistent carrier signal',
      'sprouting brittle botanical lichen across mechanical input keys',
    ],
    details: [
      'miniature tarnished watchmaker gears and glass lenses trapped inside',
      'frayed cloth-wrapped cable trailing off the chassis',
      'tiny brass index markings etched on oxidized collars',
    ],
    materials: [
      'turned walnut wood, hand-blown clear glass, oxidized copper wire, brass lenses',
      'molded bakelite, poured concrete, braided textile wire',
      'enameled cast iron, brass key bezels, dried lichen, copper filament',
    ],
    statementOpeners: [
      'Rather than visualizing data streams with light or screens, the piece translates cognitive static into knotted copper scrap.',
      'The chronometric vessel cannot measure a single second because its own transmission medium has knotted into solid obstruction.',
    ],
    statementClosers: [
      'It materializes background interference as something dusty, tactile, and impossible to mute.',
      'Noise ceases to feel immaterial once it visibly jams the neck of the glass.',
    ],
  },
  Overconsumption: {
    nouns: ['Surplus', 'Inventory', 'Appetite', 'Excess', 'Payload', 'Ballast'],
    adjectives: ['Industrial', 'Disproportionate', 'Hoarded', 'Monumental', 'Overweighted', 'Crushing'],
    twists: [
      'crushing downward in full cast-iron mass onto a single fragile teacup',
      'weighted across every rib by rough-hewn granite blocks too heavy to lift',
      'recast in heavy veined stone so a routine desk staple requires two hands',
    ],
    details: [
      'matching cream porcelain saucer bearing silent hairline stress fractures',
      'taut drawn brass wire binding each rough quarry stone',
      'stamped metallic batch tag indicating industrial production scale',
    ],
    materials: [
      'forged oxidized cast iron, hairline-crazed glazed porcelain, mineral patina',
      'Belgian black marble, rusted spring steel, stamped brass',
      'charcoal waxed canvas, ash wood, weathered granite blocks',
    ],
    statementOpeners: [
      'Through stark scale inversion, heavy industrial production is balanced precariously atop a vessel designed for polite domestic ritual.',
      'The piece measures excess not by abundance of parts, but by unbearable density concentrated onto one ordinary surface.',
    ],
    statementClosers: [
      'Its apparent calm relies entirely on a suspension of structural physics that viewers immediately feel in their own shoulders.',
      'Luxury, utility, and collapse share the same centerline.',
    ],
  },
  'Digital Surveillance': {
    nouns: ['Aperture', 'Telemetry', 'Witness', 'Archive', 'Record', 'Receiver'],
    adjectives: ['Optical', 'Entombed', 'Unblinking', 'Audited', 'Monitored', 'Acoustic'],
    twists: [
      'packed with miniature optical lenses and brass watch gears watching inward',
      'entombed in raw concrete so every dialed digit remains permanently exposed',
      'growing wild dry moss across the mechanical keys of public record',
    ],
    details: [
      'small ground-glass watch lenses refracting tangled copper filaments',
      'exposed brass rotary dial plates scarred by decades of finger wear',
      'curling blank archival strip protruding like an unprinted log',
    ],
    materials: [
      'turned dark walnut, borosilicate glass, miniature optical lenses, oxidized copper',
      'matte bakelite, poured Portland concrete, tarnished brass',
      'cast iron, brass key rings, preserved botanical moss, rag paper',
    ],
    statementOpeners: [
      'Replacing sleek camera housings with antique optics and rotary bakelite, the work frames modern tracking as an archaic fossil.',
      'Watchmaker lenses buried within tangled wire redirect the act of observation toward the interior clutter of the instrument itself.',
    ],
    statementClosers: [
      'The result looks less like science fiction than an excavated artifact from an overly curious century.',
      'Observation becomes heavy, dusty, and irreversibly physical.',
    ],
  },
  'Eco-Anxiety': {
    nouns: ['Reclamation', 'Thaw', 'Canopy', 'Sediment', 'Overgrowth', 'Erosion'],
    adjectives: ['Botanical', 'Reclaimed', 'Weathered', 'Mineral', 'Fossilized', 'Heavy'],
    twists: [
      'colonized by dense forest moss and pale lichen erupting between brass keys',
      'anchored down by five rough granite boulders hanging beneath a rain canopy',
      'grafted with stone-and-bronze wings scarred by rain-streaked verdigris',
    ],
    details: [
      'delicate dry lichen tendrils curling around circular keycaps',
      'taut brass wire harnesses gripping unpolished quarry stone',
      'verdigris oxidation blooming across bolted bronze wing brackets',
    ],
    materials: [
      'enameled cast iron, preserved forest moss, dry lichen, archival paper',
      'waxed heavy canvas, steam-bent ash wood, rough granite, brass wire',
      'weathered timber, patinated verdigris bronze, carved limestone, straw',
    ],
    statementOpeners: [
      'Botanical matter quietly overtakes an emblem of human documentation, compressing geological and secretarial timescales into one frame.',
      'Instead of shielding against weather, the shelter suspends raw quarry rock beneath its ribs like an unavoidable forecast.',
    ],
    statementClosers: [
      'Nothing burns or glows; ecological dread is stated solely through slow dampness, rust, and stone.',
      'Nature enters not as ornament, but as patient mechanical resistance.',
    ],
  },
  Nostalgia: {
    nouns: ['Heirloom', 'Relic', 'Patina', 'Keepsake', 'Afterimage', 'Inventory'],
    adjectives: ['Weathered', 'Crazed', 'Frayed', 'Tarnished', 'Venerable', 'Preserved'],
    twists: [
      'cast half-way into raw concrete as though memory itself had hardened',
      'chain-wrapped like a family heirloom nobody dares unfold again',
      'fostered with dried woodland moss over mid-century clerical brass',
    ],
    details: [
      'frayed cotton receiver cord resting beside its concrete socket',
      'tiny tarnished brass bell tied cleanly to the lower frame',
      'yellowed archival paper curled like an unfinished personal letter',
    ],
    materials: [
      'vintage matte bakelite, raw aggregate concrete, braided cotton cord',
      'aged oak slats, tubular steel, oxidized cast iron, brass bell',
      'cast iron, tarnished brass rings, preserved moss, aged paper',
    ],
    statementOpeners: [
      'By preserving mid-century hardware in cold mineral or iron restraint, the sculpture treats nostalgia as something surprisingly heavy to carry.',
      'Each scratch, craze line, and oxidized rivet refuses gloss, insisting on the physical wear of things once touched daily.',
    ],
    statementClosers: [
      'Memory here is not soft-focus sentiment—it is stubborn material endurance.',
      'What feels familiar becomes faintly uncanny simply by refusing to work.',
    ],
  },
  Perfectionism: {
    nouns: ['Calibration', 'Tolerance', 'Symmetry', 'Plumb Line', 'Standard', 'Margin'],
    adjectives: ['Immaculate', 'Fragile', 'Over-Engineered', 'Severe', 'Hairline', 'Exact'],
    twists: [
      'balanced dead-center atop an unblemished earthenware cup with zero margin for error',
      'machined out of solid Belgian black marble to eliminate playful flex',
      'calibrated with antique watch gears suspended in tangled static',
    ],
    details: [
      'precision stamped brass registration strip bolted flush to marble',
      'hairline crazing visible beneath the cast-iron load face',
      'microscopic watchmaker brass wheels locked in symmetric glass',
    ],
    materials: [
      'oxidized forged cast iron, hairline-crazed glazed porcelain, stone dust',
      'honed black veined marble, weathered spring steel, stamped brass',
      'dark walnut, blown borosilicate glass, copper micro-wire, brass gears',
    ],
    statementOpeners: [
      'Perfectionism is staged as an impossible vertical equilibrium where total industrial rigidity depends on fragile domestic poise.',
      'Replacing stamped sheet metal with solid veined marble turns a desk chore into solemn neoclassical precision.',
    ],
    statementClosers: [
      'The tiniest vibration would shatter the premise—precisely the anxiety the composition holds in check.',
      'Order achieves monumentality only by sacrificing every trace of ease.',
    ],
  },
  'Fragility of Being': {
    nouns: ['Equilibrium', 'Threshold', 'Fissure', 'Suspension', 'Cantilever', 'Poise'],
    adjectives: ['Precarious', 'Hairline', 'Suspended', 'Vulnerable', 'Load-Bearing', 'Delicate'],
    twists: [
      'resting immense blacksmith mass upon a single thin earthenware rim',
      'suspending dense quarry stones on hairline brass filaments from fabric ribs',
      'binding an ordinary folding seat as if stillness required heavy shackles',
    ],
    details: [
      'faint glaze fracture lines running down the supporting porcelain wall',
      'delicate brass bell hanging from raw hemp string beneath iron chains',
      'hand-twisted wire eyelets biting lightly into granite corners',
    ],
    materials: [
      'oxidized cast iron, crazed cream porcelain, glazed stoneware saucer',
      'waxed dark canvas, ash wood, rough granite, fine drawn brass wire',
      'weathered oak, tubular steel, rusted iron chain, tarnished brass bell',
    ],
    statementOpeners: [
      'This ready-made isolates the brief instant before collapse and stretches it indefinitely across the gallery floor.',
      'Heavy iron and thin porcelain negotiate survival without glue, concealment, or theatrical special effects.',
    ],
    statementClosers: [
      'The viewer’s awareness of gravity does half the sculptural work.',
      'Endurance appears miraculous precisely because its materials look unedited and worn.',
    ],
  },
  'Digital Isolation': {
    nouns: ['Quarantine', 'Dead Line', 'Enclosure', 'Signal Loss', 'Mute', 'Buffer'],
    adjectives: ['Severed', 'Encased', 'Unreachable', 'Blocked', 'Silent', 'Offline'],
    twists: [
      'cast directly inside a brutal raw concrete block with only the dial exposed',
      'choked inside blown glass bulbs packed with tangled offline copper wire',
      'muffled beneath forest lichen overtaking every mechanical letter key',
    ],
    details: [
      'unplugged frayed cloth cord coiled calmly beside the concrete mass',
      'tiny unmoving brass gears nested inside tangled copper wire',
      'blank curling strip left untouched in the carriage',
    ],
    materials: [
      'matte black bakelite, poured aggregate concrete, braided cotton cord',
      'turned walnut, clear glass, oxidized copper filament, brass',
      'cast iron, dried botanical moss, brass keycaps, archival paper',
    ],
    statementOpeners: [
      'A quintessential device of instant human reach is literally bricked into poured mineral aggregate.',
      'By translating digital disconnection into heavy masonry and severed wire, solitude regains unmistakable physical contours.',
    ],
    statementClosers: [
      'Nothing flashes or alerts; the absence of signal feels as calm and permanent as limestone.',
      'Even the coiled receiver cord rests like an archaeological trace.',
    ],
  },
  'Information Overload': {
    nouns: ['Backlog', 'Overflow', 'Compression', 'Index', 'Ledger', 'Static'],
    adjectives: ['Congested', 'Overgrown', 'Jammed', 'Exhausted', 'Unfiltered', 'Dense'],
    twists: [
      'overrun by wild moss sprouting between every mechanical key lever',
      'jammed mid-flow by thousands of knotted copper strands and watch gears',
      'carved into dense marble that turns routine filing into heavy monument',
    ],
    details: [
      'single blank curling paper strip protruding from an unpressed platen',
      'tiny watch lenses scattered inside the tangled copper reservoir',
      'riveted brass dossier number plate fixed along the flank',
    ],
    materials: [
      'cast iron, circular brass keys, preserved moss, yellowed archival paper',
      'turned walnut, borosilicate glass, oxidized copper wire, brass gears',
      'black veined marble, rusted iron, stamped brass registration tag',
    ],
    statementOpeners: [
      'When every surface asks to be typed, filed, and indexed, the machine simply yields to slow organic backlog.',
      'Dense copper tangles and unmoving gears turn high-speed information flow into visible mechanical congestion.',
    ],
    statementClosers: [
      'The work answers endless input with dignified refusal.',
      'Only a single blank sheet survives intact above the overgrowth.',
    ],
  },
  'Simulation of Reality': {
    nouns: ['Facsimile', 'Decoy', 'Replica', 'Stand-In', 'Surface', 'Artifact'],
    adjectives: ['Lithic', 'Fossilized', 'Counterfeit', 'Ceremonial', 'Substituted', 'Impassive'],
    twists: [
      'recreated in solid black veined marble with real spring steel jaws',
      'fitted with sculpted stone-and-bronze wings mocking aerodynamic lift',
      'carrying granite stones beneath an open rain canopy indoors',
    ],
    details: [
      'authentic stamped brass museum classification plate reading REG. 1938-A / 408',
      'bolted bronze straps anchoring sculpted wings onto ordinary wood',
      'fine brass wire harnesses tying quarry stone to steel ribs',
    ],
    materials: [
      'carved Belgian black marble, oxidized spring steel, stamped brass plate',
      'weathered workshop wood, straw bristles, patinated bronze, limestone',
      'charcoal canvas, bent ash wood, rough granite, drawn brass wire',
    ],
    statementOpeners: [
      'By mimicking industrial office hardware in funerary veined marble, the sculpture unmasks how casually we mistake likeness for function.',
      'Winged timber and stone ballast imitate flight and shelter while carefully negating both.',
    ],
    statementClosers: [
      'Each material looks utterly earnest, making the conceptual detour sharper upon second glance.',
      'It is a museum copy of usefulness stripped of its original contract.',
    ],
  },
  'The Banal & Everyday': {
    nouns: ['Chore', 'Errand', 'Fixture', 'Apparatus', 'Study', 'Ready-Made'],
    adjectives: ['Domestic', 'Humdrum', 'Elevated', 'Stubborn', 'Ordinary', 'Unlikely'],
    twists: [
      'fitted with monumental patinated bronze and limestone feathered wings',
      'chained shut and crowned with a modest brass bell along its crossbar',
      'weighted down indoors by five rough-hewn granite stones on brass wire',
    ],
    details: [
      'riveted brass archival label mounted neatly down the wooden handle',
      'raw hemp twine knot holding the small tarnished bell',
      'scuffed straw bristles and scarred oak patina left wholly unpolished',
    ],
    materials: [
      'weathered workshop wood, natural straw bristles, patinated bronze, limestone',
      'aged oak slats, painted steel, oxidized iron chain, brass bell',
      'charcoal waxed canvas, ash handle, weathered granite, brass wire',
    ],
    statementOpeners: [
      'Elevated without irony to the center of the studio cyclorama, the humblest household chore acquires sudden mythical gravitas.',
      'Rather than beautifying everyday hardware, the intervention grafts solemn architectural weight directly onto its scars.',
    ],
    statementClosers: [
      'The banal becomes arresting precisely because every grain of dust and frayed bristle remains intact.',
      'Ordinary utility pauses just long enough to look completely strange.',
    ],
  },
};

export const PRINCIPLE_CLAUSES: Record<ConceptualPrinciple, string> = {
  'Dysfunctional Utility': 'methodical negation of the object’s practical function',
  'Context Clash': 'collision of mundane hardware with solemn sculptural mass',
  'Object Hybridization': 'physical grafting of incongruous mineral, metallic, or botanical organs',
  'Scale Inversion': 'precarious inversion of structural weight and load-bearing hierarchy',
};
