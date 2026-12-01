import { Link, type Href } from "expo-router";
import { FontAwesome5 } from "@expo/vector-icons";
import "./tab-bar.web.css";

const icons: Record<string, string> = {
  person: "user",
  notifications: "bell",
  map: "map-marked-alt",
  bookmark: "bookmark",
  history: "calendar-alt",
  handyman: "tools",
};

export default function TabButton({route, currentRoute, iconName, label}: {
  route: string; currentRoute: string; iconName: string; label: string;
}) {
  const active = currentRoute.split("/")[0] === route.split("/").pop();
  return <Link href={route as Href} replace asChild>
    <a className="lam3i-tab" aria-current={active ? "page" : undefined}>
      <FontAwesome5 name={icons[iconName]} solid size={24} color={active ? "#2b67e6" : "#92979f"} />
      <span>{label}</span>
    </a>
  </Link>;
}
