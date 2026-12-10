// The 10 StudyScout locations. Values come from PLAN.md section 5.
// Megha's values (noise, crowd, study type, outlets, CUB and Spark hours) win over research.

export type Level = "Low" | "Moderate" | "High";
export type Noise = Level; // Low / Moderate / High, same scale as crowd and outlets
export type StudyType = "Individual" | "Group" | "Both";
export type Category =
  | "Library"
  | "Coffee shop"
  | "Campus building"
  | "Student union"
  | "Student center"
  | "Public library";

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

/**
 * One day's hours, as 24h "HH:MM" strings.
 * "closed" = closed all day. null = unknown ("Unknown, check before you go").
 * If close is earlier than open, the place closes after midnight.
 */
export type DayHours = { open: string; close: string } | "closed" | null;

export interface Location {
  id: string;
  name: string;
  category: Category;
  onCampus: boolean;
  address: string;
  description: string;
  noise: Noise;
  crowd: Level;
  studyType: StudyType;
  wifi: boolean | null; // null = unknown
  wifiNote?: string;
  outlets: Level | null; // null = unknown
  image?: string; // optional photo; the placeholder banner is used when absent
  hours: Record<DayKey, DayHours>;
  hoursSource: string;
}

const h = (open: string, close: string): DayHours => ({ open, close });

const CUB_HOURS: Record<DayKey, DayHours> = {
  mon: h("07:30", "21:00"),
  tue: h("07:30", "21:00"),
  wed: h("07:30", "21:00"),
  thu: h("07:30", "21:00"),
  fri: h("07:30", "22:00"),
  sat: h("10:00", "22:00"),
  sun: h("10:00", "21:00"),
};

const WSU_WIFI = "WSU Wireless (WSU login). Visitors can use WSU Guest.";

