import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Platform,
  Alert,
  TextInput,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { apiGet, apiPost } from "@/constants/api";

const C = Colors.light;

interface Lesson {
  id: number;
  title: string;
  description: string | null;
  videoUrl: string | null;
  documentUrl: string | null;
  downloadUrl: string | null;
  duration: string | null;
  orderIndex: number;
  isLocked: boolean;
}

interface Module {
  id: number;
  title: string;
  orderIndex: number;
  lessons: Lesson[];
}

interface Review {
  id: number;
  studentName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

interface CourseDetail {
  id: number;
  title: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  level: string;
  duration: string | null;
  enrolledCount: number;
  rating: number;
  curriculum: Module[];
  reviews: Review[];
  faq: FAQItem[];
}

const TABS = ["Overview", "Curriculum", "Reviews", "FAQ"];

function StarRating({ rating, interactive = false, onRate }: { rating: number; interactive?: boolean; onRate?: (r: number) => void }) {
  return (
    <View style={{ flexDirection: "row", gap: 4 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable key={star} onPress={() => interactive && onRate?.(star)} disabled={!interactive}>
          <Feather name="star" size={interactive ? 24 : 13} color={star <= Math.round(rating) ? "#F9A825" : "#DDD"} />
        </Pressable>
      ))}
    </View>
  );
}

