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
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { apiGet } from "@/constants/api";

const C = Colors.light;

const PROGRAM_ICON_MAP: Record<string, string> = {
  "Early Childhood Development": "baby-carriage",
  "Education": "school",
  "Economic Inclusion": "trending-up",
  "Brain Well-Being": "brain",
  "Natural Resource Management": "leaf",
  "Humanitarian Assistance": "account-heart",
};

const PROGRAM_DETAILS: Record<string, { longDesc: string; keyActivities: string[]; impact: string }> = {
  "Early Childhood Development": {
    longDesc: "Rupani Foundation's ECD program is built on the understanding that the first 1000 days of a child's life are critical for brain development. We provide comprehensive ECD services including prenatal care, child stimulation, parental counseling, and educator training. Our 347+ ECD centers across Pakistan have benefited over 101,300 children, parents, and caregivers.",
    keyActivities: ["ECD Center Operations", "Teacher & Educator Training", "Parent/Caregiver Workshops", "Community Outreach", "Graduation Ceremonies", "Curriculum Development"],
    impact: "26,925 direct ECD beneficiaries in 2023-24",
  },
  "Education": {
    longDesc: "The Education program focuses on improving the quality and accessibility of education, with a special emphasis on girls' education and technology integration. Our Tech Fellow project has placed STEAM educators in 200 government schools across all 10 districts of GB.",
    keyActivities: ["Girls' Right to Education", "Tech Fellow STEAM Integration", "Teacher Professional Development", "School Infrastructure Support", "Scholarship Programs"],
    impact: "63,369 education program beneficiaries in 2023-24",
  },
  "Economic Inclusion": {
    longDesc: "Economic inclusion programs empower youth and women through vocational training, entrepreneurship development, and market linkages. We have trained over 15,000 local youth in employable skills and promoted value addition in local resources.",
    keyActivities: ["Vocational Skills Training", "Entrepreneurship Development", "Market Linkages", "Value Chain Development", "Microfinance Linkages"],
    impact: "Over 15,000 youth trained in employable skills",
  },
  "Brain Well-Being": {
    longDesc: "The Brain Well-Being program addresses the critical but often neglected area of mental health. We work to reduce stigma, increase awareness, and improve access to mental health services across Pakistan.",
    keyActivities: ["Mental Health Awareness Campaigns", "Training of Trainers", "School-Based Mental Health", "Community Counseling", "Research Collaborations"],
    impact: "17,877 brain well-being program beneficiaries in 2023-24",
  },
  "Natural Resource Management": {
    longDesc: "In the mountainous terrain of Gilgit-Baltistan and the arid zones of Sindh, we work with communities to sustainably manage their natural resources, ensuring livelihoods while preserving the environment.",
    keyActivities: ["Watershed Management", "Forest Conservation", "Sustainable Agriculture", "Community-Based NRM", "Climate Resilience Programs"],
    impact: "Mountain and desert communities empowered",
  },
  "Humanitarian Assistance": {
    longDesc: "Rupani Foundation responds swiftly to disasters and humanitarian crises, providing emergency relief and supporting recovery. Our teams work in some of Pakistan's most vulnerable areas.",
    keyActivities: ["Emergency Relief Distribution", "Disaster Response", "Flood & Earthquake Response", "Winter Assistance", "Community Recovery Support"],
    impact: "Communities supported across Pakistan during crises",
  },
};

export default function ProgramDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const { data: programs, isLoading } = useQuery({
    queryKey: ["programs"],
    queryFn: () => apiGet<any[]>("/content/programs"),
  });

  const program = programs?.find((p: any) => p.id.toString() === id);
  const details = program ? PROGRAM_DETAILS[program.title] : null;

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      {/* Back header */}
      <View style={[styles.backHeader, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.7 : 1 }]}
          onPress={() => router.back()}
        >
          <Feather name="arrow-left" size={20} color={C.text} />
        </Pressable>
        <Text style={styles.backTitle}>Program Details</Text>
        <View style={{ width: 40 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator color={C.primary} style={{ marginTop: 32 }} />
      ) : !program ? (
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Program not found</Text>
        </View>
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero */}
          <View style={[styles.hero, { backgroundColor: program.color }]}>
            <MaterialCommunityIcons
              name={(PROGRAM_ICON_MAP[program.title] || "leaf") as any}
              size={64}
              color="rgba(255,255,255,0.3)"
              style={styles.heroBgIcon}
            />
            <View style={[styles.heroIconBox, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
              <MaterialCommunityIcons
                name={(PROGRAM_ICON_MAP[program.title] || "leaf") as any}
                size={40}
                color={C.white}
              />
            </View>
            <Text style={styles.heroTitle}>{program.title}</Text>
          </View>

          <View style={styles.body}>
            {/* Description */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Overview</Text>
              <Text style={styles.descText}>{details?.longDesc || program.description}</Text>
            </View>

            {/* Key Activities */}
            {details?.keyActivities && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Key Activities</Text>
                {details.keyActivities.map((activity) => (
                  <View key={activity} style={styles.activityRow}>
                    <View style={[styles.activityDot, { backgroundColor: program.color }]} />
                    <Text style={styles.activityText}>{activity}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Impact */}
            {details?.impact && (
              <View style={[styles.impactCard, { backgroundColor: program.color + "10", borderColor: program.color + "30" }]}>
                <Feather name="trending-up" size={20} color={program.color} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.impactLabel, { color: program.color }]}>Impact</Text>
                  <Text style={styles.impactText}>{details.impact}</Text>
                </View>
              </View>
            )}

            {/* CTA */}
            <Pressable
              style={({ pressed }) => [styles.ctaBtn, { backgroundColor: program.color, opacity: pressed ? 0.9 : 1 }]}
              onPress={() => router.push("/(tabs)/more")}
            >
              <Feather name="heart" size={16} color={C.white} />
              <Text style={styles.ctaBtnText}>Support This Program</Text>
            </Pressable>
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
  notFoundText: { fontSize: 16, fontFamily: "Inter_400Regular", color: C.textMuted },
  hero: {
    padding: 32,
    alignItems: "center",
    gap: 16,
    position: "relative",
    overflow: "hidden",
    minHeight: 200,
    justifyContent: "center",
  },
  heroBgIcon: {
    position: "absolute",
    right: -20,
    bottom: -20,
  },
  heroIconBox: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: C.white,
    textAlign: "center",
  },
  body: { padding: 20, gap: 24 },
  section: { gap: 12 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text },
  descText: { fontSize: 15, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 24 },
  activityRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 4 },
  activityDot: { width: 8, height: 8, borderRadius: 4 },
  activityText: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.text },
  impactCard: {
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
    borderWidth: 1,
  },
  impactLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 },
  impactText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text },
  ctaBtn: {
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
  },
  ctaBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.white },
});
