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
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { apiGet } from "@/constants/api";

const C = Colors.light;

interface Program {
  id: number;
  title: string;
  description: string;
  icon: string;
  color: string;
}

const PROGRAM_ICON_MAP: Record<string, string> = {
  "Early Childhood Development": "baby-carriage",
  "Education": "school",
  "Economic Inclusion": "trending-up",
  "Brain Well-Being": "brain",
  "Natural Resource Management": "leaf",
  "Humanitarian Assistance": "account-heart",
};

const WHERE_WE_WORK = [
  { region: "Gilgit-Baltistan", type: "Primary Focus", color: C.primary, districts: "All 10 Districts", flag: "🏔️" },
  { region: "Sindh", type: "Provincial Office", color: "#1565C0", districts: "Karachi, Interior Sindh", flag: "🏙️" },
  { region: "Punjab", type: "Programs", color: "#E65100", districts: "Multiple Districts", flag: "🌾" },
  { region: "Islamabad", type: "Federal Office", color: "#6A1B9A", districts: "Capital Territory", flag: "🏛️" },
  { region: "Afghanistan", type: "International", color: "#B71C1C", districts: "Cross-Border Programs", flag: "🌍" },
  { region: "Tajikistan", type: "International", color: "#00695C", districts: "Regional Programs", flag: "🌏" },
  { region: "USA", type: "International", color: "#1A237E", districts: "Diaspora & Fundraising", flag: "🌎" },
];

export default function ProgramsScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<"programs" | "where">("programs");

  const { data: programs, isLoading } = useQuery({
    queryKey: ["programs"],
    queryFn: () => apiGet<Program[]>("/content/programs"),
  });

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 16 }]}>
        <Text style={styles.headerTitle}>What We Do</Text>
        <Text style={styles.headerSubtitle}>Our programs & geographic reach</Text>

        <View style={styles.tabRow}>
          <Pressable
            style={[styles.tabBtn, activeTab === "programs" && styles.tabBtnActive]}
            onPress={() => setActiveTab("programs")}
          >
            <Text style={[styles.tabBtnText, activeTab === "programs" && styles.tabBtnTextActive]}>Programs</Text>
          </Pressable>
          <Pressable
            style={[styles.tabBtn, activeTab === "where" && styles.tabBtnActive]}
            onPress={() => setActiveTab("where")}
          >
            <Text style={[styles.tabBtnText, activeTab === "where" && styles.tabBtnTextActive]}>Where We Work</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingBottom: Platform.OS === "web" ? 120 : 100 }}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {activeTab === "programs" ? (
          <>
            {isLoading ? (
              <ActivityIndicator color={C.primary} style={{ marginTop: 32 }} />
            ) : (
              programs?.map((prog) => (
                <Pressable
                  key={prog.id}
                  style={({ pressed }) => [styles.programCard, { opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
                  onPress={() => router.push({ pathname: "/program/[id]", params: { id: prog.id.toString() } })}
                >
                  <View style={[styles.progIconBox, { backgroundColor: prog.color + "15" }]}>
                    <MaterialCommunityIcons
                      name={(PROGRAM_ICON_MAP[prog.title] || "leaf") as any}
                      size={32}
                      color={prog.color}
                    />
                  </View>
                  <View style={styles.progContent}>
                    <View style={[styles.progBadge, { backgroundColor: prog.color + "15" }]}>
                      <Text style={[styles.progBadgeText, { color: prog.color }]}>Program</Text>
                    </View>
                    <Text style={styles.progTitle}>{prog.title}</Text>
                    <Text style={styles.progDesc} numberOfLines={2}>{prog.description}</Text>
                    <View style={styles.progArrow}>
                      <Text style={[styles.progLearnMore, { color: prog.color }]}>Learn more</Text>
                      <Feather name="arrow-right" size={14} color={prog.color} />
                    </View>
                  </View>
                </Pressable>
              ))
            )}
          </>
        ) : (
          <>
            <Text style={styles.whereTitle}>Geographic Presence</Text>
            <Text style={styles.whereSubtitle}>From the mountains of Gilgit-Baltistan to international borders</Text>
            {WHERE_WE_WORK.map((loc) => (
              <View key={loc.region} style={styles.locationCard}>
                <Text style={styles.locationFlag}>{loc.flag}</Text>
                <View style={styles.locationContent}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <Text style={styles.locationRegion}>{loc.region}</Text>
                    <View style={[styles.locationBadge, { backgroundColor: loc.color + "15" }]}>
                      <Text style={[styles.locationBadgeText, { color: loc.color }]}>{loc.type}</Text>
                    </View>
                  </View>
                  <Text style={styles.locationDistricts}>{loc.districts}</Text>
                </View>
              </View>
            ))}

            <View style={styles.infoBanner}>
              <Feather name="map-pin" size={20} color={C.primary} />
              <Text style={styles.infoBannerText}>
                Rupani Foundation operates across Pakistan with core offices in Gilgit, Karachi, and Islamabad.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: C.white,
    paddingHorizontal: 20,
    paddingBottom: 0,
    borderBottomWidth: 1,
    borderBottomColor: C.cardBorder,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: C.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
    marginBottom: 16,
  },
  tabRow: {
    flexDirection: "row",
    gap: 4,
  },
  tabBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: -1,
  },
  tabBtnActive: {
    borderBottomWidth: 2,
    borderBottomColor: C.primary,
  },
  tabBtnText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: C.textSecondary,
  },
  tabBtnTextActive: {
    color: C.primary,
    fontFamily: "Inter_600SemiBold",
  },
  programCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    gap: 16,
    alignItems: "flex-start",
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  progIconBox: {
    width: 60,
    height: 60,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  progContent: {
    flex: 1,
    gap: 6,
  },
  progBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  progBadgeText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  progTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  progDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
    lineHeight: 20,
  },
  progArrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  progLearnMore: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  whereTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: C.text,
    marginBottom: 4,
    marginTop: 4,
  },
  whereSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
    marginBottom: 16,
  },
  locationCard: {
    backgroundColor: C.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  locationFlag: {
    fontSize: 32,
  },
  locationContent: {
    flex: 1,
  },
  locationRegion: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  locationBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  locationBadgeText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  locationDistricts: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
  },
  infoBanner: {
    backgroundColor: C.primarySoft,
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    marginTop: 8,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.primaryDark,
    lineHeight: 20,
  },
});
