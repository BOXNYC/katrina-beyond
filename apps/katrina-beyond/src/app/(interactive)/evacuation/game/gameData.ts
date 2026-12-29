import { ART } from "./types";
import type { Cluster, PackStep, PanelLine, SceneStep, Section, Step } from "./types";

export const SETTLE_MS = 700;
/** Quiet time before "Still here?" appears, then how long it waits before starting over. */
export const IDLE_PROMPT_MS = 90_000;
export const IDLE_COUNTDOWN_MS = 20_000;
export const DRIVE_MS = 4000;

const SIZES: Record<string, [number, number]> = {
  "kit/batteries.png": [228, 212],
  "kit/first-aid.png": [418, 303],
  "kit/flashlight.png": [479, 261],
  "kit/food.png": [447, 350],
  "kit/games-and-books.png": [532, 338],
  "kit/matches-and-lighter.png": [494, 277],
  "kit/medication.png": [425, 313],
  "kit/opener.png": [434, 292],
  "kit/radio.png": [442, 351],
  "kit/water.png": [412, 324],
  "backpack/clothes.png": [437, 400],
  "backpack/insurance.png": [364, 436],
  "backpack/license.png": [408, 280],
  "backpack/money.png": [474, 296],
  "backpack/phone.png": [449, 350],
  "backpack/soap.png": [339, 213],
  "backpack/toothbrush.png": [538, 129],
  "backpack/toothpaste.png": [367, 141],
  "backpack/tuna.png": [367, 280],
  "vehicle/clustered-a-cell-batteries.png": [781, 931],
  "vehicle/dry-bag.png": [481, 394],
  "vehicle/mylar-sleeping-bag.png": [423, 408],
  "vehicle/poncho.png": [320, 418],
  "vehicle/portable-single-burner-gas-stove-cutout.png": [1675, 834],
  "vehicle/shovel.png": [524, 424],
  "vehicle/tarp.png": [572, 348],
  "vehicle/trauma-kit.png": [487, 429],
  "misc/battery.png": [1349, 966],
  "misc/bold-cartoon-dslr-camera.png": [1255, 863],
  "misc/boston-terrier-with-red-collar.png": [1472, 1068],
  "misc/living-room.png": [674, 449],
  "misc/rugged-warm-glow-led-lantern.png": [533, 975],
  "misc/sunlit-southern-cottage-with-spanish-moss.png": [1536, 1024],
  "misc/white-usb-c-charger-and-cable-set.png": [1340, 786],
};

const MAX_W = 320;
const MAX_H = 140;
const OVERLAP = 0.12;

/** Items are a path or [path, relative height]; laid out left to right, overlapping slightly, centred vertically. */
type Item = string | [string, number];

function cluster(items: Item[], maxH = MAX_H): Cluster {
  const parts = items.map((it) => {
    const [path, k] = typeof it === "string" ? [it, 1] : it;
    const [nw, nh] = SIZES[path];
    return { path, k, w: (nw / nh) * k };
  });
  const units = parts.reduce((sum, p, i) => sum + (i === 0 ? p.w : p.w * (1 - OVERLAP)), 0);
  const tallest = Math.max(...parts.map((p) => p.k));
  const s = Math.min(maxH / tallest, MAX_W / units);
  const h = tallest * s;
  let x = 0;
  const images = parts.map((p, i) => {
    const iw = p.w * s;
    const ih = p.k * s;
    const img = { src: `${ART}/${p.path}`, x, y: (h - ih) / 2, w: iw, h: ih };
    x += i < parts.length - 1 ? iw * (1 - OVERLAP) : iw;
    return img;
  });
  return { w: Math.round(x), h: Math.round(h), images };
}

/**
 * Cluster laid out from sizes measured in the demo video: [path, rendered height in stage px, gap to the previous item
 * (negative = overlap)]. Items are centred vertically on the cluster.
 */
type Placed = [path: string, h: number, gap?: number];

function layout(items: Placed[]): Cluster {
  let x = 0;
  const parts = items.map(([path, h, gap = 0], i) => {
    const [nw, nh] = SIZES[path];
    const w = (nw / nh) * h;
    if (i > 0) x += gap;
    const part = { path, x, w, h };
    x += w;
    return part;
  });
  const h = Math.max(...parts.map((p) => p.h));
  return {
    w: Math.round(x),
    h: Math.round(h),
    images: parts.map((p) => ({ src: `${ART}/${p.path}`, x: p.x, y: (h - p.h) / 2, w: p.w, h: p.h })),
  };
}

