import { router } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { TAB_ACTION_ROUTE } from "@/components/tab-action-shared";
import { useIsTablet } from "@/lib/layout";
import { tabAction, tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const c = useThemeColors();
  const tablet = useIsTablet();
  return (
    <Tabs
      screenOptions={{ headerShown: false, tabBarActiveTintColor: c.primary }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => <SymbolView name={{ web: tab.web } as never} tintColor={color} size={size} />,
          }}
        />
      ))}
      {/* Tablets: the new-entry action is a tab beside Search; phones keep it in the title row. */}
      <Tabs.Screen
        name={TAB_ACTION_ROUTE}
        options={
          tablet
            ? {
                title: tabAction.title,
                tabBarIcon: ({ color, size }) => <SymbolView name={{ web: tabAction.web } as never} tintColor={color} size={size} />,
              }
            : { href: null }
        }
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push(tabAction.href);
          },
        }}
      />
    </Tabs>
  );
}
