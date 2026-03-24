import React, { useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  Pressable,
  Dimensions,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { apiGet } from "@/constants/api";

const { width } = Dimensions.get("window");
const C = Colors.light;

interface Program {
  id: number;
  title: string;
  description: string;
  icon: string;
  color: string;
}

interface Stat {
  id: number;
  value: string;
  label: string;
  description: string;
}

const HERO_SLIDES = [
  {
    title: "Carving Pathways\nFor Better Future",
    subtitle: "Empowering communities across Pakistan since 2007",
  },
  {
    title: "Over 1,12,499\nBeneficiaries Reached",
    subtitle: "Transforming lives through education, health and economic inclusion",
  },
  {
    title: "347+ ECD Centers\nAcross Pakistan",
    subtitle: "Holistic early childhood development for every child",
  },
];

const PROGRAM_ICON_MAP: Record<string, string> = {
  "Early Childhood Development": "baby-carriage",
  "Education": "school",
  "Economic Inclusion": "trending-up",
  "Brain Well-Being": "brain",
  "Natural Resource Management": "leaf",
  "Humanitarian Assistance": "account-heart",
};

function ProgramCard({ program }: { program: Program }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.programCard, { opacity: pressed ? 0.88 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }]}
      onPress={() => router.push({ pathname: "/program/[id]", params: { id: program.id.toString() } })}
    >
      <View style={[styles.programIconBox, { backgroundColor: program.color + "15" }]}>
        <MaterialCommunityIcons
          name={(PROGRAM_ICON_MAP[program.title] || "leaf") as any}
          size={28}
          color={program.color}
        />
      </View>
      <Text style={styles.programTitle} numberOfLines={2}>{program.title}</Text>
    </Pressable>
  );
}