const pack = (rowId: string, items: Placed[], ...caption: string[]): PackStep => ({
  kind: "pack",
  rowId,
  cluster: layout(items),
  caption,
});

const rows = (prefix: string, labels: string[]) => labels.map((label, i) => ({ id: `${prefix}${i + 1}`, label }));

const L = (text: string, gap?: boolean): PanelLine => (gap ? { text, gap } : { text });
const B = (text: string, gap?: boolean): PanelLine => (gap ? { text, bold: true, gap } : { text, bold: true });

const message = (holdMs: number, lines: PanelLine[], extra: { arrow?: boolean; stagger?: number } = {}): Step => ({
  kind: "message",
  lines,
  holdMs,
  ...extra,
});

const BULLETS = [
  L("- Avoid downed power lines and standing water"),
  L("- Stay connected with latest news and alerts"),
  L("- Always use your best judgement... Be smart!"),
];

const scene = (
  rowId: string,
  tool: SceneStep["tool"],
  action: SceneStep["action"],
  panelImage: string,
  lines: PanelLine[],
  autoCompleteMs?: number,
): SceneStep => ({
  kind: "scene",
  rowId,
  tool,
  action,
  panelImage,
  lines,
  ...(autoCompleteMs ? { autoCompleteMs } : {}),
});

const kitRows = rows("kit", [
  "Four days of water & non-perishable food",
  "Manual can opener",
  "Battery backup and chargers",
  "Flashlight, portable light & extra batteries",
  "Matches & lighter",
  "First Aid Kit & one week supply of medications",
  "Photograph home for insurance purposes",
  "Radio (battery operated or hand crank)",
  "Books & games",
]);

const houseRows = [
  { id: "pet", label: "Bring pets inside" },
  { id: "chair", label: "Bring furniture inside" },
  { id: "flowers", label: "Bring flower pots inside" },
  { id: "garbage", label: "Secure and store garbage cans safely" },
  { id: "shutters", label: "Close shutters" },
  { id: "leaves", label: "Clean leaders & gutters" },
  { id: "drain", label: "Clear storm drains" },
  { id: "tree", label: "Consult a tree specialist" },
];

const footRows = rows("foot", [
  "Emergency cash",
  "Insurance policy & identification",
  "Change of clothes",
  "Soap & toothbrush",
  "Canned tuna fish",
  "Flashlight & batteries",
  "Phone & charger",
  "Hand crank radio",
]);

const carRows = rows("car", [
  "Long supply of canned goods & water",
  "Long supply of clothing",
  "Lantern, flashlight, A + D cell batteries",
  "Mylar sleeping bag & 4x6 tarp",
  "First aid & trauma kits, medication",
  "Poncho & large 20 liter dry bag",
  "Crank radio & power bank",
  "Camping stove & folding shovel",
]);

const k = (i: number) => kitRows[i - 1].id;
const f = (i: number) => footRows[i - 1].id;
const c = (i: number) => carRows[i - 1].id;

/**
 * The foot and car sections each begin with an alert step (step 0) that shares the section's title and checklist;
 * the renderer hides title and checklist while the current step is an alert.
 */
