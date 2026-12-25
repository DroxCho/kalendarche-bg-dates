import { router } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";

import { usePlatformTabsOptions } from "@/components/native";
import { TAB_ACTION_ROUTE } from "@/components/tab-action-shared";
import { useIsTablet } from "@/lib/layout";
import { tabAction, tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  const options = usePlatformTabsOptions();
  const c = useThemeColors();
  const tablet = useIsTablet();
  return (
    <NativeTabs {...options} tintColor={c.primary} indicatorColor={c.secondary} labelVisibilityMode="labeled">
      {tabs.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
      {/* Tablets: the new-entry action is a tab beside Search; phones keep it in the title row. */}
      {tablet ? (
        <NativeTabs.Trigger key={TAB_ACTION_ROUTE} name={TAB_ACTION_ROUTE} disabled listeners={{ tabPress: () => router.push(tabAction.href) }}>
          <NativeTabs.Trigger.Icon sf={tabAction.sf} md={tabAction.md as never} />
          <NativeTabs.Trigger.Label>{tabAction.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ) : null}
    </NativeTabs>
  );
}
