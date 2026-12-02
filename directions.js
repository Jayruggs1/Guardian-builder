(function(root){
'use strict';
const I=typeof module!=='undefined'?require('./intelligence.js'):root.Intelligence;
const Options=typeof module!=='undefined'?require('./build-options.js'):root.BuildOptions;
const A=typeof module!=='undefined'?require('./armor-sets.js'):root.ArmorSets;
const goals=Options.goals;
const recipes=[
  {
    "id": "warlock-speaker",
    "classType": 2,
    "goals": [
      "heal"
    ],
    "title": "Healing turret support",
    "element": "Solar",
    "exotic": "Speaker's Sight",
    "guard": "healing|restoration",
    "priority": {
      "solo": 60,
      "team": 100,
      "endgame": 95
    },
    "summary": "Start here when your goal is keeping teammates alive.",
    "why": "Turn Healing Grenade into a healing turret and build the rest of the loadout around getting the next healing grenade back.",
    "required": [
      "Healing Grenade",
      "Touch of Flame",
      "Hellion"
    ],
    "optional": [
      "Phoenix Dive",
      "Incinerator Snap",
      "Well of Radiance",
      "Ember of Benevolence",
      "Ember of Solace",
      "Ember of Torches",
      "Ember of Singeing"
    ],
    "stats": [
      "Grenade",
      "Health",
      "Class"
    ],
    "perks": [
      "Demolitionist",
      "Heal Clip",
      "Physic"
    ],
    "mods": [
      "Bomber",
      "Impact Induction",
      "Recuperation"
    ],
    "steps": [
      "Place a healing turret where injured teammates can receive healing.",
      "Heal or buff teammates to activate Ember of Benevolence when equipped.",
      "Use your weapon and other abilities while rebuilding Healing Grenade, then deploy the next turret."
    ],
    "cautions": [
      "Healing Turrets target damaged allies. Full-health allies do not sustain the healing loop.",
      "For solo healing, compare Karnstein Armlets."
    ],
    "sources": [
      "https://www.bungie.net/7/en/News/Article/twid-01-23-25"
    ]
  },
  {
    "id": "warlock-karnstein",
    "classType": 2,
    "goals": [
      "heal",
      "melee"
    ],
    "title": "Melee healing sustain",
    "element": "Solar",
    "exotic": "Karnstein Armlets",
    "guard": "melee|finisher",
    "priority": {
      "solo": 95,
      "team": 78,
      "endgame": 78
    },
    "summary": "Make melee final blows and finishers your personal healing trigger.",
    "why": "Karnstein supplies the sustain, while Solar tools and melee-energy weapons supply a direction for the next ability.",
    "required": [
      "Incinerator Snap",
      "Heat Rises",
      "Touch of Flame"
    ],
    "optional": [
      "Healing Grenade",
      "Phoenix Dive",
      "Ember of Searing",
      "Ember of Solace",
      "Ember of Empyrean",
      "Ember of Torches"
    ],
    "stats": [
      "Melee",
      "Health",
      "Grenade"
    ],
    "perks": [
      "Pugilist",
      "Heal Clip",
      "Swashbuckler"
    ],
    "weapon": "Monte Carlo",
    "mods": [
      "Heavy Handed",
      "Impact Induction",
      "Recuperation"
    ],
    "steps": [
      "Secure a melee final blow or finisher to trigger the exotic healing.",
      "Use Monte Carlo or a Pugilist weapon to recover melee energy between ability uses.",
      "Defeat scorched targets with Ember of Searing equipped, then use the next Snap when safe."
    ],
    "cautions": [
      "Melee damage alone is insufficient; the healing requires the qualifying final blow or finisher.",
      "A close-range kill loop is less reliable when targets cannot be safely finished."
    ],
    "sources": [
      "https://www.bungie.net/7/en/News/article/update-7-3-0-patch-notes"
    ]
  },
  {
    "id": "warlock-sunbracers",
    "classType": 2,
    "goals": [
      "grenade"
    ],
    "title": "Solar grenade burst engine",
    "element": "Solar",
    "exotic": "Sunbracers",
    "guard": "solar grenade",
    "priority": {
      "solo": 98,
      "team": 92,
      "endgame": 72
    },
    "summary": "Start here for aggressive Solar grenade spam against enemies you can melee-kill.",
    "why": "A powered Solar melee kill opens the grenade burst window. Incinerator Snap and the specific Solar Grenade ability are the core pairing.",
    "required": [
      "Solar Grenade",
      "Incinerator Snap",
      "Heat Rises",
      "Touch of Flame"
    ],
    "optional": [
      "Phoenix Dive",
      "Daybreak",
      "Ember of Searing",
      "Ember of Ashes",
      "Ember of Empyrean",
      "Ember of Solace"
    ],
    "stats": [
      "Melee",
      "Health",
      "Grenade"
    ],
    "perks": [
      "Pugilist",
      "Incandescent",
      "Heal Clip"
    ],
    "mods": [
      "Impact Induction",
      "Firepower",
      "Recuperation"
    ],
    "steps": [
      "Weaken a suitable enemy, then secure the powered Solar melee final blow with Incinerator Snap.",
      "Use the Sunbracers window to throw Solar Grenades.",
      "Use Scorch-related melee energy and a Pugilist weapon to rebuild the next melee, then repeat."
    ],
    "cautions": [
      "Powered Solar melee final blow and Solar Grenade are required. Healing Grenade and Fusion Grenade do not substitute.",
      "Hard content with few killable targets can stall the loop. Compare Contraverse Hold."
    ],
    "sources": [
      "https://www.bungie.net/7/en/News/Article/destiny_2_update_8_0_0_1",
      "https://www.bungie.net/7/en/News/Article/destiny_update_9_0_0_1"
    ]
  },
  {
    "id": "warlock-contraverse",
    "classType": 2,
    "goals": [
      "grenade"
    ],
    "title": "Charged Void grenade engine",
    "element": "Void",
    "exotic": "Contraverse Hold",
    "guard": "charged void|chaos accelerant|charging.*void",
    "priority": {
      "solo": 92,
      "team": 94,
      "endgame": 100
    },
    "summary": "Start here for a grenade-focused direction in harder PvE encounters.",
    "why": "Chaos Accelerant enables the charged Void grenade interaction that Contraverse requires. Feed the Void adds Devour to the plan.",
    "required": [
      "Vortex Grenade",
      "Chaos Accelerant",
      "Feed the Void"
    ],
    "optional": [
      "Healing Rift",
      "Pocket Singularity",
      "Nova Bomb: Cataclysm",
      "Echo of Remnants",
      "Echo of Undermining",
      "Echo of Persistence",
      "Echo of Instability"
    ],
    "stats": [
      "Grenade",
      "Health",
      "Weapons"
    ],
    "perks": [
      "Demolitionist",
      "Repulsor Brace",
      "Destabilizing Rounds"
    ],
    "mods": [
      "Firepower",
      "Bomber",
      "Bolstering Detonation",
      "Recuperation"
    ],
    "steps": [
      "Charge Vortex Grenade with Chaos Accelerant and land it on enemies.",
      "Use charged-grenade hits for the exotic energy return; secure a qualifying ability defeat for Feed the Void.",
      "Keep scoring defeats while Devour is active and use Demolitionist weapon kills between grenades."
    ],
    "cautions": [
      "Simply equipping a Void grenade is insufficient. It must be charged with Chaos Accelerant.",
      "Energy returns depend on hits and current stats. This is not a guarantee of infinite grenades."
    ],
    "sources": [
      "https://www.bungie.net/7/en/News/Article/destiny_2_update_8_0_0_1",
      "https://www.bungie.net/7/en/News/Article/destiny_update_9_7_0"
    ]
  },
  {
    "id": "warlock-dawn",
    "classType": 2,
    "goals": [
      "melee"
    ],
    "title": "Scorch-powered Snap regeneration",
    "element": "Solar",
    "exotic": "Dawn Chorus",
    "guard": "scorch",
    "priority": {
      "solo": 100,
      "team": 100,
      "endgame": 94
    },
    "summary": "For Solar melee spam, start with Dawn Chorus and Incinerator Snap.",
    "why": "Dawn Chorus feeds melee energy through Scorch and ignition damage. The effect itself becomes part of your refill engine.",
    "required": [
      "Incinerator Snap",
      "Heat Rises",
      "Touch of Flame"
    ],
    "optional": [
      "Solar Grenade",
      "Phoenix Dive",
      "Daybreak",
      "Ember of Searing",
      "Ember of Ashes",
      "Ember of Torches",
      "Ember of Solace"
    ],
    "stats": [
      "Melee",
      "Health",
      "Grenade"
    ],
    "perks": [
      "Incandescent",
      "Pugilist",
      "Heal Clip"
    ],
    "weapon": "Monte Carlo",
    "mods": [
      "Heavy Handed",
      "Impact Induction",
      "Outreach",
      "Recuperation"
    ],
    "steps": [
      "Apply Scorch with Incinerator Snap or a compatible Solar weapon or ability.",
      "Keep dealing the relevant Scorch or ignition damage; defeat scorched enemies with Ember of Searing equipped.",
      "Use Monte Carlo or Pugilist for weapon-driven melee recovery, then spend the recovered energy on another Snap."
    ],
    "cautions": [
      "Solar damage by itself is not Scorch; targets must actually receive the relevant effect.",
      "Recharge depends on targets and stats. Constant Snap uptime has not been measured."
    ],
    "sources": [
      "https://www.bungie.net/7/en/News/Article/destiny_update_9_7_0"
    ]
  },
  {
    "id": "titan-loreley",
    "classType": 0,
    "goals": [
      "heal"
    ],
    "title": "Sunspot safety net",
    "element": "Solar",
    "exotic": "Loreley Splendor Helm",
    "guard": "sunspot",
    "priority": {
      "solo": 100,
      "team": 88,
      "endgame": 92
    },
    "summary": "Start here for a straightforward personal-healing direction.",
    "why": "Loreley supplies its healing Sunspot interaction. Sol Invictus and Solar ability defeats supply the surrounding sustain plan.",
    "required": [
      "Sol Invictus",
      "Roaring Flames",
      "Throwing Hammer"
    ],
    "optional": [
      "Healing Grenade",
      "Rally Barricade",
      "Hammer of Sol",
      "Ember of Solace",
      "Ember of Empyrean",
      "Ember of Torches",
      "Ember of Searing"
    ],
    "stats": [
      "Health",
      "Class",
      "Melee"
    ],
    "perks": [
      "Heal Clip",
      "Incandescent",
      "Pugilist"
    ],
    "mods": [
      "Recuperation",
      "Outreach",
      "Bomber"
    ],
    "steps": [
      "Use the exotic Sunspot activation described in its current intrinsic.",
      "Use Solar ability defeats with Sol Invictus to support Sunspot play.",
      "Use healing abilities or Heal Clip when you cannot safely hold a Sunspot."
    ],
    "cautions": [
      "The exotic activation depends on class-ability energy and critical-health conditions.",
      "Personal sustain is not invulnerability or dedicated teammate healing."
    ],
    "sources": []
  },
  {
    "id": "titan-scars",
    "classType": 0,
    "goals": [
      "heal"
    ],
    "title": "Matching-element weapon healing",
    "element": "Solar",
    "exotic": "Precious Scars",
    "guard": "restoration|healing|cure",
    "priority": {
      "solo": 89,
      "team": 100,
      "endgame": 89
    },
    "summary": "Start here when weapon kills should help keep your team alive.",
    "why": "Match your weapon to your equipped Super element. Solar supplies a clear surrounding healing and buff direction.",
    "required": [
      "Sol Invictus",
      "Roaring Flames"
    ],
    "optional": [
      "Throwing Hammer",
      "Healing Grenade",
      "Rally Barricade",
      "Hammer of Sol",
      "Ember of Benevolence",
      "Ember of Solace",
      "Ember of Torches",
      "Ember of Searing"
    ],
    "stats": [
      "Health",
      "Weapons",
      "Class"
    ],
    "perks": [
      "Heal Clip",
      "Incandescent",
      "Demolitionist"
    ],
    "mods": [
      "Recuperation",
      "Bomber"
    ],
    "steps": [
      "Equip a Solar Super and a Solar weapon.",
      "Score matching-element final blows to activate the exotic healing.",
      "Stay close enough for the allied effects and use Solar abilities between weapon kills."
    ],
    "cautions": [
      "Match the weapon to the Super element, not merely the subclass label.",
      "Kill-driven healing can stall in a boss-only damage phase."
    ],
    "sources": [
      "https://www.bungie.net/7/en/News/Article/destiny_2_update_8_0_0_1"
    ]
  },
  {
    "id": "titan-inmost",
    "classType": 0,
    "goals": [
      "grenade"
    ],
    "title": "Ability rotation into more grenades",
    "element": "Arc",
    "exotic": "Heart of Inmost Light",
    "guard": "empower",
    "priority": {
      "solo": 100,
      "team": 100,
      "endgame": 100
    },
    "summary": "Start here for an Arc grenade direction powered by using all your abilities.",
    "why": "The exotic rewards rotating different ability types. Touch of Thunder gives the grenade part of that rotation a clear specialization.",
    "required": [
      "Touch of Thunder",
      "Knockout",
      "Pulse Grenade"
    ],
    "optional": [
      "Thunderclap",
      "Thruster",
      "Thundercrash",
      "Spark of Shock",
      "Spark of Ions",
      "Spark of Resistance",
      "Spark of Magnitude"
    ],
    "stats": [
      "Grenade",
      "Health",
      "Class"
    ],
    "perks": [
      "Demolitionist",
      "Voltshot",
      "Heal Clip"
    ],
    "mods": [
      "Bomber",
      "Impact Induction",
      "Firepower",
      "Recuperation"
    ],
    "steps": [
      "Use your class ability to begin the rotation.",
      "Land a powered melee when safe, then use the empowered grenade.",
      "Keep rotating different ability types, using Demolitionist weapon kills and available Arc pickups during downtime."
    ],
    "cautions": [
      "Throwing a single grenade and waiting does not use the ability-rotation engine well.",
      "Recharge depends on current stats and the exotic timer."
    ],
    "sources": [
      "https://www.bungie.net/7/en/News/Article/destiny_update_9_0_0_1"
    ]
  },
  {
    "id": "titan-armamentarium",
    "classType": 0,
    "goals": [
      "grenade"
    ],
    "title": "Two-grenade reserve",
    "element": "Arc",
    "exotic": "Armamentarium",
    "guard": "grenade",
    "priority": {
      "solo": 88,
      "team": 89,
      "endgame": 91
    },
    "summary": "An approachable alternative when you prefer an extra grenade charge.",
    "why": "The extra charge is forgiving, but it does not generate energy by itself. Pair it with grenade-focused weapon perks.",
    "required": [
      "Touch of Thunder",
      "Knockout",
      "Pulse Grenade"
    ],
    "optional": [
      "Thunderclap",
      "Thruster",
      "Thundercrash",
      "Spark of Shock",
      "Spark of Ions",
      "Spark of Magnitude",
      "Spark of Resistance"
    ],
    "stats": [
      "Grenade",
      "Health",
      "Weapons"
    ],
    "perks": [
      "Demolitionist",
      "Wellspring",
      "Voltshot"
    ],
    "mods": [
      "Firepower",
      "Bomber",
      "Impact Induction"
    ],
    "steps": [
      "Use the extra grenade charge to avoid wasting a ready grenade during downtime.",
      "Use Demolitionist weapon kills to help replenish your energy.",
      "Throw the next Touch of Thunder grenade when targets are exposed."
    ],
    "cautions": [
      "Two charges do not create two independent recharge timers or infinite grenades."
    ],
    "sources": []
  },
  {
    "id": "titan-synthoceps",
    "classType": 0,
    "goals": [
      "melee"
    ],
    "title": "Solar hammer brawler",
    "element": "Solar",
    "exotic": "Synthoceps",
    "guard": "surround|melee",
    "priority": {
      "solo": 100,
      "team": 100,
      "endgame": 84
    },
    "summary": "Start here for a direct Throwing Hammer melee direction.",
    "why": "Synthoceps supplies the close-range damage incentive. Roaring Flames and Sol Invictus supply Solar hammer damage and sustain structure.",
    "required": [
      "Throwing Hammer",
      "Roaring Flames",
      "Sol Invictus"
    ],
    "optional": [
      "Healing Grenade",
      "Rally Barricade",
      "Hammer of Sol",
      "Ember of Torches",
      "Ember of Solace",
      "Ember of Empyrean",
      "Ember of Searing"
    ],
    "stats": [
      "Health",
      "Melee",
      "Grenade"
    ],
    "perks": [
      "Pugilist",
      "Heal Clip",
      "Swashbuckler"
    ],
    "mods": [
      "Heavy Handed",
      "Impact Induction",
      "Recuperation"
    ],
    "steps": [
      "Use Throwing Hammer on a suitable target and retrieve it when safe.",
      "Use Solar ability final blows for the selected Roaring Flames and Sunspot effects.",
      "Respect the hammer recovery delay and use weapons while the next throw is unavailable."
    ],
    "cautions": [
      "Hammer pickup has a recovery delay. This is not instant unlimited hammer throwing.",
      "Surrounded conditions and melee safety matter more as difficulty rises."
    ],
    "sources": [
      "https://www.bungie.net/7/en/News/article/update-7-3-0-patch-notes"
    ]
  },
  {
    "id": "hunter-wormhusk",
    "classType": 1,
    "goals": [
      "heal"
    ],
    "title": "Solar dodge healing",
    "element": "Solar",
    "exotic": "Wormhusk Crown",
    "guard": "cure|burning souls",
    "priority": {
      "solo": 93,
      "team": 86,
      "endgame": 96
    },
    "summary": "Use class ability Cure and Solar multikills to build a stronger dodge-healing window.",
    "why": "Solar multikills build Burning Souls; dodge supplies Cure and, during the buff, stronger healing for nearby allies.",
    "required": [
      "Knock 'Em Down",
      "On Your Mark",
      "Gambler's Dodge"
    ],
    "optional": [
      "Healing Grenade",
      "Knife Trick",
      "Blade Barrage",
      "Ember of Torches",
      "Ember of Singeing",
      "Ember of Searing",
      "Ember of Solace"
    ],
    "stats": [
      "Class",
      "Health",
      "Grenade"
    ],
    "perks": [
      "Heal Clip",
      "Incandescent",
      "Strategist"
    ],
    "mods": [
      "Recuperation",
      "Outreach",
      "Bomber"
    ],
    "steps": [
      "Use class ability Cure to recover when needed.",
      "Score Solar multikills to build Burning Souls.",
      "Dodge during the buff for the enhanced healing, keeping allies nearby for its allied effect."
    ],
    "cautions": [
      "Dodge is a limited resource. This is a safety tool, not constant passive healing."
    ],
    "sources": [
      "https://www.bungie.net/7/en/News/Article/destiny_update_9_7_0"
    ],
    "weaponElements": [
      "Solar"
    ]
  },
  {
    "id": "hunter-cowl",
    "classType": 1,
    "goals": [
      "heal",
      "melee",
      "invisibility"
    ],
    "title": "Melee kills into healing and invisibility",
    "element": "Arc",
    "exotic": "Assassin's Cowl",
    "guard": "powered melee|finisher",
    "priority": {
      "solo": 100,
      "team": 95,
      "endgame": 82
    },
    "summary": "Start here when melee kills should keep you alive and give you an escape.",
    "why": "Combination Blow and Gambler's Dodge supply the melee/dodge direction. The exotic rewards qualifying final blows and finishers.",
    "required": [
      "Combination Blow",
      "Gambler's Dodge",
      "Lethal Current",
      "Flow State"
    ],
    "optional": [
      "Pulse Grenade",
      "Gathering Storm",
      "Spark of Resistance",
      "Spark of Feedback",
      "Spark of Recharge",
      "Spark of Ions"
    ],
    "stats": [
      "Health",
      "Melee",
      "Class"
    ],
    "perks": [
      "Pugilist",
      "One-Two Punch",
      "Heal Clip"
    ],
    "mods": [
      "Heavy Handed",
      "Recuperation",
      "Outreach"
    ],
    "steps": [
      "Secure a powered melee final blow or qualifying finisher to trigger the exotic.",
      "Dodge near an enemy with Gambler's Dodge when the melee needs to be restored.",
      "Use Combination Blow final blows to support the next dodge and use invisibility to reposition."
    ],
    "cautions": [
      "The kill-based parts require a final blow, not merely melee damage.",
      "Boss-only encounters and unsafe melee range can break the cycle."
    ],
    "sources": []
  },
  {
    "id": "hunter-liars",
    "classType": 1,
    "goals": [
      "melee"
    ],
    "title": "Arc counterpunch loop",
    "element": "Arc",
    "exotic": "Liar's Handshake",
    "guard": "melee|cross counter",
    "priority": {
      "solo": 96,
      "team": 100,
      "endgame": 89
    },
    "summary": "Start here for an aggressive Combination Blow melee direction.",
    "why": "The exotic specializes in counterpunching. Nearby Gambler's Dodge and Combination Blow final blows supply the repeatable ability cycle.",
    "required": [
      "Combination Blow",
      "Gambler's Dodge",
      "Lethal Current",
      "Flow State"
    ],
    "optional": [
      "Pulse Grenade",
      "Gathering Storm",
      "Spark of Resistance",
      "Spark of Feedback",
      "Spark of Recharge",
      "Spark of Ions"
    ],
    "stats": [
      "Health",
      "Melee",
      "Class"
    ],
    "perks": [
      "One-Two Punch",
      "Pugilist",
      "Heal Clip"
    ],
    "mods": [
      "Heavy Handed",
      "Recuperation",
      "Outreach"
    ],
    "steps": [
      "Use Gambler's Dodge near a target when you need the powered melee back.",
      "Use an Arc melee to start the exotic interaction, then follow with its empowered counterpunch.",
      "Use Combination Blow final blows to support the next dodge and repeat when safe."
    ],
    "cautions": [
      "Counterpunch activation and a qualifying final blow are separate conditions.",
      "Do not assume every shotgun or melee multiplier stacks without restrictions."
    ],
    "sources": []
  },
  {
    "id": "hunter-ahamkara",
    "classType": 1,
    "goals": [
      "grenade"
    ],
    "title": "Tripmine ability-damage engine",
    "element": "Solar",
    "exotic": "Young Ahamkara's Spine",
    "guard": "tripmine",
    "priority": {
      "solo": 100,
      "team": 100,
      "endgame": 95
    },
    "summary": "Start here for a Solar Tripmine grenade direction.",
    "why": "The exotic is tied specifically to Tripmine Grenade. Rotate Solar ability damage instead of substituting a different grenade.",
    "required": [
      "Tripmine Grenade",
      "Knife Trick",
      "Gambler's Dodge",
      "Knock 'Em Down",
      "On Your Mark"
    ],
    "optional": [
      "Blade Barrage",
      "Ember of Torches",
      "Ember of Singeing",
      "Ember of Ashes",
      "Ember of Searing"
    ],
    "stats": [
      "Grenade",
      "Health",
      "Class"
    ],
    "perks": [
      "Demolitionist",
      "Incandescent",
      "Heal Clip"
    ],
    "mods": [
      "Bomber",
      "Impact Induction",
      "Firepower",
      "Recuperation"
    ],
    "steps": [
      "Land Tripmine Grenade so the blast deals ability damage.",
      "Use Knife Trick and other qualifying ability damage to feed the exotic grenade return.",
      "Use Gambler's Dodge near a target to restore the knife, then throw the next Tripmine when ready."
    ],
    "cautions": [
      "Tripmine Grenade is required. Healing Grenade does not substitute.",
      "Returns depend on landing the damage required by the current intrinsic."
    ],
    "sources": [
      "https://www.bungie.net/7/en/News/article/destiny_update_8_1_0"
    ]
  },
  {
    "id": "hunter-shinobu",
    "classType": 1,
    "goals": [
      "grenade"
    ],
    "title": "Tracking Skip grenade pressure",
    "element": "Arc",
    "exotic": "Shinobu's Vow",
    "guard": "skip grenade",
    "priority": {
      "solo": 88,
      "team": 89,
      "endgame": 91
    },
    "summary": "Choose this alternative if you prefer an Arc Skip Grenade direction.",
    "why": "Skip Grenade damage builds Bolt Charge; gaining those stacks returns grenade energy, and reaching full charge heals and primes an enhanced Skip Grenade.",
    "required": [
      "Skip Grenade",
      "Flow State",
      "Lethal Current"
    ],
    "optional": [
      "Disorienting Blow",
      "Gambler's Dodge",
      "Gathering Storm",
      "Spark of Shock",
      "Spark of Ions",
      "Spark of Recharge",
      "Spark of Resistance"
    ],
    "stats": [
      "Grenade",
      "Health",
      "Class"
    ],
    "perks": [
      "Demolitionist",
      "Voltshot",
      "Heal Clip"
    ],
    "mods": [
      "Firepower",
      "Bomber",
      "Recuperation"
    ],
    "steps": [
      "Land Skip Grenade damage to gain Bolt Charge.",
      "Use gained Bolt Charge stacks to help recover Skip Grenade energy.",
      "Reach full charge for healing and the enhanced grenade, then keep damage connected to rebuild."
    ],
    "cautions": [
      "Skip Grenade is required and its seekers must connect."
    ],
    "sources": [
      "https://www.bungie.net/7/en/News/Article/destiny_update_9_7_0"
    ]
  }
];

for(const recipe of recipes){recipe.goals=[...new Set([...recipe.goals,...(Options.enrichments[recipe.id]||[])])];}
recipes.push(...Options.extraRecipes);
const normalize=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const subclassNames={Solar:['solar','dawnblade','sunbreaker','gunslinger'],Arc:['arc','stormcaller','striker','arcstrider'],Void:['void','voidwalker','sentinel','nightstalker'],Stasis:['stasis','shadebinder','behemoth','revenant'],Strand:['strand','broodweaver','berserker','threadrunner'],Prismatic:['prismatic','prismaticwarlock','prismatictitan','prismatichunter']};
const contexts=['solo','team','solo-endgame','team-endgame','pvp'];
const indexes=new WeakMap();
function index(catalog){
 if(indexes.has(catalog))return indexes.get(catalog);
 const refs=new Map((catalog.references||[]).map(i=>[i.hash,i])),names=new Map();
 for(const i of [...catalog.items,...(catalog.references||[])]){const key=normalize(i.name);if(!names.has(key))names.set(key,[]);names.get(key).push(i);}
 const value={refs,names,weaponCandidates:new Map()};indexes.set(catalog,value);return value;
}
function intrinsic(item){
 const plugs=I.entries(item).flatMap(s=>s.options.filter(p=>p.category==='intrinsics'&&(p.hash===s.initial||s.options.length===1)).map(p=>p.description)).filter(Boolean);
 return plugs.length?[...new Set(plugs)].join('\n'):item.description||'';
}
function equipment(catalog,name,inventory=[],kind){
 const owned=new Set(inventory.map(i=>i.hash));
 return (index(catalog).names.get(normalize(name))||[]).filter(i=>i.kind&&(kind?i.kind===kind:true)&&i.tier==='Exotic').sort((a,b)=>Number(owned.has(b.hash))-Number(owned.has(a.hash))||Number(!!b.source)-Number(!!a.source)||a.hash-b.hash)[0];
}
function chooseSubclass(catalog,recipe){
 const allowed=(subclassNames[recipe.element]||[]).map(normalize);
 return (catalog.references||[]).filter(i=>i.itemType===16&&i.classType===recipe.classType&&allowed.includes(normalize(i.name))).sort((a,b)=>(b.sockets?.length||0)-(a.sockets?.length||0)||a.hash-b.hash)[0];
}
function fragmentCapacity(catalog,abilities){return I.fragmentCapacity({abilities},catalog);}
function bindAbilities(catalog,subclass,required=[],optional=[]){
 const refs=index(catalog).refs,abilities={},missing=[],unassigned=[],used=new Set();
 // Assign scarce pools first. Two requested aspects/fragments may share the same
 // legal pools, but must occupy separate sockets and remain distinct.
 const request=required.map(name=>({name,options:(subclass?.sockets||[]).flatMap(s=>s.options.map(h=>({socket:s.index,plug:refs.get(h)})).filter(x=>x.plug&&normalize(x.plug.name)===normalize(name)))})).sort((a,b)=>a.options.length-b.options.length);
 for(const r of request){const match=r.options.find(x=>abilities[x.socket]===undefined&&!used.has(x.plug.hash));if(!match){missing.push(r.name);continue;}abilities[match.socket]=match.plug.hash;used.add(match.plug.hash);}
 let count=Object.values(abilities).map(h=>refs.get(h)).filter(p=>p&&I.isFragment(p)).length;const capacity=fragmentCapacity(catalog,abilities);
 if(capacity!==null&&count>capacity)missing.push('Required fragments exceed aspect capacity');
 for(const name of optional){
 const candidates=(subclass?.sockets||[]).flatMap(s=>s.options.map(h=>({socket:s.index,plug:refs.get(h)})).filter(x=>x.plug&&normalize(x.plug.name)===normalize(name)));
 const match=candidates.find(x=>abilities[x.socket]===undefined&&!used.has(x.plug.hash));
 if(!match){unassigned.push({name,reason:candidates.length?'No free compatible socket':'Not present in the selected subclass pool'});continue;}
 if(I.isFragment(match.plug)&&(capacity===null||count>=capacity)){unassigned.push({name,reason:capacity===null?'Fragment capacity is not published in the available definitions':'Selected aspect fragment capacity reached'});continue;}
 abilities[match.socket]=match.plug.hash;used.add(match.plug.hash);if(I.isFragment(match.plug))count++;
 }
 return {abilities,missing,unassigned,capacity};
}
function resolve(catalog,recipe,inventory=[]){
 const armor=equipment(catalog,recipe.exotic,inventory,'Armor'),subclass=chooseSubclass(catalog,recipe),problems=[];
 if(!armor)problems.push('Exotic armor definition missing: '+recipe.exotic);
 else if(armor.classType!==recipe.classType)problems.push('Exotic armor class mismatch');
 else if(!new RegExp(recipe.guard,'i').test(intrinsic(armor)))problems.push('The current exotic description no longer supports this checked direction.');
 if(!subclass)problems.push(recipe.element+' subclass definition missing for this class');
 if(recipe.preferredSet){const set=(catalog.sets||[]).find(s=>s.name===recipe.preferredSet),text=(set?.bonuses||[]).map(b=>b.description).join(' ');if(!/warmind charges/i.test(text)||!/stasis crystals/i.test(text))problems.push('The current set effects do not support this crystal-detonation direction.');}
 const bound=bindAbilities(catalog,subclass,recipe.required,recipe.optional);
 if((recipe.weaponDamage||recipe.requiredWeaponPerksAny)&&!weaponSuggestions(catalog,{recipe},inventory,100).some(w=>w.item.tier==='Legendary'))problems.push('No weapon definition satisfies this build’s required element or perk.');
 problems.push(...bound.missing.map(n=>'Required ability unavailable: '+n));
 return {recipe,armor,subclass,...bound,problems,available:problems.length===0};
}
function recipeForGoal(recipe,goal,secondary=''){
 const spec=goals.find(g=>g.id===goal),other=goals.find(g=>g.id===secondary),override=recipe.goalOverrides?.[goal]||(recipe.goals.includes(secondary)&&recipe.goalOverrides?.[secondary])||{};
 const result={...recipe,...override};
 result.perks=[...new Set([...(result.perks||[]),...(spec?.perks||[]),...(other?.perks||[])])];
 result.cacheKey=recipe.id+':'+goal+':'+secondary;
 if(other&&recipe.goals.includes(secondary))result.stats=[...new Set([result.stats[0],other.stats[0],...result.stats])].slice(0,3);
 return result;
}
function recommend(catalog,options={},inventory=[]){
 const classType=Number(options.classType??2),goal=options.goal||'melee',secondary=options.secondary||'',context=goal==='pvp'?'pvp':options.context||'solo',ownership=options.ownership||'all',element=options.element||'';
 if(![0,1,2].includes(classType)||!goals.some(g=>g.id===goal)||!contexts.includes(context)||!['all','prefer','owned'].includes(ownership)||secondary&&!goals.some(g=>g.id===secondary))throw Error('Invalid build direction preferences');
 const owned=new Set(inventory.map(i=>i.hash)),eligible=[],blocked=[];
 for(const original of recipes.filter(r=>r.classType===classType&&r.goals.includes(goal)&&(!element||r.element===element)&&(goal==='pvp'?r.mode==='pvp':r.mode!=='pvp'))){
 const recipe=recipeForGoal(original,goal,secondary),resolved=resolve(catalog,recipe,inventory),ownedAnchor=resolved.armor&&owned.has(resolved.armor.hash),scope=context.startsWith('solo')?'solo':'team';
 if(ownership==='owned'&&!ownedAnchor){blocked.push({...resolved,problems:[...resolved.problems,'This core exotic is not recorded in your inventory.']});continue;}
 if(!resolved.available){blocked.push(resolved);continue;}
 const contextScore=context.endsWith('endgame')?((recipe.priority[scope]??88)+(recipe.priority.endgame??88))/2:(recipe.priority[scope]??88),secondaryCovered=!!secondary&&recipe.goals.includes(secondary);
 const rankingWeight=contextScore+(ownership==='prefer'&&ownedAnchor?40:0)+(secondaryCovered?30:0);
 const reason=[context==='pvp'?'Selected for Crucible':scope==='solo'?'Selected for personal PvE play':'Selected for fireteam PvE play'];
 if(context.endsWith('endgame'))reason.push('Harder-encounter reliability is weighted more heavily.');
 if(ownership==='prefer'&&ownedAnchor)reason.push('You already own the core exotic.');
 if(secondaryCovered)reason.push('Also supports '+goals.find(g=>g.id===secondary).label+'.');
 eligible.push({...resolved,ownedAnchor:!!ownedAnchor,rankingWeight,reason,context,goal,secondary,secondaryCovered,ownership,evidence:'Curated direction checked against official manifest definitions',verified:catalog.updated||null,manifest:catalog.version||null});
 }
 eligible.sort((a,b)=>Number(b.secondaryCovered)-Number(a.secondaryCovered)||b.rankingWeight-a.rankingWeight||a.recipe.id.localeCompare(b.recipe.id));
 const alternatives=[];
 if(!eligible.length&&!options.exactOnly){
 const requests=[];if(element)requests.push({...options,element:'',exactOnly:true});if(goal!=='balanced'&&goal!=='pvp')requests.push({...options,goal:'balanced',secondary:'',exactOnly:true});
 const seen=new Set();for(const request of requests)for(const d of recommend(catalog,request,inventory).directions.slice(0,2))if(!seen.has(d.recipe.id)){seen.add(d.recipe.id);alternatives.push({...d,alternativeOptions:{...options,goal:d.goal,secondary:'',element:d.recipe.element,directionId:d.recipe.id},difference:d.goal===goal?'Keeps your focus; uses '+d.recipe.element+'.':'Keeps '+(element||'your class')+'; uses '+goals.find(g=>g.id===d.goal).label.toLowerCase()+'.'});}
 }
 return {directions:eligible,alternatives,blocked,inventoryKnown:inventory.length>0,secondaryMatched:eligible.some(d=>d.secondaryCovered),options:{classType,goal,secondary,context,ownership,element}};
}
function supportedGoals(classType){return goals.filter(g=>recipes.some(r=>r.classType===Number(classType)&&r.goals.includes(g.id)));}
function targetRoll(item,perks,objective){
 const chosen=new Map(I.roll(item,objective).map(p=>[p.socket,{socket:p.socket,hash:p.hash}]));
 for(const socket of I.entries(item)){
 const matches=socket.options.filter(p=>perks.some(n=>normalize(n)===normalize(p.name))).sort((a,b)=>perks.findIndex(n=>normalize(n)===normalize(a.name))-perks.findIndex(n=>normalize(n)===normalize(b.name))||a.hash-b.hash);
 if(matches.length)chosen.set(socket.index,{socket:socket.index,hash:matches[0].hash});
 }
 return [...chosen.values()].sort((a,b)=>a.socket-b.socket);
}
function weaponSuggestions(catalog,direction,inventory=[],limit=8){
 const {recipe}=direction,owned=new Set(inventory.map(i=>i.hash)),cache=index(catalog).weaponCandidates;
 if(!cache.has(recipe.cacheKey||recipe.id)){
 const result=[],wanted=new Set(recipe.perks.map(normalize));
 for(const item of catalog.items){
 if(item.kind!=='Weapon'||!['Legendary','Exotic'].includes(item.tier))continue;
 if(recipe.weaponDamage&&item.damage!==recipe.weaponDamage)continue;
 if(recipe.requiredWeaponPerksAny&&!I.entries(item).some(s=>s.options.some(p=>recipe.requiredWeaponPerksAny.some(n=>normalize(n)===normalize(p.name)))))continue;
 const matches=[...new Set(I.entries(item).flatMap(s=>s.options.filter(p=>wanted.has(normalize(p.name))).map(p=>p.name)))];
 const named=recipe.weapon&&normalize(item.name)===normalize(recipe.weapon);
 if(recipe.weaponTypes&&!recipe.weaponTypes.some(t=>normalize(item.type).includes(normalize(t))))continue;
 if(recipe.weaponAmmo&&item.ammo!==recipe.weaponAmmo)continue;
 if(!matches.length&&!named&&!recipe.weaponTypes)continue;
 const matchingElement=item.damage===recipe.element||(recipe.weaponElements||[]).includes(item.damage),value=(named?50:0)+matches.reduce((n,p)=>n+10-recipe.perks.findIndex(k=>normalize(k)===normalize(p)),0)+(matchingElement?5:0);
 result.push({item,matches,named:!!named,value,reason:named?'Optional weapon-driven melee energy engine':(matches.join(', ')||item.type)+(matchingElement?' · matching element':'')});
 }
 cache.set(recipe.cacheKey||recipe.id,result);
 }
 const seen=new Set();return cache.get(recipe.cacheKey||recipe.id).map(w=>({...w,owned:owned.has(w.item.hash),value:w.value+(owned.has(w.item.hash)?20:0)})).sort((a,b)=>b.value-a.value||a.item.hash-b.item.hash).filter(w=>{const key=[normalize(w.item.name),normalize(w.item.type),w.item.damage,w.item.bucketHash].join(':');if(seen.has(key))return false;seen.add(key);return true;}).slice(0,limit);
}
function weaponTarget(catalog,direction,inventory=[]){
 const candidates=weaponSuggestions(catalog,direction,inventory,100).filter(w=>w.item.tier==='Legendary'),w=candidates.find(w=>w.item.ammo===1)||candidates[0];if(!w)return null;
 const instance=inventory.find(i=>i.hash===w.item.hash),objective=goals.find(g=>g.id===direction.goal)?.objective||'Balanced';return {...w,instance,perks:instance?.perks||targetRoll(w.item,direction.recipe.perks,objective)};
}
function armorPlan(catalog,direction,options={},inventory=[]){
 if(options.armorSetHash==='none')return null;
 const target=weaponTarget(catalog,{...direction,goal:options.goal||direction.goal||direction.recipe.goals[0]},inventory),weapon=target?.item;
 const rec=A.recommend(catalog,{...options,farmAccess:options.farmAccess||'easy',classType:direction.recipe.classType,goal:options.goal||direction.goal||direction.recipe.goals[0],recipe:direction.recipe,abilities:direction.abilities,exotic:direction.armor,weapon,weaponPerks:target?.perks||[]},inventory)[0];
 const preferred=(catalog.sets||[]).find(s=>s.name===direction.recipe.preferredSet);
 const hash=options.armorSetHash||preferred?.hash||rec?.hash;if(!hash)return null;
 const count=Number(options.armorPieces)||(Number(hash)===preferred?.hash?4:Number(hash)===rec?.hash?rec.recommendedPieces:4);
 return A.plan(catalog,hash,direction.recipe.classType,count,direction.armor,inventory);
}
function wishlistTargets(catalog,direction,inventory=[],options={}){
 const owned=new Set(inventory.map(i=>i.hash)),targets=[];
 if(!direction.armor)return targets;
 if(!owned.has(direction.armor.hash))targets.push({hash:direction.armor.hash,name:direction.armor.name,source:direction.armor.source||'Source unknown',priority:1,reason:'Core exotic for '+direction.recipe.title,roll:[],farm:A.itemFarm(catalog,direction.armor)});
 const target=weaponTarget(catalog,direction,inventory),suggestion=target&&!owned.has(target.item.hash)?target:null;
 if(suggestion)targets.push({hash:suggestion.item.hash,name:suggestion.item.name,source:suggestion.item.source||'Source unknown',priority:2,reason:'Optional supporting weapon: '+suggestion.reason,roll:suggestion.perks});
 const setPlan=armorPlan(catalog,direction,options,inventory);if(setPlan)targets.push(...A.targets(catalog,setPlan,inventory));
 return targets;
}
function makeBuild(catalog,recipeId,options={},inventory=[]){
 const original=recipes.find(r=>r.id===recipeId);if(!original)throw Error('Unknown build direction');
 const goal=options.goal||original.goals[0],recipe=recipeForGoal(original,goal,options.secondary||'');
 if(Number(options.classType??recipe.classType)!==recipe.classType)throw Error('This direction belongs to another Guardian class');
 const direction=resolve(catalog,recipe,inventory);
 if(!direction.available)throw Error(direction.problems.join(' '));
 if(!recipe.goals.includes(goal))throw Error('Direction does not support that goal');
 if(options.element&&options.element!==recipe.element)throw Error('Direction does not support that subclass preference');
 if(options.context==='pvp'&&goal!=='pvp')throw Error('Select a PvP direction for Crucible');
 const ownedOnly=false,ownedPreferred=options.ownership==='prefer'||options.ownership==='owned';
 const anchorInstance=inventory.find(i=>i.hash===direction.armor.hash);
 if(options.ownership==='owned'&&!anchorInstance)throw Error('The required exotic is not in your recorded inventory');
 const seed=I.newBuild();Object.assign(seed,{name:recipe.title,classType:recipe.classType,objective:goals.find(g=>g.id===goal).objective,subclassHash:direction.subclass.hash,abilities:direction.abilities,priorities:recipe.stats,equipment:[{hash:direction.armor.hash,instanceId:anchorInstance?.instanceId,perks:[],locked:true,reason:recipe.why}],activity:goal==='pvp'?'Crucible':options.context?.startsWith('team')?'General PvE':'Solo PvE',difficulty:options.context?.endsWith('endgame')?'Master':'Standard',ownedOnly,ownedPreferred,guide:{id:recipe.id,goal,secondary:options.secondary||'',title:recipe.title,element:recipe.element,exotic:recipe.exotic,steps:recipe.steps,cautions:recipe.cautions,required:recipe.required,optional:recipe.optional,unassigned:direction.unassigned,manifest:catalog.version,verified:catalog.updated,evidence:'Curated direction with official socket checks'},notes:recipe.why+'\n\nGameplay loop:\n'+recipe.steps.map((s,i)=>(i+1)+'. '+s).join('\n')});
 Object.assign(seed,I.configuredAbilities(seed,catalog));
 const weapon=weaponTarget(catalog,{...direction,goal},inventory);
 if((recipe.weaponTypes||recipe.weaponDamage||recipe.requiredWeaponPerksAny)&&!weapon)throw Error('No compatible '+(recipe.weaponTypes?.join(' / ')||recipe.weaponDamage||'required-perk')+' definition is available for this direction');
 if(weapon){const instance=weapon.instance;seed.equipment.push({hash:weapon.item.hash,instanceId:instance?.instanceId,perks:weapon.perks,locked:true,reason:weapon.reason});}
 const setPlan=armorPlan(catalog,direction,{...options,goal},inventory);
 if(setPlan){seed.equipment.push(...A.entriesForPlan(catalog,setPlan,inventory,seed.priorities));seed.armorPlan={setHash:setPlan.setHash,name:setPlan.name,count:setPlan.count};}
 const generated=I.generate(catalog,seed,{ownedOnly,ownedPreferred,inventory,alternatives:1})[0];
 if(!generated)throw Error('No legal loadout can be built for this direction with the selected inventory constraints');
 generated.name=recipe.title;
 const byHash=new Map(catalog.items.map(i=>[i.hash,i]));
 if(!generated.equipment.some(e=>byHash.get(e.hash)?.kind==='Weapon'&&byHash.get(e.hash).ammo===1)){
 const flexible=generated.equipment.find(e=>!e.locked&&byHash.get(e.hash)?.kind==='Weapon'&&I.slot(byHash.get(e.hash))!==I.slots[2]);
 const primary=flexible&&catalog.items.filter(i=>i.kind==='Weapon'&&i.tier==='Legendary'&&i.ammo===1&&I.slot(i)===I.slot(byHash.get(flexible.hash))).sort((a,b)=>Number(b.damage===recipe.element)-Number(a.damage===recipe.element)||a.hash-b.hash)[0];
 if(primary)Object.assign(flexible,{hash:primary.hash,perks:targetRoll(primary,recipe.perks,seed.objective),reason:'Primary-ammo option for sustained play between ability uses.'});
 }

 // Remaining weapons are flexible slots. Tailor their legal socket choices to
 // the guide without replacing actual owned-instance perks.
 for(const e of generated.equipment){const item=catalog.items.find(i=>i.hash===e.hash);if(item?.kind==='Weapon'&&!e.instanceId)e.perks=targetRoll(item,recipe.perks,seed.objective);}
 // Add only explicitly suggested mods, respecting the selected item's actual pool.
 for(const e of generated.equipment){const item=catalog.items.find(i=>i.hash===e.hash);if(item?.kind!=='Armor')continue;let energy=0;const usedMods=new Set();
 for(const socket of I.entries(item)){const p=socket.options.filter(p=>recipe.mods?.some(n=>normalize(n)===normalize(p.name))&&p.energyCost>0&&p.energyCost+energy<=10).sort((a,b)=>Number(usedMods.has(normalize(a.name)))-Number(usedMods.has(normalize(b.name)))||Number(recipe.requiredModsAny?.includes(b.name))-Number(recipe.requiredModsAny?.includes(a.name))||recipe.mods.findIndex(n=>normalize(n)===normalize(a.name))-recipe.mods.findIndex(n=>normalize(n)===normalize(b.name))||a.hash-b.hash)[0];if(p){generated.mods.push({itemHash:item.hash,socket:socket.index,hash:p.hash});energy+=p.energyCost;usedMods.add(normalize(p.name));}}
 }
 const requirements=checkRequirements(catalog,generated,recipe);if(requirements.length)throw Error(requirements.join(' '));
 const warnings=I.validate(generated,catalog);if(warnings.length)throw Error('Generated direction failed validation: '+warnings.join(' '));
 return generated;
}
function checkRequirements(catalog,build,recipe){
 const errors=[],byHash=new Map(catalog.items.map(i=>[i.hash,i])),mods=build.mods||[];
 if(recipe.weaponDamage&&!build.equipment.some(e=>byHash.get(e.hash)?.kind==='Weapon'&&byHash.get(e.hash).damage===recipe.weaponDamage))errors.push('Equip a '+recipe.weaponDamage+' weapon for '+recipe.exotic+'.');
 if(recipe.requiredWeaponPerksAny&&!build.equipment.some(e=>{const i=byHash.get(e.hash);return i?.kind==='Weapon'&&(e.perks||[]).some(p=>I.entries(i).find(s=>s.index===p.socket)?.options.some(o=>o.hash===p.hash&&recipe.requiredWeaponPerksAny.some(n=>normalize(n)===normalize(o.name))));}))errors.push('Equip a weapon rolled with '+recipe.requiredWeaponPerksAny.join(' / ')+'.');
 if(recipe.requiredModsAny&&!mods.some(m=>{const i=byHash.get(m.itemHash),p=i&&I.entries(i).find(s=>s.index===m.socket)?.options.find(p=>p.hash===m.hash);return p&&recipe.requiredModsAny.includes(p.name);} ))errors.push('Equip one of the listed Super-energy mods: '+recipe.requiredModsAny.join(' / ')+'.');
 if(recipe.preferredSet){const set=(catalog.sets||[]).find(s=>s.name===recipe.preferredSet);if(!set||!A.active(catalog,build).some(s=>s.set.hash===set.hash&&s.count>=4))errors.push('This crystal-detonation build needs four '+recipe.preferredSet+' pieces.');}
 return errors;
}
const api={weaponTarget,checkRequirements,targetRoll,armorPlan,goals,recipes,supportedGoals,recipeForGoal,normalize,intrinsic,resolve,recommend,makeBuild,weaponSuggestions,wishlistTargets,bindAbilities,fragmentCapacity};
if(typeof module!=='undefined')module.exports=api;else root.Directions=api;
})(globalThis);