export const locations: Location[] = [
  {
    id: "spark",
    name: "Spark (Academic Innovation Hub)",
    category: "Campus building",
    onCampus: true,
    address: "WSU Pullman campus",
    description:
      "A modern classroom building with open seating areas for solo work and group projects.",
    noise: "Moderate",
    crowd: "Moderate",
    studyType: "Both",
    wifi: true,
    wifiNote: WSU_WIFI,
    outlets: "Moderate",
    hours: {
      mon: h("07:30", "22:00"),
      tue: h("07:30", "22:00"),
      wed: h("07:30", "22:00"),
      thu: h("07:30", "22:00"),
      fri: h("07:30", "22:00"),
      sat: "closed",
      sun: "closed",
    },
    hoursSource: "Building hours, verified by the StudyScout team",
  },
  {
    id: "holland-terrell-libraries",
    name: "Holland/Terrell Libraries",
    category: "Library",
    onCampus: true,
    address: "WSU Pullman campus",
    description:
      "WSU's main library, with quiet floors for focused study and spaces for group work.",
    noise: "Low",
    crowd: "Moderate",
    studyType: "Both",
    wifi: true,
    wifiNote: WSU_WIFI,
    outlets: "High",
    hours: {
      mon: h("07:30", "21:45"),
      tue: h("07:30", "21:45"),
      wed: h("07:30", "21:45"),
      thu: h("07:30", "21:45"),
      fri: h("07:30", "19:45"),
      sat: h("11:00", "19:45"),
      sun: h("11:00", "21:45"),
    },
    hoursSource: "WSU Libraries posted hours",
  },
  {
    id: "owen-library",
    name: "Owen Science & Engineering Library",
    category: "Library",
    onCampus: true,
    address: "WSU Pullman campus",
    description: "A quiet, low-traffic science and engineering library. Good for solo focus.",
    noise: "Low",
    crowd: "Low",
    studyType: "Both",
    wifi: true,
    wifiNote: WSU_WIFI,
    outlets: "High",
    hours: {
      mon: h("10:00", "17:45"),
      tue: h("10:00", "17:45"),
      wed: h("10:00", "17:45"),
      thu: h("10:00", "17:45"),
      fri: h("10:00", "17:45"),
      sat: "closed",
      sun: "closed",
    },
    hoursSource: "WSU Libraries posted hours",
  },
  {
    id: "cub-quiet-lounge",
    name: "CUB Quiet Lounge",
    category: "Student union",
    onCampus: true,
    address: "Compton Union Building (CUB), WSU Pullman campus",
    description: "A quiet lounge inside the CUB for individual study.",
    noise: "Low",
    crowd: "Low",
    studyType: "Individual",
    wifi: true,
    wifiNote: WSU_WIFI,
    outlets: "High",
    hours: CUB_HOURS,
    hoursSource: "Building hours, verified by the StudyScout team",
  },
  {
    id: "cub-common-area",
    name: "CUB Common Area",
    category: "Student union",
    onCampus: true,
    address: "Compton Union Building (CUB), WSU Pullman campus",
    description: "The busy main seating area of the CUB, close to food and coffee.",
    noise: "High",
    crowd: "High",
    studyType: "Both",
    wifi: true,
    wifiNote: WSU_WIFI,
    outlets: "High",
    hours: CUB_HOURS,
    hoursSource: "Building hours, verified by the StudyScout team",
  },
  {
    id: "chinook-student-center",
    name: "Chinook Student Center",
    category: "Student center",
    onCampus: true,
    address: "WSU Pullman campus",
    description: "A student center with study tables and lounge seating, open early and late.",
    noise: "Moderate",
    crowd: "Moderate",
    studyType: "Both",
    wifi: true,
    wifiNote: WSU_WIFI,
    outlets: "Moderate",
    hours: {
      mon: h("05:30", "22:30"),
      tue: h("05:30", "22:30"),
      wed: h("05:30", "22:30"),
      thu: h("05:30", "22:30"),
      fri: h("05:30", "22:30"),
      sat: h("05:30", "22:30"),
      sun: h("05:30", "22:30"),
    },
    hoursSource: "Chinook Student Center posted hours",
  },
  {
    id: "pups-and-cups",
    name: "Pups & Cups Cafe",
    category: "Coffee shop",
    onCampus: false,
    address: "250 E Main St, Pullman, WA",
    description: "A downtown cafe with plenty of outlets. Reviews mention strong Wi-Fi.",
    noise: "Moderate",
    crowd: "Moderate",
    studyType: "Both",
    wifi: true,
    wifiNote: "Listings show Wi-Fi, and reviews mention strong Wi-Fi.",
    outlets: "High",
    hours: {
      mon: "closed",
      tue: h("07:00", "17:00"),
      wed: h("07:00", "17:00"),
      thu: h("07:00", "21:00"),
      fri: h("07:00", "21:00"),
      sat: h("07:00", "21:00"),
      sun: h("07:00", "16:00"),
    },
    hoursSource: "Published business listings",
  },
  {
    id: "roost-coffee",
    name: "Roost Coffee & Market",
    category: "Coffee shop",
    onCampus: false,
    address: "125 SE Spring St #102, Pullman, WA",
    description: "A busy coffee shop and market. Outlets are limited, so charge up first.",
    noise: "High",
    crowd: "High",
    studyType: "Both",
    wifi: true,
    wifiNote: "Listings show complimentary Wi-Fi.",
    outlets: "Low",
    hours: {
      mon: h("06:00", "16:00"),
      tue: h("06:00", "16:00"),
      wed: h("06:00", "16:00"),
      thu: h("06:00", "16:00"),
      fri: h("06:00", "17:00"),
      sat: h("07:00", "17:00"),
      sun: h("07:00", "15:00"),
    },
    hoursSource: "Published business listings",
  },
  {
    id: "neills-coffee",
    name: "Neill's Coffee & Ice Cream",
    category: "Coffee shop",
    onCampus: false,
    address: "230 E Main St, Pullman, WA",
    description: "A downtown coffee and ice cream shop that stays open into the evening.",
    noise: "Moderate",
    crowd: "Moderate",
    studyType: "Both",
    wifi: true,
    wifiNote: "One listing shows Wi-Fi, but its Google profile doesn't. Check before you go.",
    outlets: "Low",
    hours: {
      mon: h("07:00", "20:00"),
      tue: h("07:00", "20:00"),
      wed: h("07:00", "20:00"),
      thu: h("07:00", "20:00"),
      fri: h("07:00", "20:00"),
      sat: h("07:30", "20:00"),
      sun: h("08:30", "17:00"),
    },
    hoursSource: "Published business listings",
  },
  {
    id: "neill-public-library",
    name: "Neill Public Library",
    category: "Public library",
    onCampus: false,
    address: "210 N Grand Ave, Pullman, WA",
    description: "Pullman's city library: quiet, uncrowded, with free Wi-Fi.",
    noise: "Low",
    crowd: "Low",
    studyType: "Both",
    wifi: true,
    wifiNote: 'Free network "Neill Public Library", no password.',
    outlets: "Moderate",
    hours: {
      mon: h("10:00", "16:00"),
      tue: h("08:00", "17:00"),
      wed: h("08:00", "17:00"),
      thu: h("08:00", "17:00"),
      fri: h("08:00", "17:00"),
      sat: h("10:00", "14:00"),
      sun: "closed",
    },
    hoursSource: "City of Pullman, Neill Public Library hours",
  },
];

export function getLocation(id: string): Location | undefined {
  return locations.find((location) => location.id === id);
}
