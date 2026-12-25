import { Pressable, Text, View } from "react-native";

import { useToast } from "@/components/ui/Toast";
import { type PersonalKind, removeEntry } from "@/lib/personal";
import { useThemeColors } from "@/lib/theme";

import { Icon } from "./KindIcon";

/** One of the person's own entries; the bin removes it at once and the toast puts it back. */
export function EntryRow({ kind, id, title, detail, color, onPress }: { kind: PersonalKind; id: string; title: string; detail?: string; /** Writes the entry in its section color. */ color?: string; onPress?: () => void }) {
  const c = useThemeColors();
  const toast = useToast();
  const remove = () => {
    const undo = removeEntry(kind, id);
    toast.show({ message: "Записът е изтрит", action: { label: "Отмени", onPress: undo } });
  };
  return (
    <View className="min-h-[52px] flex-row items-center">
      <Pressable accessibilityRole={onPress ? "button" : "text"} disabled={!onPress} onPress={onPress} className="min-h-[52px] flex-1 justify-center py-stack active:opacity-60">
        <Text style={color ? { color } : undefined} className="text-[17px] text-foreground">{title}</Text>
        {detail ? <Text style={color ? { color } : undefined} className="text-[13px] text-muted-foreground">{detail}</Text> : null}
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Изтрий ${title}`} onPress={remove} className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-50">
        <Icon sf="trash" color={c.destructive} size={18} />
      </Pressable>
    </View>
  );
}
