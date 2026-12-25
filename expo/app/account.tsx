import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GoogleButton } from "@/components/GoogleButton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { lovable, NativeSignInError } from "@/integrations/lovable";
import { deleteAccount } from "@/lib/api.gen";
import { useKindColor } from "@/lib/kinds";
import { readable } from "@/lib/layout";
import { signIn, signOut, signUp, useSession } from "@/lib/supabase-auth";
import { useThemeColors } from "@/lib/theme";

const EMAIL = /^\S+@\S+\.\S+$/;

/** Sign-in for people who want their entries on the website too; the calendar itself needs no account. */
export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const green = useKindColor()("vacation");
  const { session, loading } = useSession();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirming, setConfirming] = useState(false);

  const submit = async () => {
    setNotice("");
    if (!EMAIL.test(email.trim())) return setError("Напиши имейла си.");
    if (password.length < 6) return setError("Паролата е поне 6 знака.");
    setBusy(true);
    setError("");
    try {
      if (mode === "in") await signIn(email.trim(), password);
      else {
        await signUp(email.trim(), password);
        setNotice("Ако влизането не стане веднага, отвори писмото за потвърждение, което ти изпратихме, и после влез.");
        setMode("in");
      }
    } catch {
      setError(mode === "in" ? "Грешен имейл или парола." : "Регистрацията не стана. Може би вече имаш профил с този имейл.");
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setBusy(true);
    setError("");
    const result = await lovable.auth.signInWithOAuth("google");
    setBusy(false);
    if (result.error && !(result.error instanceof NativeSignInError && result.error.code === "cancelled")) setError("Влизането с Google не стана. Опитай пак.");
  };

  const remove = async () => {
    setBusy(true);
    setError("");
    try {
      await deleteAccount();
      await signOut();
      setConfirming(false);
      setNotice("Профилът и всички записи в него са изтрити.");
    } catch {
      setError("Профилът не се изтри. Провери връзката с интернет и опитай пак.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { padding: 20, paddingBottom: insets.bottom + 32, gap: 16 }]}
      >
        {loading ? (
          <View className="gap-item">
            <View className="h-[20px] w-2/3 rounded-control bg-muted" />
            <View className="h-[44px] rounded-control bg-muted" />
          </View>
        ) : session ? (
          <>
            <View className="gap-inline rounded-card bg-card p-item">
              <Text className="text-[13px] text-muted-foreground">Влязъл си като</Text>
              <Text className="text-[17px] text-foreground">{session.user.email ?? "твоя профил"}</Text>
            </View>
            <Text className="text-[15px] text-muted-foreground">Отпуската, рождените дни, годишнините и бележките ти са едни и същи тук и в сайта.</Text>
            <Button variant="tinted" disabled={busy} onPress={() => void signOut()}>
              Изход
            </Button>
            {confirming ? (
              <View style={{ borderColor: c.destructive }} className="gap-item rounded-card border p-item">
                <Text className="text-[15px] text-foreground">Това изтрива профила ти и всички записи в него – и тук, и в сайта. Не може да се върне.</Text>
                <Button tint={c.destructive} disabled={busy} onPress={() => void remove()}>
                  {busy ? "Изтриване…" : "Да, изтрий профила"}
                </Button>
                <Button variant="ghost" disabled={busy} onPress={() => setConfirming(false)}>
                  Отказ
                </Button>
              </View>
            ) : (
              <Button variant="ghost" tint={c.destructive} onPress={() => setConfirming(true)}>
                Изтрий профила
              </Button>
            )}
          </>
        ) : (
          <>
            <Text className="text-[15px] text-muted-foreground">
              Влез със същия профил като в сайта и записите ти ще са общи. Записаното досега на този телефон се прехвърля в профила.
            </Text>
            <Input
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                setError("");
              }}
              placeholder="Имейл"
              accessibilityLabel="Имейл"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
            />
            <Input
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                setError("");
              }}
              placeholder="Парола"
              accessibilityLabel="Парола"
              secureTextEntry
              textContentType={mode === "in" ? "password" : "newPassword"}
            />
            <Button onPress={() => void submit()} disabled={busy} tint={green}>
              {busy ? "Момент…" : mode === "in" ? "Вход" : "Регистрация"}
            </Button>
            <GoogleButton onPress={() => void google()} disabled={busy} />
            <Button variant="ghost" onPress={() => { setMode(mode === "in" ? "up" : "in"); setError(""); }}>
              {mode === "in" ? "Нямаш профил? Регистрирай се" : "Имаш профил? Влез"}
            </Button>
          </>
        )}
        {notice ? <Text className="text-[15px] text-foreground">{notice}</Text> : null}
        {error ? <Text className="text-[15px] text-destructive">{error}</Text> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
