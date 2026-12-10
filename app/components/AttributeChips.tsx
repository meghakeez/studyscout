import type { Location } from "@/data/locations";
import { PersonIcon, PlugIcon, UsersIcon, VolumeIcon, WifiIcon } from "./icons";

const UNKNOWN = "Unknown, check before you go";

/** Noise, crowd, Wi-Fi, outlets and study type, with a full value and a short chip text. */
export function attributeList(location: Location) {
  const wifi = location.wifi === null ? UNKNOWN : location.wifi ? "Yes" : "No";
  const outlets = location.outlets ?? UNKNOWN;
  const studyType =
    location.studyType === "Both" ? "Individual and group" : location.studyType;

  return [
    {
      key: "noise",
      label: "Noise",
      value: location.noise,
      chip: location.noise === "Quiet" ? "Quiet" : `${location.noise} noise`,
      Icon: VolumeIcon,
    },
    {
      key: "crowd",
      label: "Crowd",
      value: location.crowd,
      chip: `${location.crowd} crowd`,
      Icon: UsersIcon,
    },
    {
      key: "wifi",
      label: "Wi-Fi",
      value: wifi,
      chip: location.wifi === null ? "Wi-Fi unknown" : location.wifi ? "Wi-Fi" : "No Wi-Fi",
      Icon: WifiIcon,
    },
    {
      key: "outlets",
      label: "Power outlets",
      value: outlets,
      chip: location.outlets ? `${location.outlets} outlets` : "Outlets unknown",
      Icon: PlugIcon,
    },
    {
      key: "studyType",
      label: "Study type",
      value: studyType,
      chip: location.studyType === "Both" ? "Solo & group" : location.studyType,
      Icon: PersonIcon,
    },
  ];
}

export default function AttributeChips({ location }: { location: Location }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Attributes">
      {attributeList(location).map(({ key, label, value, chip, Icon }) => (
        <li
          key={key}
          title={`${label}: ${value}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-chip px-2.5 py-1 text-xs text-foreground"
        >
          <Icon className="h-3.5 w-3.5 shrink-0 text-muted" />
          <span className="sr-only">{label}: </span>
          {chip}
        </li>
      ))}
    </ul>
  );
}
