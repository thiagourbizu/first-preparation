import phrasalVerbsExtra from './phrasalVerbsExtra.js';

// Curated B2 First phrasal verbs.
// Definitions and example sentences are original; the scope follows the
// Cambridge B2 First phrasal-verb list. Spanish meanings are neutral.
const phrasalVerbs = [
  {
    id: "pv-001",
    phrasal_verb: "give up",
    meaning_en: "to stop doing something",
    meaning_es: "dejar de hacer algo",
    example: "He gave up smoking last year.",
    separable: true,
    transitive: true,
    topic: "habits"
  },
  {
    id: "pv-002",
    phrasal_verb: "look after",
    meaning_en: "to take care of someone or something",
    meaning_es: "cuidar de alguien o algo",
    example: "She looks after her younger brother.",
    separable: false,
    transitive: true,
    topic: "family"
  },
  {
    id: "pv-003",
    phrasal_verb: "look for",
    meaning_en: "to try to find something",
    meaning_es: "buscar algo",
    example: "I'm looking for my keys.",
    separable: false,
    transitive: true,
    topic: "daily life"
  },
  {
    id: "pv-004",
    phrasal_verb: "look forward to",
    meaning_en: "to feel excited about a future event",
    meaning_es: "esperar con ganas",
    example: "I look forward to meeting you.",
    separable: false,
    transitive: true,
    topic: "emotions"
  },
  {
    id: "pv-005",
    phrasal_verb: "look up",
    meaning_en: "to search for information",
    meaning_es: "buscar información",
    example: "Look up the word in a dictionary.",
    separable: true,
    transitive: true,
    topic: "learning"
  },
  {
    id: "pv-006",
    phrasal_verb: "look up to",
    meaning_en: "to admire someone",
    meaning_es: "admirar a alguien",
    example: "He looks up to his older brother.",
    separable: false,
    transitive: true,
    topic: "relationships"
  },
  {
    id: "pv-007",
    phrasal_verb: "look down on",
    meaning_en: "to think someone is less important",
    meaning_es: "despreciar a alguien",
    example: "Don't look down on people who earn less.",
    separable: false,
    transitive: true,
    topic: "relationships"
  },
  {
    id: "pv-008",
    phrasal_verb: "put off",
    meaning_en: "to postpone something",
    meaning_es: "posponer algo",
    example: "They put off the meeting until Friday.",
    separable: true,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-009",
    phrasal_verb: "put up with",
    meaning_en: "to tolerate something unpleasant",
    meaning_es: "tolerar algo desagradable",
    example: "I can't put up with this noise.",
    separable: false,
    transitive: true,
    topic: "emotions"
  },
  {
    id: "pv-010",
    phrasal_verb: "put on",
    meaning_en: "to wear something",
    meaning_es: "ponerse ropa",
    example: "Put on your coat; it's cold.",
    separable: true,
    transitive: true,
    topic: "daily life"
  },
  {
    id: "pv-011",
    phrasal_verb: "take off",
    meaning_en: "to remove clothes; to leave the ground",
    meaning_es: "quitarse la ropa; despegar",
    example: "Take off your shoes before entering.",
    separable: true,
    transitive: true,
    topic: "travel"
  },
  {
    id: "pv-012",
    phrasal_verb: "take up",
    meaning_en: "to start a hobby or activity",
    meaning_es: "empezar una afición",
    example: "She took up tennis last summer.",
    separable: true,
    transitive: true,
    topic: "hobbies"
  },
  {
    id: "pv-013",
    phrasal_verb: "take after",
    meaning_en: "to resemble a family member",
    meaning_es: "parecerse a un familiar",
    example: "He takes after his father.",
    separable: false,
    transitive: true,
    topic: "family"
  },
  {
    id: "pv-014",
    phrasal_verb: "take over",
    meaning_en: "to gain control of something",
    meaning_es: "hacerse cargo de algo",
    example: "A new manager took over the team.",
    separable: true,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-015",
    phrasal_verb: "turn down",
    meaning_en: "to reject an offer; to lower the volume",
    meaning_es: "rechazar una oferta; bajar el volumen",
    example: "She turned down the job offer.",
    separable: true,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-016",
    phrasal_verb: "turn up",
    meaning_en: "to arrive, often unexpectedly",
    meaning_es: "aparecer, a menudo sin avisar",
    example: "He turned up an hour late.",
    separable: false,
    transitive: false,
    topic: "time"
  },
  {
    id: "pv-017",
    phrasal_verb: "turn on",
    meaning_en: "to start a device",
    meaning_es: "encender un aparato",
    example: "Turn on the lights, please.",
    separable: true,
    transitive: true,
    topic: "technology"
  },
  {
    id: "pv-018",
    phrasal_verb: "turn off",
    meaning_en: "to stop a device",
    meaning_es: "apagar un aparato",
    example: "Turn off the TV before you leave.",
    separable: true,
    transitive: true,
    topic: "technology"
  },
  {
    id: "pv-019",
    phrasal_verb: "carry on",
    meaning_en: "to continue doing something",
    meaning_es: "continuar haciendo algo",
    example: "Carry on with your work.",
    separable: false,
    transitive: false,
    topic: "work"
  },
  {
    id: "pv-020",
    phrasal_verb: "carry out",
    meaning_en: "to perform or complete a task",
    meaning_es: "llevar a cabo una tarea",
    example: "They carried out a survey.",
    separable: true,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-021",
    phrasal_verb: "come across",
    meaning_en: "to find something by chance",
    meaning_es: "encontrar algo por casualidad",
    example: "I came across an old photo.",
    separable: false,
    transitive: true,
    topic: "discovery"
  },
  {
    id: "pv-022",
    phrasal_verb: "come up with",
    meaning_en: "to think of an idea or solution",
    meaning_es: "ocurrírsele una idea",
    example: "She came up with a brilliant idea.",
    separable: false,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-023",
    phrasal_verb: "come back",
    meaning_en: "to return to a place",
    meaning_es: "volver a un lugar",
    example: "He came back from holiday yesterday.",
    separable: false,
    transitive: false,
    topic: "travel"
  },
  {
    id: "pv-024",
    phrasal_verb: "come round",
    meaning_en: "to regain consciousness; to visit",
    meaning_es: "recuperar el conocimiento; pasar a visitar",
    example: "She came round after the operation.",
    separable: false,
    transitive: false,
    topic: "health"
  },
  {
    id: "pv-025",
    phrasal_verb: "get on with",
    meaning_en: "to have a good relationship with someone",
    meaning_es: "llevarse bien con alguien",
    example: "I get on with my colleagues.",
    separable: false,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-026",
    phrasal_verb: "get over",
    meaning_en: "to recover from something",
    meaning_es: "superar algo",
    example: "It took him months to get over the flu.",
    separable: false,
    transitive: true,
    topic: "health"
  },
  {
    id: "pv-027",
    phrasal_verb: "get rid of",
    meaning_en: "to remove or throw something away",
    meaning_es: "deshacerse de algo",
    example: "We need to get rid of this old sofa.",
    separable: false,
    transitive: true,
    topic: "home"
  },
  {
    id: "pv-028",
    phrasal_verb: "get by",
    meaning_en: "to manage with little money",
    meaning_es: "arreglárselas con poco dinero",
    example: "They get by on a small salary.",
    separable: false,
    transitive: false,
    topic: "money"
  },
  {
    id: "pv-029",
    phrasal_verb: "get away with",
    meaning_en: "to escape punishment for something",
    meaning_es: "salirse con la suya",
    example: "He got away with cheating.",
    separable: false,
    transitive: true,
    topic: "crime"
  },
  {
    id: "pv-030",
    phrasal_verb: "get up",
    meaning_en: "to rise from bed",
    meaning_es: "levantarse de la cama",
    example: "I get up at six every morning.",
    separable: false,
    transitive: false,
    topic: "daily life"
  },
  {
    id: "pv-031",
    phrasal_verb: "go on",
    meaning_en: "to continue; to happen",
    meaning_es: "continuar; pasar",
    example: "What's going on here?",
    separable: false,
    transitive: false,
    topic: "communication"
  },
  {
    id: "pv-032",
    phrasal_verb: "go off",
    meaning_en: "to explode; to ring; to go bad",
    meaning_es: "explotar; sonar; echarse a perder",
    example: "The milk has gone off.",
    separable: false,
    transitive: false,
    topic: "food"
  },
  {
    id: "pv-033",
    phrasal_verb: "go over",
    meaning_en: "to review or check something",
    meaning_es: "repasar o revisar algo",
    example: "Let's go over the plan again.",
    separable: false,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-034",
    phrasal_verb: "go through",
    meaning_en: "to experience something difficult",
    meaning_es: "pasar por algo difícil",
    example: "She went through a difficult time.",
    separable: false,
    transitive: true,
    topic: "emotions"
  },
  {
    id: "pv-035",
    phrasal_verb: "go out",
    meaning_en: "to leave home for social reasons",
    meaning_es: "salir de casa",
    example: "We go out for dinner on Fridays.",
    separable: false,
    transitive: false,
    topic: "daily life"
  },
  {
    id: "pv-036",
    phrasal_verb: "break down",
    meaning_en: "to stop working; to lose control emotionally",
    meaning_es: "averiarse; derrumbarse",
    example: "My car broke down on the motorway.",
    separable: false,
    transitive: false,
    topic: "transport"
  },
  {
    id: "pv-037",
    phrasal_verb: "break up",
    meaning_en: "to end a romantic relationship",
    meaning_es: "romper una relación",
    example: "They broke up after five years.",
    separable: false,
    transitive: false,
    topic: "relationships"
  },
  {
    id: "pv-038",
    phrasal_verb: "break into",
    meaning_en: "to enter a place by force",
    meaning_es: "entrar a la fuerza",
    example: "Someone broke into the house.",
    separable: false,
    transitive: true,
    topic: "crime"
  },
  {
    id: "pv-039",
    phrasal_verb: "bring up",
    meaning_en: "to raise a child; to mention a topic",
    meaning_es: "criar a un niño; sacar un tema",
    example: "She brought up three children on her own.",
    separable: true,
    transitive: true,
    topic: "family"
  },
  {
    id: "pv-040",
    phrasal_verb: "bring about",
    meaning_en: "to cause something to happen",
    meaning_es: "provocar que algo ocurra",
    example: "The new law brought about major changes.",
    separable: true,
    transitive: true,
    topic: "society"
  },
  {
    id: "pv-041",
    phrasal_verb: "set up",
    meaning_en: "to establish or arrange something",
    meaning_es: "montar o configurar algo",
    example: "They set up a small business.",
    separable: true,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-042",
    phrasal_verb: "set off",
    meaning_en: "to start a journey",
    meaning_es: "partir de viaje",
    example: "We set off at dawn.",
    separable: false,
    transitive: false,
    topic: "travel"
  },
  {
    id: "pv-043",
    phrasal_verb: "set out",
    meaning_en: "to begin with a particular aim",
    meaning_es: "proponerse un objetivo",
    example: "She set out to become a doctor.",
    separable: false,
    transitive: false,
    topic: "goals"
  },
  {
    id: "pv-044",
    phrasal_verb: "run out of",
    meaning_en: "to use all of something",
    meaning_es: "quedarse sin algo",
    example: "We ran out of milk.",
    separable: false,
    transitive: true,
    topic: "shopping"
  },
  {
    id: "pv-045",
    phrasal_verb: "run into",
    meaning_en: "to meet someone by chance",
    meaning_es: "encontrarse con alguien",
    example: "I ran into an old friend.",
    separable: false,
    transitive: true,
    topic: "relationships"
  },
  {
    id: "pv-046",
    phrasal_verb: "run over",
    meaning_en: "to hit someone or something with a vehicle",
    meaning_es: "atropellar",
    example: "The car ran over a cat.",
    separable: true,
    transitive: true,
    topic: "transport"
  },
  {
    id: "pv-047",
    phrasal_verb: "run away",
    meaning_en: "to escape from a place",
    meaning_es: "escapar",
    example: "The dog ran away.",
    separable: false,
    transitive: false,
    topic: "animals"
  },
  {
    id: "pv-048",
    phrasal_verb: "fill in",
    meaning_en: "to complete a form",
    meaning_es: "rellenar un formulario",
    example: "Fill in this form, please.",
    separable: true,
    transitive: true,
    topic: "admin"
  },
  {
    id: "pv-049",
    phrasal_verb: "find out",
    meaning_en: "to discover information",
    meaning_es: "descubrir información",
    example: "I found out the truth later.",
    separable: true,
    transitive: true,
    topic: "discovery"
  },
  {
    id: "pv-050",
    phrasal_verb: "figure out",
    meaning_en: "to understand or solve something",
    meaning_es: "entender o resolver algo",
    example: "I can't figure out this puzzle.",
    separable: true,
    transitive: true,
    topic: "learning"
  },
  {
    id: "pv-051",
    phrasal_verb: "work out",
    meaning_en: "to exercise; to solve",
    meaning_es: "hacer ejercicio; resolver",
    example: "She works out at the gym every day.",
    separable: false,
    transitive: false,
    topic: "health"
  },
  {
    id: "pv-052",
    phrasal_verb: "point out",
    meaning_en: "to indicate or draw attention to something",
    meaning_es: "señalar algo",
    example: "He pointed out my mistake.",
    separable: true,
    transitive: true,
    topic: "communication"
  },
  {
    id: "pv-053",
    phrasal_verb: "call off",
    meaning_en: "to cancel something",
    meaning_es: "cancelar algo",
    example: "They called off the match.",
    separable: true,
    transitive: true,
    topic: "sport"
  },
  {
    id: "pv-054",
    phrasal_verb: "call back",
    meaning_en: "to return a phone call",
    meaning_es: "devolver una llamada",
    example: "I'll call back later.",
    separable: true,
    transitive: true,
    topic: "communication"
  },
  {
    id: "pv-055",
    phrasal_verb: "check in",
    meaning_en: "to register at a hotel or airport",
    meaning_es: "registrarse en un hotel o aeropuerto",
    example: "We checked in at the hotel.",
    separable: false,
    transitive: false,
    topic: "travel"
  },
  {
    id: "pv-056",
    phrasal_verb: "check out",
    meaning_en: "to leave a hotel",
    meaning_es: "dejar el hotel",
    example: "We checked out before noon.",
    separable: false,
    transitive: false,
    topic: "travel"
  },
  {
    id: "pv-057",
    phrasal_verb: "drop off",
    meaning_en: "to take someone or something somewhere",
    meaning_es: "llevar a alguien o algo a un lugar",
    example: "I'll drop off the parcel at the post office.",
    separable: true,
    transitive: true,
    topic: "transport"
  },
  {
    id: "pv-058",
    phrasal_verb: "pick up",
    meaning_en: "to collect something; to learn",
    meaning_es: "recoger algo; aprender",
    example: "I'll pick up the tickets at eight.",
    separable: true,
    transitive: true,
    topic: "transport"
  },
  {
    id: "pv-059",
    phrasal_verb: "hang out",
    meaning_en: "to spend time relaxing",
    meaning_es: "pasar el rato",
    example: "We hung out at the beach.",
    separable: false,
    transitive: false,
    topic: "free time"
  },
  {
    id: "pv-060",
    phrasal_verb: "hang up",
    meaning_en: "to end a phone call",
    meaning_es: "colgar el teléfono",
    example: "Don't hang up yet.",
    separable: false,
    transitive: false,
    topic: "communication"
  },
  {
    id: "pv-061",
    phrasal_verb: "give in",
    meaning_en: "to surrender or stop resisting",
    meaning_es: "rendirse",
    example: "He finally gave in to their demands.",
    separable: false,
    transitive: false,
    topic: "conflict"
  },
  {
    id: "pv-062",
    phrasal_verb: "give away",
    meaning_en: "to donate something; to reveal",
    meaning_es: "regalar algo; revelar",
    example: "She gave away her old clothes.",
    separable: true,
    transitive: true,
    topic: "charity"
  },
  {
    id: "pv-063",
    phrasal_verb: "keep up with",
    meaning_en: "to stay at the same level as someone",
    meaning_es: "seguir el ritmo de alguien",
    example: "I can't keep up with the class.",
    separable: false,
    transitive: true,
    topic: "learning"
  },
  {
    id: "pv-064",
    phrasal_verb: "keep on",
    meaning_en: "to continue doing something",
    meaning_es: "seguir haciendo algo",
    example: "Keep on trying.",
    separable: false,
    transitive: false,
    topic: "habits"
  },
  {
    id: "pv-065",
    phrasal_verb: "cut down on",
    meaning_en: "to reduce the amount of something",
    meaning_es: "reducir la cantidad de algo",
    example: "You should cut down on sugar.",
    separable: false,
    transitive: true,
    topic: "health"
  },
  {
    id: "pv-066",
    phrasal_verb: "cut off",
    meaning_en: "to disconnect or interrupt",
    meaning_es: "cortar o interrumpir",
    example: "The phone was cut off.",
    separable: true,
    transitive: true,
    topic: "communication"
  },
  {
    id: "pv-067",
    phrasal_verb: "put away",
    meaning_en: "to tidy or store something",
    meaning_es: "guardar algo",
    example: "Put away your toys.",
    separable: true,
    transitive: true,
    topic: "home"
  },
  {
    id: "pv-068",
    phrasal_verb: "put down",
    meaning_en: "to place something; to criticize",
    meaning_es: "dejar algo; menospreciar",
    example: "Put down your bag.",
    separable: true,
    transitive: true,
    topic: "daily life"
  },
  {
    id: "pv-069",
    phrasal_verb: "turn into",
    meaning_en: "to become something different",
    meaning_es: "convertirse en algo",
    example: "The caterpillar turned into a butterfly.",
    separable: false,
    transitive: true,
    topic: "nature"
  },
  {
    id: "pv-070",
    phrasal_verb: "grow up",
    meaning_en: "to become an adult",
    meaning_es: "crecer",
    example: "I grew up in Madrid.",
    separable: false,
    transitive: false,
    topic: "family"
  },
  {
    id: "pv-071",
    phrasal_verb: "give back",
    meaning_en: "to return something to its owner",
    meaning_es: "devolver algo",
    example: "Give back the book when you finish.",
    separable: true,
    transitive: true,
    topic: "learning"
  },
  {
    id: "pv-072",
    phrasal_verb: "show up",
    meaning_en: "to arrive or appear",
    meaning_es: "aparecer o llegar",
    example: "He showed up two hours late.",
    separable: false,
    transitive: false,
    topic: "time"
  }
];

const allPhrasalVerbs = [...phrasalVerbs, ...phrasalVerbsExtra];

export default allPhrasalVerbs;
