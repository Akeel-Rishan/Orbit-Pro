import type { Article } from '../features/discovery';

type ApprovedArticleImage = {
  sourceUrl: string;
  url: string;
  displayUrl?: string;
  aspectRatio: number;
  description: string;
  credit: string;
};

const romanImageCredit =
  'Image: NASA, STScI, Caltech/IPAC. Image processing: Alyssa Pagan (STScI), Joseph DePasquale (STScI), Robert Hurt (Caltech/IPAC), Dario Fadda (STScI), Maxime Rizzo (NASA-GSFC).';

const nasaAeronautics =
  'https://www.nasa.gov/aeronautics/aeronautics-stem/bga/';
const nasaUploads = 'https://www.nasa.gov/wp-content/uploads/';
const nasaDiagramCredit = 'Illustration: NASA.';

// Match each reviewed article and asset. The content permissions specification
// records the source and reuse evidence for these entries.
const approvedImages = new Map<string, ApprovedArticleImage>([
  [
    'snapi:41402',
    {
      sourceUrl: `${nasaAeronautics}basic-object-motion/`,
      url: `${nasaUploads}2026/01/bmotion.jpg`,
      aspectRatio: 701 / 447,
      description: 'Diagram introducing the motion of an object.',
      credit: nasaDiagramCredit,
    },
  ],
  [
    'snapi:41403',
    {
      sourceUrl: `${nasaAeronautics}motion-of-free-falling-object/`,
      url: `${nasaUploads}2025/06/bga-motion-of-free-falling.jpg`,
      aspectRatio: 600 / 383,
      description: 'A ball and an airplane fall at the same rate in a vacuum.',
      credit: nasaDiagramCredit,
    },
  ],
  [
    'snapi:41404',
    {
      sourceUrl: `${nasaAeronautics}free-fall-without-air-resistance/`,
      url: `${nasaUploads}2025/06/bga-free-fall-without-air-resistance.jpg`,
      aspectRatio: 600 / 382,
      description:
        'A diagram showing the force of gravity on a falling object.',
      credit: nasaDiagramCredit,
    },
  ],
  [
    'snapi:41405',
    {
      sourceUrl: `${nasaAeronautics}falling-object-with-air-resistance/`,
      url: `${nasaUploads}2025/06/bga-falling-object-with-air-resistance.jpg`,
      aspectRatio: 600 / 382,
      description: 'A falling ball with arrows marking drag and weight.',
      credit: nasaDiagramCredit,
    },
  ],
  [
    'snapi:41406',
    {
      sourceUrl: `${nasaAeronautics}aircraft-motion-newtons-first-law/`,
      url: `${nasaUploads}2025/07/bga-aircraft-motion-newton1st-law.jpg`,
      aspectRatio: 600 / 383,
      description: 'An aircraft diagram with thrust, airspeed and drag arrows.',
      credit: nasaDiagramCredit,
    },
  ],
  [
    'snapi:41407',
    {
      sourceUrl: `${nasaAeronautics}aircraft-translations/`,
      url: `${nasaUploads}2025/07/bga-aircraft-translations.jpg`,
      aspectRatio: 600 / 384,
      description: 'Two airplanes mark the initial and final positions.',
      credit: nasaDiagramCredit,
    },
  ],
  [
    'snapi:41408',
    {
      sourceUrl: `${nasaAeronautics}airplane-parts-and-function/`,
      url: `${nasaUploads}2026/01/airplane-parts-call-ou-16x9-1.jpg`,
      aspectRatio: 2943 / 1818,
      description: 'A labeled diagram of the parts of an airplane.',
      credit: nasaDiagramCredit,
    },
  ],
  [
    'snapi:41409',
    {
      sourceUrl: `${nasaAeronautics}fuselage/`,
      url: `${nasaUploads}2026/02/airplane-parts-fuselage.jpg`,
      aspectRatio: 2563 / 1537,
      description: 'An airplane with its fuselage and cockpit labeled.',
      credit: nasaDiagramCredit,
    },
  ],
  [
    'snapi:41410',
    {
      sourceUrl: `${nasaAeronautics}winglets/`,
      url: `${nasaUploads}2026/05/airplane-parts-winglets.jpg`,
      aspectRatio: 2909 / 2031,
      description: 'Two airplanes compare wings with and without winglets.',
      credit: nasaDiagramCredit,
    },
  ],
  [
    'snapi:41411',
    {
      sourceUrl: `${nasaAeronautics}ailerons/`,
      url: `${nasaUploads}2026/05/ailerons.jpg`,
      aspectRatio: 3300 / 2550,
      description: 'A diagram labels an airplane’s left and right ailerons.',
      credit: nasaDiagramCredit,
    },
  ],
  [
    'snapi:41164',
    {
      sourceUrl:
        'https://science.nasa.gov/earth/earth-observatory/twin-cyclones-opposite-spin/',
      url: 'https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/twin-cyclones,-opposite-spin/twincyclones_vir_20261210.jpg',
      aspectRatio: 1280 / 948,
      description:
        'Two tropical cyclones spiral in opposite directions on either side of the equator in the Indian Ocean.',
      credit:
        'Image: NASA Earth Observatory / Michala Garrison. VIIRS data from NASA EOSDIS LANCE and GIBS/Worldview, and the Joint Polar Satellite System.',
    },
  ],
  [
    'snapi:41163',
    {
      sourceUrl:
        'https://science.nasa.gov/image-article/apod-2026-december-11-galaxies-in-the-furnace/',
      url: 'https://assets.science.nasa.gov/dynamicimage/assets/science/cds/apod/apod/2026/december/2000x1321NGRST_Fornax.jpg',
      aspectRatio: 2000 / 1321,
      description:
        'Roman Space Telescope image of the nearby galaxies Fornax A and NGC 1317, surrounded by faint stars and more distant galaxies.',
      credit: romanImageCredit,
    },
  ],
  [
    'snapi:41159',
    {
      sourceUrl:
        'https://www.nasa.gov/missions/station/iss-research/nasas-space-station-research-advances-future-moon-mars-infrastructure/',
      url: 'https://www.nasa.gov/wp-content/uploads/2026/12/iss066e078282medium.jpg',
      aspectRatio: 3 / 2,
      description:
        'Astronaut Tom Marshburn reaches into an experiment module on the International Space Station to study how alloys solidify in microgravity.',
      credit: 'Photo: NASA.',
    },
  ],
  [
    'snapi:41158',
    {
      sourceUrl:
        'https://www.nasa.gov/image-article/replica-spacesuit-at-embassy-of-italy/',
      url: 'https://www.nasa.gov/wp-content/uploads/2026/12/55696944157-65bb477c31-o.jpg',
      displayUrl:
        'https://www.nasa.gov/wp-content/uploads/2026/12/55696944157-65bb477c31-o.jpg?w=1280',
      aspectRatio: 3 / 2,
      description:
        'Close-up of the patches and colored valves on a replica spacesuit at the Embassy of Italy.',
      credit: 'Photo: NASA / Aubrey Gemignani.',
    },
  ],
  [
    'snapi:41142',
    {
      sourceUrl:
        'https://spacenews.com/space-force-targets-budget-and-procurement-rules-in-next-phase-of-reforms/',
      url: 'https://i0.wp.com/spacenews.com/wp-content/uploads/2026/12/261208-F-AT849-5349-scaled.jpg?fit=1024%2C681&ssl=1',
      displayUrl:
        'https://d1ldvf68ux039x.cloudfront.net/thumbs/photos/2612/10143239/1000w_q95.jpg',
      aspectRatio: 999 / 665,
      description:
        'Gen. Douglas Schiess speaks during a Space Force conference in Orlando.',
      credit:
        'U.S. Air Force photo by Senior Airman Malia Heemsoth, via DVIDS. The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.',
    },
  ],
  [
    'snapi:41138',
    {
      sourceUrl:
        'https://www.nasa.gov/centers-and-facilities/langley/nasas-hicam-project-advances-aircraft-manufacturing-technologies/',
      url: 'https://www.nasa.gov/wp-content/uploads/2026/12/november-2026-group-photo.jpg',
      displayUrl:
        'https://www.nasa.gov/wp-content/uploads/2026/12/november-2026-group-photo.jpg?w=1280',
      aspectRatio: 3 / 2,
      description:
        'Participants in NASA’s HiCAM fall technical review stand outdoors in rows at Langley Research Center.',
      credit: 'Photo: NASA.',
    },
  ],
  [
    'snapi:41136',
    {
      sourceUrl:
        'https://science.nasa.gov/earth/earth-observatory/a-wet-turnaround-for-the-four-corners/',
      url: 'https://assets.science.nasa.gov/dynamicimage/assets/science/esd/eo/images/iotd/2026/drought-and-then-deluge-for-the-four-corners/fourcornersgws_grc_20260907.jpg',
      aspectRatio: 1280 / 1274,
      description:
        'A shallow groundwater map shows widespread low groundwater wetness across the Four Corners states in early September 2026.',
      credit:
        'Image: NASA Earth Observatory / Michala Garrison. GRACE-FO data from the National Drought Mitigation Center at the University of Nebraska–Lincoln.',
    },
  ],
  [
    'snapi:41135',
    {
      sourceUrl:
        'https://science.nasa.gov/image-article/apod-2026-december-10-toward-the-galactic-center-with-roman/',
      url: 'https://assets.science.nasa.gov/dynamicimage/assets/science/cds/apod/apod/2026/december/STScI-01M91239P2E7R443PXVB8R7Y3H.jpg',
      aspectRatio: 1157 / 1280,
      description:
        'Roman Space Telescope mosaic of the Milky Way’s center, with dense fields of stars and a smoky band of dust.',
      credit: romanImageCredit,
    },
  ],
]);

export function approvedArticleImage(article: Article) {
  const image = approvedImages.get(article.id);
  if (
    image &&
    image.sourceUrl === article.sourceUrl &&
    image.url === article.imageUrl
  )
    return {
      url: image.displayUrl ?? image.url,
      aspectRatio: image.aspectRatio,
      description: image.description,
      credit: image.credit,
    };
}
