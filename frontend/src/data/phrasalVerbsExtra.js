// Second batch of curated B2 phrasal verbs, added after reviewing the Twenix
// list. Definitions and examples are original; the list is used only as scope.
const phrasalVerbsExtra = [
  {
    id: "pv-073",
    phrasal_verb: "get in",
    meaning_en: "to enter a car or a small place",
    meaning_es: "entrar en un coche o lugar pequeño",
    example: "She got in the taxi and closed the door.",
    separable: false,
    transitive: true,
    topic: "transport"
  },
  {
    id: "pv-074",
    phrasal_verb: "get out",
    meaning_en: "to leave a car or a place",
    meaning_es: "salir de un coche o lugar",
    example: "He got out of the car to check the tyre.",
    separable: false,
    transitive: true,
    topic: "transport"
  },
  {
    id: "pv-075",
    phrasal_verb: "get back",
    meaning_en: "to return",
    meaning_es: "volver, regresar",
    example: "We got back home after midnight.",
    separable: false,
    transitive: false,
    topic: "travel"
  },
  {
    id: "pv-076",
    phrasal_verb: "get away",
    meaning_en: "to escape or take a short break",
    meaning_es: "escaparse o tomarse un descanso",
    example: "They got away for a few days in the mountains.",
    separable: false,
    transitive: false,
    topic: "travel"
  },
  {
    id: "pv-077",
    phrasal_verb: "get ahead",
    meaning_en: "to make progress in your career",
    meaning_es: "progresar profesionalmente",
    example: "She works hard to get ahead at work.",
    separable: false,
    transitive: false,
    topic: "work"
  },
  {
    id: "pv-078",
    phrasal_verb: "get through",
    meaning_en: "to finish something difficult; to reach someone by phone",
    meaning_es: "terminar algo difícil; comunicarse por teléfono",
    example: "I finally got through all the paperwork.",
    separable: false,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-079",
    phrasal_verb: "get down to",
    meaning_en: "to start focusing on something",
    meaning_es: "ponerse a hacer algo",
    example: "Let's get down to work.",
    separable: false,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-080",
    phrasal_verb: "get around",
    meaning_en: "to move from place to place",
    meaning_es: "moverse por un lugar",
    example: "It's easy to get around the city by bike.",
    separable: false,
    transitive: false,
    topic: "travel"
  },
  {
    id: "pv-081",
    phrasal_verb: "get together",
    meaning_en: "to meet socially",
    meaning_es: "reunirse",
    example: "We should get together for a coffee soon.",
    separable: false,
    transitive: false,
    topic: "free time"
  },
  {
    id: "pv-082",
    phrasal_verb: "get off",
    meaning_en: "to leave a bus, train or plane",
    meaning_es: "bajarse de un transporte",
    example: "We got off the train at the next stop.",
    separable: false,
    transitive: true,
    topic: "transport"
  },
  {
    id: "pv-083",
    phrasal_verb: "get on",
    meaning_en: "to board a bus, train or plane",
    meaning_es: "subirse a un transporte",
    example: "She got on the bus and sat by the window.",
    separable: false,
    transitive: true,
    topic: "transport"
  },
  {
    id: "pv-084",
    phrasal_verb: "take in",
    meaning_en: "to understand or absorb information",
    meaning_es: "asimilar información",
    example: "There was too much detail to take in at once.",
    separable: true,
    transitive: true,
    topic: "learning"
  },
  {
    id: "pv-085",
    phrasal_verb: "take out",
    meaning_en: "to remove something; to invite someone out",
    meaning_es: "sacar algo; invitar a salir",
    example: "He took out the rubbish before leaving.",
    separable: true,
    transitive: true,
    topic: "daily life"
  },
  {
    id: "pv-086",
    phrasal_verb: "take back",
    meaning_en: "to return something; to withdraw a statement",
    meaning_es: "devolver algo; retractarse",
    example: "I had to take back the shirt because it didn't fit.",
    separable: true,
    transitive: true,
    topic: "shopping"
  },
  {
    id: "pv-087",
    phrasal_verb: "take on",
    meaning_en: "to accept a responsibility; to hire someone",
    meaning_es: "asumir una responsabilidad; contratar",
    example: "She took on a second job to pay the bills.",
    separable: true,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-088",
    phrasal_verb: "take down",
    meaning_en: "to write down information; to dismantle",
    meaning_es: "apuntar información; desmontar",
    example: "The assistant took down my details.",
    separable: true,
    transitive: true,
    topic: "admin"
  },
  {
    id: "pv-089",
    phrasal_verb: "look out",
    meaning_en: "to be careful",
    meaning_es: "tener cuidado",
    example: "Look out! The floor is wet.",
    separable: false,
    transitive: false,
    topic: "safety"
  },
  {
    id: "pv-090",
    phrasal_verb: "look into",
    meaning_en: "to investigate something",
    meaning_es: "investigar algo",
    example: "The school is looking into the complaint.",
    separable: false,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-091",
    phrasal_verb: "look back",
    meaning_en: "to think about the past",
    meaning_es: "recordar el pasado",
    example: "When I look back, I realise how much I've changed.",
    separable: false,
    transitive: false,
    topic: "emotions"
  },
  {
    id: "pv-092",
    phrasal_verb: "look around",
    meaning_en: "to explore a place",
    meaning_es: "mirar alrededor, explorar",
    example: "We looked around the market for an hour.",
    separable: false,
    transitive: false,
    topic: "travel"
  },
  {
    id: "pv-093",
    phrasal_verb: "go back",
    meaning_en: "to return",
    meaning_es: "volver",
    example: "I need to go back to the office.",
    separable: false,
    transitive: false,
    topic: "work"
  },
  {
    id: "pv-094",
    phrasal_verb: "go ahead",
    meaning_en: "to proceed",
    meaning_es: "seguir adelante",
    example: "You can go ahead and start without me.",
    separable: false,
    transitive: false,
    topic: "communication"
  },
  {
    id: "pv-095",
    phrasal_verb: "go up",
    meaning_en: "to rise",
    meaning_es: "subir",
    example: "Prices have gone up again.",
    separable: false,
    transitive: false,
    topic: "money"
  },
  {
    id: "pv-096",
    phrasal_verb: "go down",
    meaning_en: "to fall or decrease",
    meaning_es: "bajar, disminuir",
    example: "The temperature went down at night.",
    separable: false,
    transitive: false,
    topic: "weather"
  },
  {
    id: "pv-097",
    phrasal_verb: "go with",
    meaning_en: "to match; to accompany",
    meaning_es: "combinar con; acompañar",
    example: "That tie goes with your suit.",
    separable: false,
    transitive: true,
    topic: "shopping"
  },
  {
    id: "pv-098",
    phrasal_verb: "come in",
    meaning_en: "to enter",
    meaning_es: "entrar",
    example: "Come in and sit down.",
    separable: false,
    transitive: false,
    topic: "daily life"
  },
  {
    id: "pv-099",
    phrasal_verb: "come out",
    meaning_en: "to become known; to be published",
    meaning_es: "salir a la luz; publicarse",
    example: "The truth came out in the end.",
    separable: false,
    transitive: false,
    topic: "communication"
  },
  {
    id: "pv-100",
    phrasal_verb: "come up",
    meaning_en: "to arise (a topic or opportunity)",
    meaning_es: "surgir",
    example: "A new problem came up during the meeting.",
    separable: false,
    transitive: false,
    topic: "work"
  },
  {
    id: "pv-101",
    phrasal_verb: "come over",
    meaning_en: "to visit someone's home",
    meaning_es: "pasar a visitar a alguien",
    example: "Why don't you come over for dinner?",
    separable: false,
    transitive: false,
    topic: "relationships"
  },
  {
    id: "pv-102",
    phrasal_verb: "come down with",
    meaning_en: "to become ill with something",
    meaning_es: "enfermarse de algo",
    example: "I think I'm coming down with a cold.",
    separable: false,
    transitive: true,
    topic: "health"
  },
  {
    id: "pv-103",
    phrasal_verb: "come off",
    meaning_en: "to succeed; to become detached",
    meaning_es: "salir bien; desprenderse",
    example: "The event came off without any problems.",
    separable: false,
    transitive: false,
    topic: "events"
  },
  {
    id: "pv-104",
    phrasal_verb: "come through",
    meaning_en: "to survive something difficult; to deliver as promised",
    meaning_es: "superar algo difícil; cumplir lo prometido",
    example: "She came through the operation very well.",
    separable: false,
    transitive: false,
    topic: "health"
  },
  {
    id: "pv-105",
    phrasal_verb: "turn around",
    meaning_en: "to face the opposite direction; to improve a situation",
    meaning_es: "darse la vuelta; dar un giro",
    example: "The company turned around after the new manager arrived.",
    separable: true,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-106",
    phrasal_verb: "turn over",
    meaning_en: "to flip something; to hand over control",
    meaning_es: "dar la vuelta; entregar",
    example: "Turn over the page to see the answers.",
    separable: true,
    transitive: true,
    topic: "learning"
  },
  {
    id: "pv-107",
    phrasal_verb: "turn out",
    meaning_en: "to result; to attend",
    meaning_es: "resultar; acudir",
    example: "The weather turned out better than expected.",
    separable: false,
    transitive: false,
    topic: "events"
  },
  {
    id: "pv-108",
    phrasal_verb: "turn to",
    meaning_en: "to ask someone for help",
    meaning_es: "recurrir a alguien",
    example: "She turned to her teacher for advice.",
    separable: false,
    transitive: true,
    topic: "relationships"
  },
  {
    id: "pv-109",
    phrasal_verb: "turn back",
    meaning_en: "to return in the direction you came from",
    meaning_es: "volver atrás",
    example: "It was too dark, so we turned back.",
    separable: false,
    transitive: false,
    topic: "travel"
  },
  {
    id: "pv-110",
    phrasal_verb: "make up",
    meaning_en: "to invent; to reconcile",
    meaning_es: "inventar; reconciliarse",
    example: "He made up an excuse for being late.",
    separable: true,
    transitive: true,
    topic: "communication"
  },
  {
    id: "pv-111",
    phrasal_verb: "make over",
    meaning_en: "to transform or renovate",
    meaning_es: "transformar; renovar",
    example: "They made over the old kitchen.",
    separable: true,
    transitive: true,
    topic: "home"
  },
  {
    id: "pv-112",
    phrasal_verb: "make up for",
    meaning_en: "to compensate for something",
    meaning_es: "compensar algo",
    example: "She worked late to make up for the lost time.",
    separable: false,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-113",
    phrasal_verb: "make into",
    meaning_en: "to convert something into something else",
    meaning_es: "convertir algo en otra cosa",
    example: "They made the garage into a studio.",
    separable: true,
    transitive: true,
    topic: "home"
  },
  {
    id: "pv-114",
    phrasal_verb: "make of",
    meaning_en: "to interpret or think about something",
    meaning_es: "interpretar algo",
    example: "What do you make of his decision?",
    separable: false,
    transitive: true,
    topic: "communication"
  },
  {
    id: "pv-115",
    phrasal_verb: "make do",
    meaning_en: "to manage with what you have",
    meaning_es: "arreglárselas con lo que hay",
    example: "We had no table, so we made do with the floor.",
    separable: false,
    transitive: false,
    topic: "daily life"
  },
  {
    id: "pv-116",
    phrasal_verb: "set back",
    meaning_en: "to delay; to cost money",
    meaning_es: "retrasar; costar dinero",
    example: "The storm set the project back by a week.",
    separable: true,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-117",
    phrasal_verb: "set in",
    meaning_en: "to begin and seem likely to continue",
    meaning_es: "instalarse (el mal tiempo o una situación)",
    example: "Winter set in early this year.",
    separable: false,
    transitive: false,
    topic: "weather"
  },
  {
    id: "pv-118",
    phrasal_verb: "set aside",
    meaning_en: "to reserve or save something",
    meaning_es: "reservar o ahorrar algo",
    example: "She set aside some money for the trip.",
    separable: true,
    transitive: true,
    topic: "money"
  },
  {
    id: "pv-119",
    phrasal_verb: "set down",
    meaning_en: "to put something down; to write something down",
    meaning_es: "dejar algo; anotar algo",
    example: "He set down his bag and sat down.",
    separable: true,
    transitive: true,
    topic: "daily life"
  },
  {
    id: "pv-120",
    phrasal_verb: "give out",
    meaning_en: "to distribute; to stop working",
    meaning_es: "repartir; agotarse",
    example: "The teacher gave out the exam papers.",
    separable: true,
    transitive: true,
    topic: "learning"
  },
  {
    id: "pv-121",
    phrasal_verb: "give off",
    meaning_en: "to emit light, heat or a smell",
    meaning_es: "emitir luz, calor u olor",
    example: "The lamp gives off a warm light.",
    separable: true,
    transitive: true,
    topic: "home"
  },
  {
    id: "pv-122",
    phrasal_verb: "give way",
    meaning_en: "to yield; to collapse",
    meaning_es: "ceder el paso; derrumbarse",
    example: "The old bridge gave way under the weight.",
    separable: false,
    transitive: false,
    topic: "transport"
  },
  {
    id: "pv-123",
    phrasal_verb: "cut out",
    meaning_en: "to remove by cutting; to stop eating something",
    meaning_es: "recortar; eliminar de la dieta",
    example: "The doctor told him to cut out salt.",
    separable: true,
    transitive: true,
    topic: "health"
  },
  {
    id: "pv-124",
    phrasal_verb: "cut back",
    meaning_en: "to reduce spending or consumption",
    meaning_es: "recortar gastos o consumo",
    example: "We need to cut back on unnecessary costs.",
    separable: false,
    transitive: false,
    topic: "money"
  },
  {
    id: "pv-125",
    phrasal_verb: "cut in",
    meaning_en: "to interrupt a conversation",
    meaning_es: "interrumpir una conversación",
    example: "Please don't cut in while I'm speaking.",
    separable: false,
    transitive: false,
    topic: "communication"
  },
  {
    id: "pv-126",
    phrasal_verb: "cut up",
    meaning_en: "to cut into pieces",
    meaning_es: "cortar en trozos",
    example: "She cut up the fruit for the children.",
    separable: true,
    transitive: true,
    topic: "food"
  },
  {
    id: "pv-127",
    phrasal_verb: "cut across",
    meaning_en: "to take a shorter route",
    meaning_es: "atajar",
    example: "We cut across the park to save time.",
    separable: false,
    transitive: true,
    topic: "travel"
  },
  {
    id: "pv-128",
    phrasal_verb: "cut into",
    meaning_en: "to interrupt; to reduce",
    meaning_es: "interrumpir; reducir",
    example: "The phone call cut into our meeting.",
    separable: false,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-129",
    phrasal_verb: "cut out for",
    meaning_en: "to be suited to something",
    meaning_es: "ser apto para algo",
    example: "He isn't cut out for a desk job.",
    separable: false,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-130",
    phrasal_verb: "cut off from",
    meaning_en: "to be isolated from",
    meaning_es: "quedar aislado de",
    example: "The village was cut off from the main road by snow.",
    separable: false,
    transitive: true,
    topic: "travel"
  },
  {
    id: "pv-131",
    phrasal_verb: "bring out",
    meaning_en: "to highlight; to publish",
    meaning_es: "resaltar; publicar",
    example: "That colour brings out the best in the room.",
    separable: true,
    transitive: true,
    topic: "home"
  },
  {
    id: "pv-132",
    phrasal_verb: "bring down",
    meaning_en: "to reduce; to make someone fall",
    meaning_es: "reducir; derribar",
    example: "We must bring down costs this year.",
    separable: true,
    transitive: true,
    topic: "money"
  },
  {
    id: "pv-133",
    phrasal_verb: "bring in",
    meaning_en: "to introduce; to generate income",
    meaning_es: "introducir; generar ingresos",
    example: "The new product brought in more customers.",
    separable: true,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-134",
    phrasal_verb: "bring forward",
    meaning_en: "to move an event to an earlier time",
    meaning_es: "adelantar un evento",
    example: "They brought the meeting forward to Monday.",
    separable: true,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-135",
    phrasal_verb: "bring back",
    meaning_en: "to return something; to evoke memories",
    meaning_es: "devolver algo; traer recuerdos",
    example: "This song brings back happy memories.",
    separable: true,
    transitive: true,
    topic: "emotions"
  },
  {
    id: "pv-136",
    phrasal_verb: "bring along",
    meaning_en: "to bring someone or something with you",
    meaning_es: "traer a alguien o algo contigo",
    example: "Bring along your swimming things.",
    separable: true,
    transitive: true,
    topic: "travel"
  },
  {
    id: "pv-137",
    phrasal_verb: "bring over",
    meaning_en: "to bring someone or something to a place",
    meaning_es: "traer a alguien o algo a casa",
    example: "I'll bring over some food later.",
    separable: true,
    transitive: true,
    topic: "relationships"
  },
  {
    id: "pv-138",
    phrasal_verb: "bring together",
    meaning_en: "to unite people",
    meaning_es: "reunir, unir",
    example: "The festival brought the whole town together.",
    separable: true,
    transitive: true,
    topic: "society"
  },
  {
    id: "pv-139",
    phrasal_verb: "call out",
    meaning_en: "to criticize publicly; to shout",
    meaning_es: "criticar públicamente; gritar",
    example: "The coach called out the player for being late.",
    separable: true,
    transitive: true,
    topic: "communication"
  },
  {
    id: "pv-140",
    phrasal_verb: "call up",
    meaning_en: "to phone someone; to evoke",
    meaning_es: "llamar por teléfono; evocar",
    example: "I'll call up the hotel to confirm.",
    separable: true,
    transitive: true,
    topic: "communication"
  },
  {
    id: "pv-141",
    phrasal_verb: "call on",
    meaning_en: "to ask someone to speak; to visit",
    meaning_es: "pedir la palabra; visitar",
    example: "The teacher called on me to answer.",
    separable: false,
    transitive: true,
    topic: "learning"
  },
  {
    id: "pv-142",
    phrasal_verb: "call for",
    meaning_en: "to require",
    meaning_es: "requerir",
    example: "This situation calls for a calm response.",
    separable: false,
    transitive: true,
    topic: "communication"
  },
  {
    id: "pv-143",
    phrasal_verb: "call in",
    meaning_en: "to ask someone to come; to phone work",
    meaning_es: "llamar a alguien; llamar al trabajo",
    example: "We had to call in a plumber.",
    separable: true,
    transitive: true,
    topic: "home"
  },
  {
    id: "pv-144",
    phrasal_verb: "call over",
    meaning_en: "to ask someone to come closer",
    meaning_es: "llamar para que se acerque",
    example: "She called the waiter over.",
    separable: true,
    transitive: true,
    topic: "food"
  },
  {
    id: "pv-145",
    phrasal_verb: "pick out",
    meaning_en: "to choose",
    meaning_es: "elegir",
    example: "She picked out a dress for the party.",
    separable: true,
    transitive: true,
    topic: "shopping"
  },
  {
    id: "pv-146",
    phrasal_verb: "pick on",
    meaning_en: "to treat someone unfairly",
    meaning_es: "meterse con alguien",
    example: "The older boys used to pick on him.",
    separable: false,
    transitive: true,
    topic: "relationships"
  },
  {
    id: "pv-147",
    phrasal_verb: "pick at",
    meaning_en: "to eat only small amounts",
    meaning_es: "comer poco, picotear",
    example: "He picked at his lunch without appetite.",
    separable: false,
    transitive: true,
    topic: "food"
  },
  {
    id: "pv-148",
    phrasal_verb: "pick yourself up",
    meaning_en: "to recover after a setback",
    meaning_es: "recuperarse",
    example: "After the setback, she picked herself up and tried again.",
    separable: true,
    transitive: true,
    topic: "emotions"
  },
  {
    id: "pv-149",
    phrasal_verb: "pick up on",
    meaning_en: "to notice something",
    meaning_es: "notar algo",
    example: "She picked up on the tension in the room.",
    separable: false,
    transitive: true,
    topic: "communication"
  },
  {
    id: "pv-150",
    phrasal_verb: "carry over",
    meaning_en: "to transfer to another time",
    meaning_es: "trasladar a otro periodo",
    example: "The remaining budget will carry over to next month.",
    separable: true,
    transitive: true,
    topic: "money"
  },
  {
    id: "pv-151",
    phrasal_verb: "carry off",
    meaning_en: "to succeed in doing something difficult",
    meaning_es: "lograr algo difícil",
    example: "She carried off the performance with confidence.",
    separable: true,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-152",
    phrasal_verb: "carry around",
    meaning_en: "to carry something with you",
    meaning_es: "llevar algo encima",
    example: "He carries around a notebook everywhere.",
    separable: true,
    transitive: true,
    topic: "daily life"
  },
  {
    id: "pv-153",
    phrasal_verb: "keep out",
    meaning_en: "to stay outside",
    meaning_es: "mantenerse fuera",
    example: "Keep out of the kitchen while I cook.",
    separable: false,
    transitive: false,
    topic: "home"
  },
  {
    id: "pv-154",
    phrasal_verb: "keep in",
    meaning_en: "to keep someone inside",
    meaning_es: "mantener a alguien dentro",
    example: "The children were kept in because of the storm.",
    separable: true,
    transitive: true,
    topic: "family"
  },
  {
    id: "pv-155",
    phrasal_verb: "keep back",
    meaning_en: "to hold back; to stay away",
    meaning_es: "retener; mantenerse alejado",
    example: "She kept back some information.",
    separable: true,
    transitive: true,
    topic: "communication"
  },
  {
    id: "pv-156",
    phrasal_verb: "keep down",
    meaning_en: "to keep something low; to control",
    meaning_es: "mantener bajo; controlar",
    example: "Try to keep your voice down.",
    separable: true,
    transitive: true,
    topic: "communication"
  },
  {
    id: "pv-157",
    phrasal_verb: "keep off",
    meaning_en: "to avoid something",
    meaning_es: "evitar algo",
    example: "Keep off the grass.",
    separable: false,
    transitive: true,
    topic: "daily life"
  },
  {
    id: "pv-158",
    phrasal_verb: "keep to",
    meaning_en: "to follow a plan or limit",
    meaning_es: "ceñirse a algo",
    example: "Please keep to the path.",
    separable: false,
    transitive: true,
    topic: "travel"
  },
  {
    id: "pv-159",
    phrasal_verb: "keep from",
    meaning_en: "to prevent",
    meaning_es: "evitar, impedir",
    example: "The rain kept us from going out.",
    separable: false,
    transitive: true,
    topic: "weather"
  },
  {
    id: "pv-160",
    phrasal_verb: "keep away",
    meaning_en: "to stay at a distance",
    meaning_es: "mantenerse alejado",
    example: "Keep away from the edge.",
    separable: false,
    transitive: false,
    topic: "safety"
  },
  {
    id: "pv-161",
    phrasal_verb: "see off",
    meaning_en: "to say goodbye to someone at a station or airport",
    meaning_es: "despedir a alguien",
    example: "We went to the airport to see her off.",
    separable: true,
    transitive: true,
    topic: "travel"
  },
  {
    id: "pv-162",
    phrasal_verb: "see to",
    meaning_en: "to take care of something",
    meaning_es: "encargarse de algo",
    example: "I'll see to the arrangements.",
    separable: false,
    transitive: true,
    topic: "work"
  },
  {
    id: "pv-163",
    phrasal_verb: "see through",
    meaning_en: "to recognize a lie or a deception",
    meaning_es: "no dejarse engañar",
    example: "She saw through his excuse immediately.",
    separable: false,
    transitive: true,
    topic: "communication"
  },
  {
    id: "pv-164",
    phrasal_verb: "see out",
    meaning_en: "to accompany someone out; to last until the end",
    meaning_es: "acompañar a la salida; aguantar hasta el final",
    example: "Let me see you out.",
    separable: true,
    transitive: true,
    topic: "relationships"
  },
  {
    id: "pv-165",
    phrasal_verb: "see over",
    meaning_en: "to inspect a place",
    meaning_es: "inspeccionar un lugar",
    example: "We saw over the flat before renting it.",
    separable: true,
    transitive: true,
    topic: "home"
  },
  {
    id: "pv-166",
    phrasal_verb: "see about",
    meaning_en: "to deal with something",
    meaning_es: "ocuparse de algo",
    example: "I'll see about booking the tickets.",
    separable: false,
    transitive: true,
    topic: "admin"
  }
];

export default phrasalVerbsExtra;