export const SECTIONS: Section[] = [
  {
    id: "kit",
    title: "BUILD YOUR SURVIVAL KIT",
    checklist: kitRows,
    container: "bin",
    steps: [
      message(5000, [
        L("Long before a storm arrives, make sure"),
        L("to stock essential items and build your..."),
        B("“Shelter in Place Survival Kit” !"),
      ]),
      message(3500, [L("Drag and drop survival contents into bin")], { arrow: true }),
      pack(k(1), [["kit/food.png", 172], ["kit/water.png", 150, -18]], "Did you know you'll need at least four", "gallons of water per person for four days ?"),
      pack(k(2), [["kit/opener.png", 150]], "A manual can opener is a must !"),
      pack(k(3), [["misc/battery.png", 170], ["misc/white-usb-c-charger-and-cable-set.png", 95, -31]], "A portable battery backup for small", "devices can be very useful"),
      pack(
        k(4),
        [["kit/flashlight.png", 131], ["kit/batteries.png", 95, -80], ["misc/rugged-warm-glow-led-lantern.png", 156, 23]],
        "Flashlight & Portable Lantern are essential",
        "for when power goes out !",
      ),
      pack(k(5), [["kit/matches-and-lighter.png", 145]], "Always keep a supply of matches,", "and lighters on hand"),
      pack(k(6), [["kit/first-aid.png", 125], ["kit/medication.png", 142, 10]], "Pack a well stocked first aid kit and", "a week's worth of any prescription medication"),
      pack(
        k(7),
        [["misc/bold-cartoon-dslr-camera.png", 100], ["misc/sunlit-southern-cottage-with-spanish-moss.png", 95, 8], ["misc/living-room.png", 85, -25]],
        "Photograph and document your home",
        "conditions before potential storm damage",
      ),
      pack(k(8), [["kit/radio.png", 158]], "Always have a radio on hand to recieve", "emergency messaging !"),
      pack(k(9), [["kit/games-and-books.png", 175]], "Books and games help pass the time", "without using power"),
      message(5500, [
        B("Congratulations!"),
        L("Your Survival Kit is ready"),
        L("Be sure to keep in", true),
        L("a safe and dry location"),
      ]),
    ],
  },
  {
    id: "house",
    title: "PREPARE YOUR HOUSE FOR THE STORM",
    checklist: houseRows,
    steps: [
      message(4500, [
        B("A storm is coming!"),
        B("Let's take action and prepare your home", true),
        B("for any possible storm damage"),
      ]),
      scene("pet", "drag", "drag", `${ART}/misc/boston-terrier-with-red-collar.png`, [
        B("Pets are family! Keep them safe"),
        B("inside during storms"),
        L("Drag & Drop the Boston Terrier", true),
        L("inside the house"),
      ]),
      scene("chair", "drag", "drag", `${ART}/misc/cream-wooden-rocking-chair-isolated.png`, [
        B("Loose furniture can cause major damage"),
        B("if left outside during a storm"),
        L("Drag & Drop the rocking chair", true),
        L("inside the house"),
      ]),
      scene("flowers", "drag", "drag", `${ART}/misc/flower-pot.png`, [
        B("Flower pots can cause major damage"),
        B("if left outside during a storm"),
        L("Drag & Drop the flowers", true),
        L("inside the house"),
      ]),
      scene("garbage", "drag", "drag", `${ART}/prep/garbage-can.png`, [
        B("Loose garbage cans are best secured"),
        B("and stored safely away from streets"),
        L("Drag & Drop garbage can", true),
        L("and store behind house"),
      ]),
      scene("shutters", "tap", "tap", `${ART}/misc/window.png`, [
        B("Exposed windows can create a safety hazard"),
        B("and damage home interiors"),
        L("Tap on each window to", true),
        L("safely close shutters"),
      ]),
      scene("leaves", "lasso", "lasso", `${ART}/prep/leaves-panel.png`, [
        B("Clogged leaders and gutters cause"),
        B("major interior flooding"),
        L("Draw lasso around leaves on roof", true),
        L("to remove leaves"),
      ]),
      scene("drain", "lasso", "lasso", `${ART}/misc/wet-autumn-leaves-on-rusted-storm-drain.png`, [
        B("Clogged sewer drains cause"),
        B("major street flooding"),
        L("Draw lasso around sewer drain", true),
        L("to remove debris"),
      ]),
      scene(
        "tree",
        "tap",
        "none",
        `${ART}/misc/tree-limb.png`,
        [
          B("Take no action!"),
          B("Oak trees are a protected species"),
          L("Always consult a tree specialist", true),
          L("before removal of large tree limbs"),
        ],
        10000,
      ),
    ],
  },
  {
    id: "foot",
    title: "EVACUATE BY FOOT - PREPARE YOUR BACKPACK",
    checklist: footRows,
    container: "backpack",
    steps: [
      {
        kind: "alert",
        lines: [
          B("ALERT!... A storm is coming and an evacuation order is in effect"),
          L("You may need to find a shelter"),
          L("or even leave by train"),
          L("Look for EvacuSpot train locations"),
        ],
        rightImage: `${ART}/ui/evacuspot.png`,
        holdMs: 6000,
      },
      message(5000, [
        B("You'll be moving to safer ground by FOOT"),
        L("Be sure to stay connected to news alerts"),
        B("Fill your backpack with only essential needs", true),
      ]),
      message(3500, [L("Drag and drop survival contents into backpack")], { arrow: true }),
      pack(f(1), [["backpack/money.png", 152]], "Make sure to have emergency", "cash on hand"),
      pack(f(2), [["backpack/license.png", 92], ["backpack/insurance.png", 180, 10]], "Bring a copy of your insurance policy", "and identification"),
      pack(f(3), [["backpack/clothes.png", 167]], "Pack a clean change of clothes"),
      pack(f(4), [["backpack/soap.png", 90], ["backpack/toothpaste.png", 45, -40], ["backpack/toothbrush.png", 38, -40]], "Soap and toothbrush is a good idea"),
      pack(f(5), [["backpack/tuna.png", 150], ["backpack/tuna.png", 150, -50]], "Canned tuna fish is a good choice", "becuase it's small and easy to pack"),
      pack(f(6), [["kit/flashlight.png", 131], ["kit/batteries.png", 95, -80]], "Bring your flashlight and batteries"),
      pack(f(7), [["backpack/phone.png", 150], ["misc/white-usb-c-charger-and-cable-set.png", 95, -20]], "A cell phone and charger are essential", "items to have"),
      pack(f(8), [["kit/radio.png", 162]], "Bring a hand-crank radio for news", "updates during your evacuation"),
      message(1200 * 4 + 3500, [B("Your backpack is ready! Just remember..."), ...BULLETS], { stagger: 1200 }),
    ],
  },
  {
    id: "car",
    title: "EVACUATE BY VEHICLE - PACK YOUR CAR",
    checklist: carRows,
    container: "car",
    steps: [
      {
        kind: "alert",
        lines: [
          B("A bigger storm is coming!"),
          L("Let's pack the car for possibly a"),
          L("longer time away from home"),
        ],
        rightImage: `${ART}/ui/car-and-highway.png`,
        holdMs: 5000,
      },
      message(5000, [
        L("You'll be driving to a safer location"),
        L("Be sure to stay connected to news alerts"),
        L("Check with friends or family if they need help too", true),
      ]),
      message(3500, [L("Drag and drop survival contents into car")], { arrow: true }),
      pack(c(1), [["kit/food.png", 172], ["kit/water.png", 150, -18]], "Pack plenty of water and", "non-perishable food"),
      pack(c(2), [["backpack/clothes.png", 165]], "Pack a long supply of clothing"),
      pack(
        c(3),
        [
          ["kit/flashlight.png", 131],
          ["kit/batteries.png", 95, -80],
          ["misc/rugged-warm-glow-led-lantern.png", 156, 23],
          ["vehicle/clustered-a-cell-batteries.png", 98, 13],
        ],
        "Bring flashlight, A & D cell batteries",
        "and lantern light",
      ),
      pack(c(4), [["vehicle/tarp.png", 137], ["vehicle/mylar-sleeping-bag.png", 164, 8]], "Bring a mylar sleeping bag and 4' x 6' tarp"),
      pack(c(5), [["kit/medication.png", 100], ["kit/first-aid.png", 132, -50], ["vehicle/trauma-kit.png", 136, 36]], "Bring all medical supplies including", "first aid kit and trauma pads"),
      pack(c(6), [["vehicle/poncho.png", 168], ["vehicle/dry-bag.png", 156, 10]], "Pack ponchos and a large, 20 liter dry bag"),
      pack(
        c(7),
        [["misc/battery.png", 170], ["misc/white-usb-c-charger-and-cable-set.png", 95, -31], ["kit/radio.png", 162, 18]],
        "Your power bank, crank radio, phone",
        "and charger are all essential items",
      ),
      pack(
        c(8),
        [["vehicle/portable-single-burner-gas-stove-cutout.png", 110], ["vehicle/shovel.png", 160, -10]],
        "A camping stove and folding shovel",
        "are good to have too",
      ),
      message(1200 * 4 + 3500, [B("Your car is ready! Just remember..."), ...BULLETS], { stagger: 1200 }),
    ],
  },
  {
    id: "pet",
    title: "",
    checklist: [],
    container: "car",
    steps: [
      message(4000, [L("Congratulations! Are you ready to go?"), B("Not so fast!"), L("Never leave pets behind...")]),
      message(3500, [L("Put your pup safely in the car")], { arrow: true }),
      {
        kind: "pack",
        rowId: "pet",
        cluster: cluster(["misc/boston-terrier-with-red-collar.png"], 160),
        caption: [],
      },
    ],
  },
  {
    id: "end",
    title: "",
    checklist: [],
    steps: [message(8000, [B("Good Luck and Stay Safe!")])],
  },
];
