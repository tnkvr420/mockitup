export const SCENE_PROMPTS = {
  generic: [
    "on a clean, minimalist white studio background with soft, realistic lighting and subtle shadows.",
    "on a modern wooden desk next to a sleek laptop, a notebook, and a cup of coffee in a bright, contemporary office.",
    "on a polished marble countertop in a luxurious, well-lit setting, next to a small green plant.",
    "on a rustic wooden table outdoors, with beautiful natural afternoon lighting and a blurred natural background.",
    "on a floating shelf against a textured concrete wall, giving it an industrial and chic look.",
    "in a retail setting, on a clean, well-organized shelf display with other complementary but out-of-focus items.",
    "on a dark slate surface to highlight its details in a close-up shot.",
    "on a sandy beach with the ocean waves softly blurred in the background, evoking a summer feel.",
  ],
  car: [
    "in a professional photo studio with dramatic, moody lighting.",
    "on a winding mountain road at sunset with lens flare.",
    "parked on a rain-slicked, neon-lit city street at night.",
    "in a high-tech, futuristic garage with polished concrete floors.",
    "speeding on a professional racetrack, with motion blur to convey speed.",
    "in a pristine, minimalist showroom with bright, even lighting.",
    "on a scenic coastal highway with the ocean in the background.",
  ],
  'drink-food': [
    "on a rustic wooden dining table, garnished and ready to serve, surrounded by thematic props.",
    "on a clean kitchen counter surrounded by fresh, colorful ingredients.",
    "being held by a person in a busy, atmospheric cafe setting.",
    "on a picnic blanket in a sunny park with soft, natural light.",
    "on a sleek bar counter with dramatic, low-key ambient lighting.",
    "in a styled shot for a food magazine photoshoot with clean composition.",
  ],
  clothing: [
    "on a mannequin in a high-end boutique window display with artistic lighting.",
    "in a flat lay composition on a textured wooden surface, surrounded by matching accessories.",
    "worn by a model in a vibrant, urban street style photoshoot.",
    "hanging on a minimalist clothing rack in a well-lit, Scandinavian-style room.",
    "folded neatly in a stack on a clean, solid color background.",
    "in a dynamic lifestyle shot at a scenic outdoor location like a forest or beach.",
  ],
  person: [
    "in a professional headshot against a neutral, out-of-focus studio background.",
    "in a candid, authentic lifestyle shot, interacting naturally with their environment.",
    "posing in a scenic outdoor location like a park or beach during the golden hour.",
    "in a modern, bright corporate office setting, looking confident and professional.",
    "in a creative, artistic portrait with dramatic shadows and lighting.",
    "captured in a dynamic action shot that conveys movement and energy.",
  ],
  jewelry: [
    "displayed on a luxurious black velvet cushion with focused, sparkling light.",
    "worn by an elegant, out-of-focus model to showcase how it looks on a person.",
    "resting on a piece of natural driftwood on a sandy surface.",
    "in a minimalist composition, placed inside a high-end, open jewelry box."
  ],
  cosmetics: [
      "arranged neatly on a clean, white marble vanity next to a cosmetic brush and a flower.",
      "with artistic water splashes around it on a reflective, dark surface.",
      "in a lifestyle shot, being held or applied by a model with flawless skin.",
      "as a flat lay on a soft pink background with some green leaves."
  ],
  electronics: [
      "on a sleek, modern desk next to a keyboard and a tablet, in a clean workspace.",
      "in a lifestyle setting, being used by a person on a couch in a cozy living room.",
      "on a futuristic, glowing pedestal against a dark, tech-inspired background.",
      "disassembled on a technician's workbench, showing its internal components."
  ],
  furniture: [
      "in a beautifully decorated, sunlit Scandinavian-style living room.",
      "isolated against a neutral studio background to emphasize its form and design.",
      "on a polished concrete floor in a modern industrial loft apartment.",
      "in an outdoor patio setting, surrounded by lush greenery."
  ]
};

export const BACKGROUND_OPTIONS: { [key: string]: { name: string; prompt: string } } = {
  studio_light: { name: 'Studio (Light)', prompt: 'on a clean, minimalist white studio background with soft, realistic lighting and subtle shadows.' },
  studio_dark: { name: 'Studio (Dark)', prompt: 'on a dark, reflective surface in a moody, professional studio setting with dramatic lighting.' },
  wood: { name: 'Wooden Surface', prompt: 'on a rustic wooden table, with beautiful natural afternoon lighting and a blurred background.' },
  marble: { name: 'Marble Counter', prompt: 'on a polished marble countertop in a luxurious, well-lit setting, next to a small green plant.' },
  urban: { name: 'Urban Street', prompt: 'on a concrete ledge with a blurred city street scene in the background at dusk.' },
  nature: { name: 'Forest', prompt: 'on a mossy rock in a lush forest with dappled sunlight filtering through the trees.' },
  beach: { name: 'Beach', prompt: 'on a sun-drenched sandy beach with gentle waves and a clear blue sky in the background.' },
  kitchen: { name: 'Kitchen Counter', prompt: 'on a clean, modern quartz kitchen countertop next to a bowl of fresh fruit.' },
  neon_city: { name: 'Neon City', prompt: 'on a wet asphalt surface reflecting vibrant neon city lights at night.' },
  silk: { name: 'Silk Fabric', prompt: 'draped on a luxurious, flowing silk fabric with soft, elegant folds.' }
};

export const ANGLES: { [key: string]: string } = {
  front: 'Front',
  side: 'Side',
  'top-down': 'Top-Down',
  '3-4-view': '3/4 View',
};
