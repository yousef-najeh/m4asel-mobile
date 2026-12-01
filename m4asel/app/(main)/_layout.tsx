// app/(main)/_layout.jsx   ← save exactly this

import { Tabs, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform, View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/src/context/AuthContext";
import TabButton from "@/src/shared/components/TabButton";
import { UserRole } from "@/src/constants/UserRole";

const allTabs = [
  { route: "/(main)/ProfilePage", iconName: "person", label: "حسابك", showFor: "all" },
  { route: "/(main)/Notifications", iconName: "notifications", label: "الإشعارات", showFor: "all" },
  { route: "/(main)/MapPage", iconName: "map", label: "الخريطة", showFor: "regularUser" },
  { route: "/(main)/Bookmarks", iconName: "bookmark", label: "المحفوظات", showFor: "regularUser" },
  { route: "/(main)/Bookings", iconName: "handyman", label: "الطلبات", showFor: "washer" },
  { route: "/(main)/History", iconName: "history", label: "حجوزاتي", showFor: "regularUser" },
  { route: "/(main)/History", iconName: "history", label: "السجل", showFor: "washer" },
];

export default function MainLayout() {
  const { role } = useAuth();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const isWasher = role === UserRole.WASHER_OWNER || role === UserRole.WASHER_WORKER;

  // A tab route is a single segment (e.g. "/ProfilePage"); anything deeper is a
  // page pushed inside a tab's stack, which should cover the tab bar.
  const isNestedPage = pathname.split("/").filter(Boolean).length > 1;
  
  const tabs = allTabs.filter(tab => 
    tab.showFor === "all" || 
    (tab.showFor === "washer" && isWasher) || 
    (tab.showFor === "regularUser" && !isWasher)
  );

  return (
    <>
      <StatusBar style="dark" backgroundColor="transparent" translucent />

      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={({ state }) => {
          const currentRoute = state.routes[state.index].name;

          const hiddenScreens = ['WasherDetails', 'BookingServicePage', 'BookingTimePage'];
          if (isNestedPage || hiddenScreens.includes(currentRoute)) return null;

          return (
            <View style={styles.container}>
              <View style={[styles.bottomBar, isWeb && {paddingBottom: Math.max(8, insets.bottom)}]} onLayout={({nativeEvent}) => {
                if (typeof document !== "undefined") {
                  document.documentElement.style.setProperty(
                    "--lam3i-tab-clearance", `${nativeEvent.layout.height + TAB_BOTTOM_GAP}px`
                  );
                }
              }}>
                {tabs.map((tab, index) => (
                  <TabButton
                    key={index}
                    route={tab.route}
                    currentRoute={currentRoute}
                    iconName={tab.iconName}
                    label={tab.label}
                  />
                ))}
              </View>
            </View>
          );
        }}
      >
        <Tabs.Screen name="Bookings" options={{ tabBarButton: () => null }} />
        <Tabs.Screen name="Bookmarks" options={{ tabBarButton: () => null }} />
        <Tabs.Screen name="History" options={{ tabBarButton: () => null }} />
        <Tabs.Screen name="MapPage" options={{ tabBarButton: () => null }} />
        <Tabs.Screen name="Notifications" options={{ tabBarButton: () => null }} />
        <Tabs.Screen name="ProfilePage" options={{ tabBarButton: () => null }} />
        <Tabs.Screen name="WasherDetails" options={{ tabBarButton: () => null }} />
        <Tabs.Screen name="BookingServicePage" options={{ tabBarButton: () => null }} />
        <Tabs.Screen name="BookingTimePage" options={{ tabBarButton: () => null }} />
      </Tabs>
    </>
  );
}

const isWeb = Platform.OS === "web";
const TAB_BOTTOM_GAP = isWeb ? 0 : 20;
const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: TAB_BOTTOM_GAP,
    paddingHorizontal: isWeb ? 0 : 16,
    pointerEvents: "box-none",
  },

  bottomBar: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 12,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    ...(isWeb && {
      direction: "ltr",
      maxWidth: undefined,
      borderRadius: 0,
      paddingVertical: 0,
      borderWidth: 0,
      borderTopWidth: 1,
      shadowOpacity: 0.04,
    }),
  },
});