export default function CourseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState("Overview");
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set([0]));
  const [expandedFAQ, setExpandedFAQ] = useState<Set<number>>(new Set());
  const [isPurchased, setIsPurchased] = useState(false);

  const [reviewName, setReviewName] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  const { data: course, isLoading } = useQuery({
    queryKey: ["course", id],
    queryFn: () => apiGet<CourseDetail>(`/courses/${id}`),
  });

  const toggleModule = (idx: number) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleFAQ = (idx: number) => {
    setExpandedFAQ((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleEnroll = () => {
    Alert.alert(
      "Enroll in Course",
      `Enroll in "${course?.title}" for ${course?.currency} ${Number(course?.price).toLocaleString()}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Enroll",
          onPress: () => {
            setIsPurchased(true);
            Alert.alert("Enrolled!", "You now have access to all course content.");
          },
        },
      ]
    );
  };

  const handleSubmitReview = async () => {
    if (!reviewName || !reviewComment) {
      Alert.alert("Required", "Please fill your name and comment.");
      return;
    }
    setSubmittingReview(true);
    try {
      await apiPost(`/courses/${id}/reviews`, { studentName: reviewName, rating: reviewRating, comment: reviewComment });
      Alert.alert("Thank You!", "Your review has been submitted and is pending approval.");
      setReviewName(""); setReviewComment(""); setReviewRating(5);
    } catch {
      Alert.alert("Error", "Failed to submit review. Please try again.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View style={[styles.backHeader, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.7 : 1 }]}
          onPress={() => router.back()}
        >
          <Feather name="arrow-left" size={20} color={C.text} />
        </Pressable>
        <Text style={styles.backTitle} numberOfLines={1}>Course</Text>
        <View style={{ width: 40 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator color={C.primary} style={{ marginTop: 32 }} />
      ) : !course ? (
        <View style={styles.notFound}><Text>Course not found</Text></View>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
          {/* Course Hero */}
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <Feather name="book-open" size={40} color={C.primaryLight} />
            </View>
            <View style={styles.heroBadgeRow}>
              <Text style={styles.categoryTag}>{course.category}</Text>
              <Text style={styles.levelTag}>{course.level}</Text>
              {course.duration && <Text style={styles.durationTag}>{course.duration}</Text>}
            </View>
            <Text style={styles.heroTitle}>{course.title}</Text>
            <View style={styles.heroMeta}>
              <StarRating rating={Number(course.rating)} />
              <Text style={styles.heroRating}>{Number(course.rating).toFixed(1)}</Text>
              <Text style={styles.heroEnrolled}>· {course.enrolledCount} enrolled</Text>
            </View>
          </View>

          {/* Enroll CTA */}
          <View style={styles.enrollBox}>
            <Text style={styles.price}>
              {Number(course.price) === 0 ? "Free" : `${course.currency} ${Number(course.price).toLocaleString()}`}
            </Text>
            {isPurchased ? (
              <View style={styles.enrolledBadge}>
                <Feather name="check-circle" size={16} color={C.primary} />
                <Text style={styles.enrolledText}>Enrolled - Full Access</Text>
              </View>
            ) : (
              <Pressable
                style={({ pressed }) => [styles.enrollBtn, { opacity: pressed ? 0.9 : 1 }]}
                onPress={handleEnroll}
              >
                <Text style={styles.enrollBtnText}>Enroll Now</Text>
              </Pressable>
            )}
          </View>

          {/* Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
            {TABS.map((tab) => (
              <Pressable
                key={tab}
                style={[styles.tabChip, activeTab === tab && styles.tabChipActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Tab Content */}
          <View style={styles.tabContent}>
            {activeTab === "Overview" && (
              <View style={{ gap: 16 }}>
                <Text style={styles.sectionTitle}>About This Course</Text>
                <Text style={styles.descText}>{course.description}</Text>

                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Feather name="users" size={20} color={C.primary} />
                    <Text style={styles.statNum}>{course.enrolledCount}</Text>
                    <Text style={styles.statLabel}>Students</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Feather name="star" size={20} color="#F9A825" />
                    <Text style={styles.statNum}>{Number(course.rating).toFixed(1)}</Text>
                    <Text style={styles.statLabel}>Rating</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Feather name="book" size={20} color={C.info} />
                    <Text style={styles.statNum}>{course.curriculum.reduce((a, m) => a + m.lessons.length, 0)}</Text>
                    <Text style={styles.statLabel}>Lessons</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Feather name="layers" size={20} color={C.warning} />
                    <Text style={styles.statNum}>{course.curriculum.length}</Text>
                    <Text style={styles.statLabel}>Modules</Text>
                  </View>
                </View>

                <View style={styles.featureCard}>
                  <Text style={styles.featureTitle}>What You'll Get</Text>
                  {["Video lessons with practical content", "Downloadable course materials", "PDF brochure & roadmap", "Community discussion access", "Rupani Foundation Certificate"].map((f) => (
                    <View key={f} style={styles.featureRow}>
                      <Feather name="check" size={14} color={C.primary} />
                      <Text style={styles.featureText}>{f}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {activeTab === "Curriculum" && (
              <View style={{ gap: 12 }}>
                <Text style={styles.sectionTitle}>Course Curriculum</Text>
                <Text style={styles.curriculumMeta}>
                  {course.curriculum.length} modules · {course.curriculum.reduce((a, m) => a + m.lessons.length, 0)} lessons
                </Text>
                {course.curriculum.map((mod, mIdx) => (
                  <View key={mod.id} style={styles.moduleCard}>
                    <Pressable style={styles.moduleHeader} onPress={() => toggleModule(mIdx)}>
                      <View style={styles.moduleNum}>
                        <Text style={styles.moduleNumText}>{mIdx + 1}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.moduleTitle}>{mod.title}</Text>
                        <Text style={styles.moduleMeta}>{mod.lessons.length} lessons</Text>
                      </View>
                      <Feather name={expandedModules.has(mIdx) ? "chevron-up" : "chevron-down"} size={18} color={C.textMuted} />
                    </Pressable>
                    {expandedModules.has(mIdx) && (
                      <View style={styles.lessonList}>
                        {mod.lessons.map((lesson, lIdx) => (
                          <View key={lesson.id} style={styles.lessonRow}>
                            <View style={[styles.lessonIcon, { backgroundColor: lesson.isLocked && !isPurchased ? C.backgroundTertiary : C.primarySoft }]}>
                              {lesson.isLocked && !isPurchased ? (
                                <Feather name="lock" size={12} color={C.textMuted} />
                              ) : lesson.videoUrl ? (
                                <Feather name="play" size={12} color={C.primary} />
                              ) : (
                                <Feather name="file-text" size={12} color={C.primary} />
                              )}
                            </View>
                            <View style={{ flex: 1 }}>
                              <Text style={[styles.lessonTitle, lesson.isLocked && !isPurchased && { color: C.textMuted }]}>
                                {lIdx + 1}. {lesson.title}
                              </Text>
                              {lesson.duration && <Text style={styles.lessonDuration}>{lesson.duration}</Text>}
                            </View>
                            {lesson.isLocked && !isPurchased && (
                              <Text style={styles.lockText}>Locked</Text>
                            )}
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}

            {activeTab === "Reviews" && (
              <View style={{ gap: 16 }}>
                <View style={styles.ratingOverview}>
                  <Text style={styles.ratingBig}>{Number(course.rating).toFixed(1)}</Text>
                  <StarRating rating={Number(course.rating)} />
                  <Text style={styles.ratingCount}>Based on {course.reviews.length} reviews</Text>
                </View>

                {course.reviews.length === 0 ? (
                  <Text style={styles.noReviews}>No reviews yet. Be the first!</Text>
                ) : (
                  course.reviews.map((review) => (
                    <View key={review.id} style={styles.reviewCard}>
                      <View style={styles.reviewHeader}>
                        <View style={styles.reviewAvatar}>
                          <Text style={styles.reviewAvatarText}>{review.studentName.charAt(0)}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.reviewName}>{review.studentName}</Text>
                          <StarRating rating={review.rating} />
                        </View>
                        <Text style={styles.reviewDate}>{new Date(review.createdAt).toLocaleDateString()}</Text>
                      </View>
                      <Text style={styles.reviewComment}>{review.comment}</Text>
                    </View>
                  ))
                )}

                <View style={styles.reviewForm}>
                  <Text style={styles.sectionTitle}>Write a Review</Text>
                  <View style={{ alignItems: "flex-start" }}>
                    <Text style={styles.ratingLabel}>Your Rating</Text>
                    <StarRating rating={reviewRating} interactive onRate={setReviewRating} />
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Your name"
                    placeholderTextColor={C.textMuted}
                    value={reviewName}
                    onChangeText={setReviewName}
                  />
                  <TextInput
                    style={[styles.input, styles.textarea]}
                    placeholder="Share your experience..."
                    placeholderTextColor={C.textMuted}
                    multiline
                    numberOfLines={3}
                    value={reviewComment}
                    onChangeText={setReviewComment}
                  />
                  <Pressable
                    style={({ pressed }) => [styles.submitBtn, { opacity: pressed || submittingReview ? 0.85 : 1 }]}
                    onPress={handleSubmitReview}
                    disabled={submittingReview}
                  >
                    {submittingReview ? (
                      <ActivityIndicator color={C.white} />
                    ) : (
                      <Text style={styles.submitBtnText}>Submit Review</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            )}

            {activeTab === "FAQ" && (
              <View style={{ gap: 8 }}>
                <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
                {course.faq.length === 0 ? (
                  <Text style={styles.noReviews}>No FAQ items yet.</Text>
                ) : (
                  course.faq.map((item, idx) => (
                    <Pressable
                      key={item.id}
                      style={styles.faqItem}
                      onPress={() => toggleFAQ(idx)}
                    >
                      <View style={styles.faqHeader}>
                        <Text style={styles.faqQuestion}>{item.question}</Text>
                        <Feather name={expandedFAQ.has(idx) ? "minus" : "plus"} size={18} color={C.primary} />
                      </View>
                      {expandedFAQ.has(idx) && (
                        <Text style={styles.faqAnswer}>{item.answer}</Text>
                      )}
                    </Pressable>
                  ))
                )}
              </View>
            )}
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
  backTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: C.text, flex: 1, textAlign: "center" },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  hero: {
    backgroundColor: C.primarySoft,
    padding: 20,
    alignItems: "center",
    gap: 10,
  },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 4,
  },
  heroBadgeRow: { flexDirection: "row", gap: 8 },
  categoryTag: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: C.primary, textTransform: "uppercase", letterSpacing: 0.5 },
  levelTag: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  durationTag: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  heroTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: C.text, textAlign: "center", lineHeight: 30 },
  heroMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  heroRating: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
  heroEnrolled: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted },
  enrollBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.cardBorder,
  },
  price: { fontSize: 22, fontFamily: "Inter_700Bold", color: C.primary },
  enrolledBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: C.primarySoft, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  enrolledText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.primary },
  enrollBtn: {
    backgroundColor: C.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  enrollBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: C.white },
  tabScroll: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.cardBorder, paddingHorizontal: 12 },
  tabChip: { paddingHorizontal: 16, paddingVertical: 12, marginRight: 4 },
  tabChipActive: { borderBottomWidth: 2, borderBottomColor: C.primary },
  tabText: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.textSecondary },
  tabTextActive: { color: C.primary, fontFamily: "Inter_600SemiBold" },
  tabContent: { padding: 16 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text, marginBottom: 4 },
  descText: { fontSize: 15, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 24 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", backgroundColor: C.backgroundSecondary, borderRadius: 14, padding: 16 },
  statItem: { alignItems: "center", gap: 4 },
  statNum: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.text },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  featureCard: { backgroundColor: C.white, borderRadius: 14, padding: 16, gap: 10, borderWidth: 1, borderColor: C.cardBorder },
  featureTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text, marginBottom: 4 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  featureText: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textSecondary },
  curriculumMeta: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted, marginBottom: 4 },
  moduleCard: { backgroundColor: C.white, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: C.cardBorder },
  moduleHeader: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  moduleNum: { width: 32, height: 32, borderRadius: 8, backgroundColor: C.primarySoft, alignItems: "center", justifyContent: "center" },
  moduleNumText: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.primary },
  moduleTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text },
  moduleMeta: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  lessonList: { borderTopWidth: 1, borderTopColor: C.cardBorder },
  lessonRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, paddingLeft: 16, borderBottomWidth: 1, borderBottomColor: C.backgroundTertiary },
  lessonIcon: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  lessonTitle: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.text },
  lessonDuration: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  lockText: { fontSize: 11, fontFamily: "Inter_500Medium", color: C.textMuted },
  ratingOverview: { alignItems: "center", gap: 8, paddingVertical: 16 },
  ratingBig: { fontSize: 48, fontFamily: "Inter_700Bold", color: C.text },
  ratingCount: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted },
  noReviews: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textMuted, textAlign: "center", paddingVertical: 16 },
  reviewCard: { backgroundColor: C.white, borderRadius: 14, padding: 16, gap: 10, borderWidth: 1, borderColor: C.cardBorder },
  reviewHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  reviewAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.primary, alignItems: "center", justifyContent: "center" },
  reviewAvatarText: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.white },
  reviewName: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text, marginBottom: 2 },
  reviewDate: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  reviewComment: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 21 },
  reviewForm: { backgroundColor: C.backgroundSecondary, borderRadius: 14, padding: 16, gap: 12 },
  ratingLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.text, marginBottom: 6 },
  input: { backgroundColor: C.white, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, fontFamily: "Inter_400Regular", color: C.text, borderWidth: 1, borderColor: C.cardBorder },
  textarea: { minHeight: 80, textAlignVertical: "top" },
  submitBtn: { backgroundColor: C.primary, borderRadius: 12, paddingVertical: 14, alignItems: "center", justifyContent: "center" },
  submitBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.white },
  faqItem: { backgroundColor: C.white, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: C.cardBorder, gap: 10 },
  faqHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  faqQuestion: { flex: 1, fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text },
  faqAnswer: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 21 },
});
