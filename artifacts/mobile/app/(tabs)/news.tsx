import React, { useState } from "react";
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
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { apiGet } from "@/constants/api";

const C = Colors.light;

interface NewsItem {
  id: number;
  title: string;
  summary: string;
  type: string;
  imageUrl: string | null;
  videoUrl: string | null;
  publishedAt: string;
  tags: string[];
}

const NEWS_TYPES = [
  { key: "all", label: "All" },
  { key: "press_release", label: "Press Releases" },
  { key: "newsletter", label: "Newsletters" },
  { key: "video", label: "Videos" },
  { key: "report", label: "Reports" },
];

const TYPE_ICONS: Record<string, string> = {
  press_release: "file-text",
  newsletter: "mail",
  video: "video",
  report: "bar-chart-2",
};

const TYPE_COLORS: Record<string, string> = {
  press_release: C.primary,
  newsletter: "#1565C0",
  video: "#B71C1C",
  report: "#E65100",
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

function NewsCard({ item }: { item: NewsItem }) {
  const typeColor = TYPE_COLORS[item.type] || C.primary;
  const typeIcon = TYPE_ICONS[item.type] || "file-text";

  return (
    <Pressable
      style={({ pressed }) => [styles.newsCard, { opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
      onPress={() => router.push({ pathname: "/news/[id]", params: { id: item.id.toString() } })}
    >
      <View style={[styles.newsTypeBar, { backgroundColor: typeColor }]} />
      <View style={styles.newsContent}>
        <View style={styles.newsHeader}>
          <View style={[styles.newsTypeBadge, { backgroundColor: typeColor + "15" }]}>
            <Feather name={typeIcon as any} size={11} color={typeColor} />
            <Text style={[styles.newsTypeText, { color: typeColor }]}>
              {NEWS_TYPES.find((t) => t.key === item.type)?.label || item.type}
            </Text>
          </View>
          <Text style={styles.newsDate}>{formatDate(item.publishedAt)}</Text>
        </View>
        <Text style={styles.newsTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.newsSummary} numberOfLines={2}>{item.summary}</Text>
        <View style={styles.newsTags}>
          {item.tags.slice(0, 3).map((tag) => (
            <View key={tag} style={styles.newsTag}>
              <Text style={styles.newsTagText}>{tag}</Text>
            </View>
          ))}
        </View>
        <View style={styles.readMoreRow}>
          <Text style={[styles.readMoreText, { color: typeColor }]}>Read more</Text>
          <Feather name="arrow-right" size={14} color={typeColor} />
        </View>
      </View>
    </Pressable>
  );
}

export default function NewsScreen() {
  const insets = useSafeAreaInsets();
  const [selectedType, setSelectedType] = useState("all");

  const { data, isLoading } = useQuery({
    queryKey: ["news", selectedType],
    queryFn: () => {
      const type = selectedType !== "all" ? `?type=${selectedType}` : "";
      return apiGet<{ items: NewsItem[]; total: number }>(`/news${type}`);
    },
  });

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 16 }]}>
        <Text style={styles.headerTitle}>News & Media</Text>
        <Text style={styles.headerSubtitle}>Latest updates from Rupani Foundation</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
          {NEWS_TYPES.map((t) => (
            <Pressable
              key={t.key}
              style={[styles.typeChip, selectedType === t.key && styles.typeChipActive]}
              onPress={() => setSelectedType(t.key)}
            >
              <Text style={[styles.typeChipText, selectedType === t.key && styles.typeChipTextActive]}>{t.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingBottom: Platform.OS === "web" ? 120 : 100 }}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {isLoading ? (
          <ActivityIndicator color={C.primary} style={{ marginTop: 32 }} />
        ) : data?.items.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="file-text" size={48} color={C.textMuted} />
            <Text style={styles.emptyTitle}>No news found</Text>
          </View>
        ) : (
          <>
            <Text style={styles.totalCount}>{data?.total} items found</Text>
            {data?.items.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </>
        )}

        {/* Subscribe CTA */}
        <View style={styles.subscribeBanner}>
          <View style={styles.subscribeIcon}>
            <Feather name="bell" size={22} color={C.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.subscribeTitle}>Stay Updated</Text>
            <Text style={styles.subscribeSub}>Subscribe to Rupani Bulletin for latest news</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.subscribeBtn, { opacity: pressed ? 0.9 : 1 }]}
            onPress={() => router.push("/(tabs)/more")}
          >
            <Text style={styles.subscribeBtnText}>Subscribe</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: C.white,
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.cardBorder,
    gap: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
  },
  typeScroll: {
    marginHorizontal: -4,
  },
  typeChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: C.backgroundTertiary,
    marginHorizontal: 4,
  },
  typeChipActive: {
    backgroundColor: C.primary,
  },
  typeChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: C.textSecondary,
  },
  typeChipTextActive: {
    color: C.white,
    fontFamily: "Inter_600SemiBold",
  },
  totalCount: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: C.textMuted,
    marginBottom: 12,
  },
  newsCard: {
    backgroundColor: C.white,
    borderRadius: 14,
    marginBottom: 12,
    flexDirection: "row",
    overflow: "hidden",
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  newsTypeBar: {
    width: 4,
    flexShrink: 0,
  },
  newsContent: {
    flex: 1,
    padding: 14,
    gap: 8,
  },
  newsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  newsTypeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  newsTypeText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  newsDate: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  newsTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: C.text,
    lineHeight: 21,
  },
  newsSummary: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
    lineHeight: 19,
  },
  newsTags: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  newsTag: {
    backgroundColor: C.backgroundTertiary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  newsTagText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: C.textSecondary,
  },
  readMoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  readMoreText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: C.text,
  },
  subscribeBanner: {
    backgroundColor: C.primaryDark,
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
  },
  subscribeIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  subscribeTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: C.white,
    marginBottom: 2,
  },
  subscribeSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
  },
  subscribeBtn: {
    backgroundColor: C.gold,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  subscribeBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: C.white,
  },
});
