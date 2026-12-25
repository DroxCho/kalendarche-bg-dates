import { NativeTabs } from "expo-router/native-tabs";

import { AppJsTabs } from "@/components/app-js-tabs";
import { usePlatformTabsOptions } from "@/components/native";
import { useIsTablet } from "@/lib/layout";
import { tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function TabsLayout() {
  // Tablets show six tabs (the five sections and "new entry"); the system bar slides the sixth out of view, so they get the app's own bar.
  return useIsTablet() ? <AppJsTabs /> : <PhoneTabs />;
}

function PhoneTabs() {
  const options = usePlatformTabsOptions();
  const c = useThemeColors();
  return (
    <NativeTabs {...options} tintColor={c.primary} indicatorColor={c.secondary} labelVisibilityMode="labeled">
      {tabs.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          {"image" in tab ? <NativeTabs.Trigger.Icon src={tab.image} /> : <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />}
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