function StatCard({ stat }: { stat: Stat }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{stat.value}</Text>
      <Text style={styles.statLabel}>{stat.label}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [heroIndex, setHeroIndex] = React.useState(0);

  const { data: programs, isLoading: programsLoading } = useQuery({
    queryKey: ["programs"],
    queryFn: () => apiGet<Program[]>("/content/programs"),
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: () => apiGet<Stat[]>("/content/stats"),
  });

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: Platform.OS === "web" ? 120 : 100 }}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Hero Banner */}
        <View style={[styles.heroContainer, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top }]}>
          <View style={styles.heroContent}>
            <View style={styles.logoRow}>
              <View style={styles.logoBox}>
                <Text style={styles.logoText}>RF</Text>
              </View>
              <View>
                <Text style={styles.logoName}>RUPANI</Text>
                <Text style={styles.logoTagline}>FOUNDATION</Text>
              </View>
            </View>

            <Text style={styles.heroTitle}>{HERO_SLIDES[heroIndex].title}</Text>
            <Text style={styles.heroSubtitle}>{HERO_SLIDES[heroIndex].subtitle}</Text>

            <View style={styles.heroDots}>
              {HERO_SLIDES.map((_, i) => (
                <Pressable key={i} onPress={() => setHeroIndex(i)}>
                  <View style={[styles.dot, i === heroIndex && styles.dotActive]} />
                </Pressable>
              ))}
            </View>

            <View style={styles.heroButtons}>
              <Pressable
                style={({ pressed }) => [styles.btnPrimary, { opacity: pressed ? 0.85 : 1 }]}
                onPress={() => router.push("/(tabs)/learn")}
              >
                <Text style={styles.btnPrimaryText}>Explore Courses</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.btnOutline, { opacity: pressed ? 0.85 : 1 }]}
                onPress={() => router.push("/(tabs)/more")}
              >
                <Text style={styles.btnOutlineText}>Learn More</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Our Impact</Text>
          <Text style={styles.sectionTitle}>Transforming Lives</Text>
          {statsLoading ? (
            <ActivityIndicator color={C.primary} style={{ marginTop: 16 }} />
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsScroll}>
              {stats?.map((stat) => <StatCard key={stat.id} stat={stat} />)}
            </ScrollView>
          )}
        </View>

        {/* Programs */}
        <View style={[styles.section, { backgroundColor: C.backgroundSecondary }]}>
          <Text style={styles.sectionLabel}>What We Do</Text>
          <Text style={styles.sectionTitle}>Our Programs</Text>
          <Text style={styles.sectionBody}>
            Rupani Foundation implements innovative, community-driven development solutions reaching vulnerable populations in Pakistan.
          </Text>
          {programsLoading ? (
            <ActivityIndicator color={C.primary} style={{ marginTop: 16 }} />
          ) : (
            <View style={styles.programGrid}>
              {programs?.map((prog) => <ProgramCard key={prog.id} program={prog} />)}
            </View>
          )}
          <Pressable
            style={({ pressed }) => [styles.viewAllBtn, { opacity: pressed ? 0.8 : 1 }]}
            onPress={() => router.push("/(tabs)/programs")}
          >
            <Text style={styles.viewAllText}>View All Programs</Text>
            <Feather name="arrow-right" size={16} color={C.primary} />
          </Pressable>
        </View>

        {/* About Brief */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>About Us</Text>
          <Text style={styles.sectionTitle}>Rupani Foundation</Text>
          <Text style={styles.sectionBody}>
            Founded in 2007, Rupani Foundation is a not-for-profit organization working from the deserts of Sindh to the mountains of Gilgit-Baltistan.
            {"\n\n"}
            Our core interventions revolve around early childhood development, education, economic inclusion, brain well-being, natural resources management, and humanitarian assistance.
          </Text>
          <Pressable
            style={({ pressed }) => [styles.viewAllBtn, { opacity: pressed ? 0.8 : 1 }]}
            onPress={() => router.push("/(tabs)/more")}
          >
            <Text style={styles.viewAllText}>Learn About Us</Text>
            <Feather name="arrow-right" size={16} color={C.primary} />
          </Pressable>
        </View>

        {/* LMS Promo */}
        <View style={styles.lmsPromo}>
          <View style={styles.lmsPromoContent}>
            <View style={styles.lmsIcon}>
              <Feather name="book-open" size={32} color={C.white} />
            </View>
            <Text style={styles.lmsTitle}>Learning Management System</Text>
            <Text style={styles.lmsSubtitle}>
              Enroll in professional development courses. Get certified. Verify credentials instantly.
            </Text>
            <Pressable
              style={({ pressed }) => [styles.lmsBtn, { opacity: pressed ? 0.9 : 1 }]}
              onPress={() => router.push("/(tabs)/learn")}
            >
              <Text style={styles.lmsBtnText}>Browse Courses</Text>
              <Feather name="arrow-right" size={16} color={C.primary} />
            </Pressable>
          </View>
        </View>

        {/* Contact Banner */}
        <View style={styles.contactBanner}>
          <Text style={styles.contactTitle}>Get Involved</Text>
          <Text style={styles.contactSubtitle}>Donate, volunteer, or partner with us to create lasting change.</Text>
          <View style={styles.contactButtons}>
            <Pressable
              style={({ pressed }) => [styles.donateBtn, { opacity: pressed ? 0.9 : 1 }]}
              onPress={() => router.push("/(tabs)/more")}
            >
              <Feather name="heart" size={16} color={C.white} />
              <Text style={styles.donateBtnText}>Donate Now</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.contactBtn, { opacity: pressed ? 0.9 : 1 }]}
              onPress={() => router.push("/(tabs)/more")}
            >
              <Feather name="mail" size={16} color={C.primary} />
              <Text style={styles.contactBtnText}>Contact Us</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  heroContainer: {
    backgroundColor: C.primaryDark,
    paddingHorizontal: 20,
    paddingBottom: 40,
    minHeight: 320,
  },
  heroContent: {
    paddingTop: 20,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  logoBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: C.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: C.white,
  },
  logoName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: C.white,
    letterSpacing: 1,
  },
  logoTagline: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: C.gold,
    letterSpacing: 2,
  },
  heroTitle: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    color: C.white,
    lineHeight: 38,
    marginBottom: 12,
  },
  heroSubtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.8)",
    lineHeight: 22,
    marginBottom: 24,
  },
  heroDots: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 24,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  dotActive: {
    backgroundColor: C.gold,
    width: 20,
  },
  heroButtons: {
    flexDirection: "row",
    gap: 12,
  },
  btnPrimary: {
    backgroundColor: C.gold,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    flex: 1,
    alignItems: "center",
  },
  btnPrimaryText: {
    color: C.white,
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  btnOutline: {
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.5)",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    flex: 1,
    alignItems: "center",
  },
  btnOutlineText: {
    color: C.white,
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  section: {
    padding: 20,
    paddingVertical: 28,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: C.primary,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: C.text,
    marginBottom: 8,
  },
  sectionBody: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
    lineHeight: 24,
    marginBottom: 16,
  },
  statsScroll: {
    marginTop: 16,
    marginHorizontal: -4,
  },
  statCard: {
    backgroundColor: C.white,
    borderRadius: 14,
    padding: 16,
    marginHorizontal: 6,
    minWidth: 120,
    alignItems: "center",
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  statValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: C.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: C.textSecondary,
    textAlign: "center",
  },
  programGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 16,
  },
  programCard: {
    backgroundColor: C.white,
    borderRadius: 14,
    padding: 16,
    width: (width - 52) / 2,
    gap: 12,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  programIconBox: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  programTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: C.text,
    lineHeight: 18,
  },
  viewAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 16,
    alignSelf: "flex-start",
  },
  viewAllText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: C.primary,
  },
  lmsPromo: {
    backgroundColor: C.primary,
    margin: 20,
    borderRadius: 20,
    overflow: "hidden",
  },
  lmsPromoContent: {
    padding: 24,
    alignItems: "center",
  },
  lmsIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  lmsTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: C.white,
    textAlign: "center",
    marginBottom: 8,
  },
  lmsSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 20,
  },
  lmsBtn: {
    backgroundColor: C.white,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  lmsBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: C.primary,
  },
  contactBanner: {
    backgroundColor: C.backgroundSecondary,
    padding: 24,
    alignItems: "center",
  },
  contactTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: C.text,
    marginBottom: 8,
  },
  contactSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
    textAlign: "center",
    marginBottom: 20,
  },
  contactButtons: {
    flexDirection: "row",
    gap: 12,
  },
  donateBtn: {
    backgroundColor: C.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  donateBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: C.white,
  },
  contactBtn: {
    backgroundColor: C.white,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1.5,
    borderColor: C.primary,
  },
  contactBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: C.primary,
  },
});
