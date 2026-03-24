import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Platform,
  TextInput,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { apiGet } from "@/constants/api";

const C = Colors.light;

interface Course {
  id: number;
  title: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  level: string;
  duration: string;
  enrolledCount: number;
  rating: number;
  isPublished: boolean;
}

const CATEGORIES = ["All", "Education", "Leadership", "Health", "Entrepreneurship"];

const LEVEL_COLORS: Record<string, string> = {
  Beginner: "#2E7D32",
  Intermediate: "#E65100",
  Advanced: "#B71C1C",
};

function StarRating({ rating }: { rating: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Feather
          key={star}
          name="star"
          size={11}
          color={star <= Math.round(rating) ? "#F9A825" : "#DDD"}
        />
      ))}
    </View>
  );
}

function CourseCard({ course }: { course: Course }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.courseCard, { opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
      onPress={() => router.push({ pathname: "/course/[id]", params: { id: course.id.toString() } })}
    >
      <View style={styles.courseImagePlaceholder}>
        <Feather name="book-open" size={32} color={C.primaryLight} />
        <View style={[styles.levelBadge, { backgroundColor: (LEVEL_COLORS[course.level] || C.primary) + "20" }]}>
          <Text style={[styles.levelText, { color: LEVEL_COLORS[course.level] || C.primary }]}>{course.level}</Text>
        </View>
      </View>
      <View style={styles.courseBody}>
        <View style={styles.categoryRow}>
          <Text style={styles.categoryTag}>{course.category}</Text>
          {course.duration && <Text style={styles.durationTag}>{course.duration}</Text>}
        </View>
        <Text style={styles.courseTitle} numberOfLines={2}>{course.title}</Text>
        <Text style={styles.courseDesc} numberOfLines={2}>{course.description}</Text>
        <View style={styles.courseFooter}>
          <View style={styles.ratingRow}>
            <StarRating rating={Number(course.rating)} />
            <Text style={styles.ratingText}>{Number(course.rating).toFixed(1)}</Text>
            <Text style={styles.enrollText}>({course.enrolledCount})</Text>
          </View>
          <Text style={styles.priceText}>
            {Number(course.price) === 0 ? "Free" : `${course.currency} ${Number(course.price).toLocaleString()}`}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function LearnScreen() {
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchText, setSearchText] = useState("");

  const { data: courses, isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: () => apiGet<Course[]>("/courses"),
  });

  const filtered = courses?.filter((c) => {
    const matchCat = selectedCategory === "All" || c.category === selectedCategory;
    const matchSearch = !searchText || c.title.toLowerCase().includes(searchText.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 16 }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Learning Hub</Text>
            <Text style={styles.headerSubtitle}>Professional development courses</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.verifyBtn, { opacity: pressed ? 0.8 : 1 }]}
            onPress={() => router.push("/verify")}
          >
            <Feather name="shield" size={16} color={C.primary} />
            <Text style={styles.verifyBtnText}>Verify</Text>
          </Pressable>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <Feather name="search" size={16} color={C.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search courses..."
            placeholderTextColor={C.textMuted}
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText !== "" && (
            <Pressable onPress={() => setSearchText("")}>
              <Feather name="x" size={16} color={C.textMuted} />
            </Pressable>
          )}
        </View>

        {/* Categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              style={[styles.catChip, selectedCategory === cat && styles.catChipActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.catChipText, selectedCategory === cat && styles.catChipTextActive]}>{cat}</Text>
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
        ) : filtered?.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="book" size={48} color={C.textMuted} />
            <Text style={styles.emptyTitle}>No courses found</Text>
            <Text style={styles.emptySubtitle}>Try a different category or search term</Text>
          </View>
        ) : (
          <>
            <Text style={styles.resultCount}>{filtered?.length} courses available</Text>
            {filtered?.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </>
        )}

        {/* Certificate Verify CTA */}
        <Pressable
          style={({ pressed }) => [styles.certBanner, { opacity: pressed ? 0.9 : 1 }]}
          onPress={() => router.push("/verify")}
        >
          <View style={styles.certBannerIcon}>
            <Feather name="award" size={24} color={C.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.certBannerTitle}>Certificate Verification</Text>
            <Text style={styles.certBannerSub}>Verify Rupani Foundation certificates instantly</Text>
          </View>
          <Feather name="chevron-right" size={20} color={C.textMuted} />
        </Pressable>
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
    gap: 12,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: C.text,
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
  },
  verifyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: C.primarySoft,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  verifyBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: C.primary,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: C.backgroundSecondary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.text,
  },
  catScroll: {
    marginHorizontal: -4,
  },
  catChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: C.backgroundTertiary,
    marginHorizontal: 4,
  },
  catChipActive: {
    backgroundColor: C.primary,
  },
  catChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: C.textSecondary,
  },
  catChipTextActive: {
    color: C.white,
    fontFamily: "Inter_600SemiBold",
  },
  resultCount: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: C.textMuted,
    marginBottom: 12,
  },
  courseCard: {
    backgroundColor: C.white,
    borderRadius: 16,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  courseImagePlaceholder: {
    height: 140,
    backgroundColor: C.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  levelBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  levelText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  courseBody: {
    padding: 16,
    gap: 8,
  },
  categoryRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  categoryTag: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: C.primary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  durationTag: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  courseTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: C.text,
    lineHeight: 24,
  },
  courseDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
    lineHeight: 19,
  },
  courseFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: C.text,
  },
  enrollText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
  },
  priceText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: C.primary,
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
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.textMuted,
    textAlign: "center",
  },
  certBanner: {
    backgroundColor: C.white,
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 8,
    borderWidth: 1,
    borderColor: C.cardBorder,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  certBannerIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: C.goldLight,
    alignItems: "center",
    justifyContent: "center",
  },
  certBannerTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: C.text,
    marginBottom: 2,
  },
  certBannerSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: C.textSecondary,
  },
});
