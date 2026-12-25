import { router } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";

import { FloatingTabBar } from "@/components/floating-tab-bar-view";
import { TabGlyph } from "@/components/tab-glyph";
import { TAB_ACTION_ROUTE } from "@/components/tab-action-shared";
import { useIsTablet } from "@/lib/layout";
import { tabAction, tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

/**
 * The tabs under the app's own floating bar: Quick view always, and tablets, where the system bar across the top
 * has a fixed width and slides the sixth tab out of view.
 */
export function AppJsTabs() {
  const c = useThemeColors();
  const tablet = useIsTablet();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.primary }} tabBar={(props) => <FloatingTabBar {...props} />}>
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size, focused }) =>
              "glyph" in tab ? (
                <TabGlyph name={tab.glyph} color={color} size={size} />
              ) : (
                <SymbolView name={{ ios: focused ? tab.sf.selected : tab.sf.default, android: tab.md, web: tab.web } as never} tintColor={color} size={size} weight="medium" />
              ),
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
                tabBarIcon: ({ color, size }) => (
                  <SymbolView name={{ ios: tabAction.sf, android: tabAction.md, web: tabAction.web } as never} tintColor={color} size={size} weight="medium" />
                ),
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
