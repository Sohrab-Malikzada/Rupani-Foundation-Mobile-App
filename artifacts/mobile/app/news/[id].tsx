import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { apiGet } from "@/constants/api";

const C = Colors.light;

const TYPE_COLORS: Record<string, string> = {
  press_release: C.primary,
  newsletter: "#1565C0",
  video: "#B71C1C",
  report: "#E65100",
};

const TYPE_LABELS: Record<string, string> = {
  press_release: "Press Release",
  newsletter: "Newsletter",
  video: "Video",
  report: "Report",
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export default function NewsDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const { data: news, isLoading } = useQuery({
    queryKey: ["news-item", id],
    queryFn: () => apiGet<any>(`/news/${id}`),
  });

  const typeColor = news ? TYPE_COLORS[news.type] || C.primary : C.primary;

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View style={[styles.backHeader, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.7 : 1 }]}
          onPress={() => router.back()}
        >
          <Feather name="arrow-left" size={20} color={C.text} />
        </Pressable>
        <Text style={styles.backTitle}>News & Media</Text>
        <View style={{ width: 40 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator color={C.primary} style={{ marginTop: 32 }} />
      ) : !news ? (
        <View style={styles.notFound}><Text style={styles.notFoundText}>Not found</Text></View>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
          <View style={[styles.hero, { backgroundColor: typeColor }]}>
            <View style={[styles.typeBadge, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
              <Text style={styles.typeText}>{TYPE_LABELS[news.type] || news.type}</Text>
            </View>
            <Text style={styles.heroTitle}>{news.title}</Text>
            <Text style={styles.heroDate}>{formatDate(news.publishedAt)}</Text>
          </View>

          <View style={styles.body}>
            <Text style={styles.summary}>{news.summary}</Text>

            {news.content && (
              <View style={styles.contentSection}>
                <Text style={styles.contentText}>{news.content}</Text>
              </View>
            )}

            {news.videoUrl && (
              <View style={styles.videoCard}>
                <Feather name="play-circle" size={48} color={C.white} />
                <Text style={styles.videoText}>Video Available</Text>
                <Text style={styles.videoSubText}>Tap to watch the documentary</Text>
              </View>
            )}

            <View style={styles.tagsSection}>
              <Text style={styles.tagsLabel}>Tags</Text>
              <View style={styles.tagRow}>
                {news.tags?.map((tag: string) => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  backHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.cardBorder,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.backgroundSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  backTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: C.text },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { fontSize: 16, color: C.textMuted },
  hero: {
    padding: 24,
    gap: 12,
    minHeight: 180,
    justifyContent: "flex-end",
  },
  typeBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.white, textTransform: "uppercase", letterSpacing: 0.5 },
  heroTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: C.white, lineHeight: 30 },
  heroDate: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)" },
  body: { padding: 20, gap: 20 },
  summary: { fontSize: 16, fontFamily: "Inter_500Medium", color: C.text, lineHeight: 26 },
  contentSection: {
    backgroundColor: C.backgroundSecondary,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  contentText: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 22 },
  videoCard: {
    backgroundColor: C.primaryDark,
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    gap: 8,
  },
  videoText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: C.white },
  videoSubText: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.7)" },
  tagsSection: { gap: 8 },
  tagsLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.textSecondary, textTransform: "uppercase", letterSpacing: 0.5 },
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: { backgroundColor: C.backgroundTertiary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  tagText: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textSecondary },
});
