import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { apiGet, apiPost } from "@/constants/api";

const C = Colors.light;

const ADMIN_TABS = ["Courses", "Reviews", "Certificates", "News"];

function CoursesTab() {
  const { data: courses, isLoading, refetch } = useQuery({
    queryKey: ["admin-courses"],
    queryFn: () => apiGet<any[]>("/courses"),
  });

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("0");
  const [category, setCategory] = useState("Education");
  const [level, setLevel] = useState("Beginner");
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    if (!title || !description) {
      Alert.alert("Required", "Please fill title and description.");
      return;
    }
    setCreating(true);
    try {
      await apiPost("/courses", {
        title,
        description,
        price: parseFloat(price),
        currency: "PKR",
        category,
        level,
        isPublished: true,
      });
      refetch();
      setShowCreate(false);
      setTitle(""); setDescription(""); setPrice("0");
      Alert.alert("Created!", "Course created successfully.");
    } catch {
      Alert.alert("Error", "Failed to create course.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={styles.adminActionRow}>
        <Text style={styles.adminSectionTitle}>Manage Courses ({courses?.length || 0})</Text>
        <Pressable
          style={({ pressed }) => [styles.addBtn, { opacity: pressed ? 0.85 : 1 }]}
          onPress={() => setShowCreate(!showCreate)}
        >
          <Feather name={showCreate ? "minus" : "plus"} size={16} color={C.white} />
          <Text style={styles.addBtnText}>{showCreate ? "Cancel" : "Add"}</Text>
        </Pressable>
      </View>

      {showCreate && (
        <View style={styles.createForm}>
          <TextInput style={styles.adminInput} placeholder="Course title" placeholderTextColor={C.textMuted} value={title} onChangeText={setTitle} />
          <TextInput style={[styles.adminInput, styles.adminTextarea]} placeholder="Course description" placeholderTextColor={C.textMuted} multiline numberOfLines={3} value={description} onChangeText={setDescription} />
          <View style={styles.adminRow}>
            <TextInput style={[styles.adminInput, { flex: 1 }]} placeholder="Price (PKR)" placeholderTextColor={C.textMuted} keyboardType="numeric" value={price} onChangeText={setPrice} />
            <TextInput style={[styles.adminInput, { flex: 1 }]} placeholder="Category" placeholderTextColor={C.textMuted} value={category} onChangeText={setCategory} />
          </View>
          <TextInput style={styles.adminInput} placeholder="Level (Beginner/Intermediate/Advanced)" placeholderTextColor={C.textMuted} value={level} onChangeText={setLevel} />
          <Pressable
            style={({ pressed }) => [styles.submitBtn, { opacity: pressed || creating ? 0.85 : 1 }]}
            onPress={handleCreate}
            disabled={creating}
          >
            {creating ? <ActivityIndicator color={C.white} /> : <Text style={styles.submitBtnText}>Create Course</Text>}
          </Pressable>
        </View>
      )}

      {isLoading ? (
        <ActivityIndicator color={C.primary} />
      ) : (
        courses?.map((c: any) => (
          <View key={c.id} style={styles.adminCard}>
            <View style={styles.adminCardContent}>
              <Text style={styles.adminCardTitle}>{c.title}</Text>
              <Text style={styles.adminCardMeta}>{c.category} · {c.level} · PKR {Number(c.price).toLocaleString()}</Text>
              <View style={styles.adminCardStats}>
                <Text style={styles.adminCardStat}>{c.enrolledCount} enrolled</Text>
                <Text style={styles.adminCardStat}>Rating: {Number(c.rating).toFixed(1)}</Text>
                <View style={[styles.publishBadge, { backgroundColor: c.isPublished ? "#E8F5E9" : "#FFF3E0" }]}>
                  <Text style={[styles.publishBadgeText, { color: c.isPublished ? C.primary : C.warning }]}>
                    {c.isPublished ? "Published" : "Draft"}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        ))
      )}
    </View>
  );
}

function ReviewsTab() {
  const queryClient = useQueryClient();
  const { data: reviews, isLoading, refetch } = useQuery({
    queryKey: ["admin-reviews"],
    queryFn: () => apiGet<any[]>("/admin/reviews"),
  });

  const handleApprove = async (id: number) => {
    try {
      await apiPost(`/admin/reviews/${id}/approve`, {});
      refetch();
      Alert.alert("Approved!", "Review is now visible to students.");
    } catch {
      Alert.alert("Error", "Failed to approve review.");
    }
  };

  return (
    <View style={{ gap: 12 }}>
      <Text style={styles.adminSectionTitle}>Manage Reviews ({reviews?.length || 0})</Text>
      {isLoading ? (
        <ActivityIndicator color={C.primary} />
      ) : reviews?.length === 0 ? (
        <Text style={styles.emptyText}>No reviews yet.</Text>
      ) : (
        reviews?.map((r: any) => (
          <View key={r.id} style={styles.adminCard}>
            <View style={styles.adminCardContent}>
              <View style={styles.adminCardHeader}>
                <Text style={styles.adminCardTitle}>{r.studentName}</Text>
                <View style={[styles.statusBadge, { backgroundColor: r.isApproved ? "#E8F5E9" : "#FFF3E0" }]}>
                  <Text style={[styles.statusBadgeText, { color: r.isApproved ? C.primary : C.warning }]}>
                    {r.isApproved ? "Approved" : "Pending"}
                  </Text>
                </View>
              </View>
              <Text style={styles.adminCardMeta}>Rating: {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</Text>
              <Text style={styles.adminCardDesc} numberOfLines={2}>{r.comment}</Text>
              {!r.isApproved && (
                <Pressable
                  style={({ pressed }) => [styles.approveBtn, { opacity: pressed ? 0.85 : 1 }]}
                  onPress={() => handleApprove(r.id)}
                >
                  <Feather name="check" size={14} color={C.white} />
                  <Text style={styles.approveBtnText}>Approve Review</Text>
                </Pressable>
              )}
            </View>
          </View>
        ))
      )}
    </View>
  );
}

function CertificatesTab() {
  const { data: certs, isLoading, refetch } = useQuery({
    queryKey: ["admin-certs"],
    queryFn: () => apiGet<any[]>("/certificates"),
  });

  const [showCreate, setShowCreate] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [courseName, setCourseName] = useState("");
  const [completionDate, setCompletionDate] = useState("");
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    if (!studentName || !courseName || !completionDate) {
      Alert.alert("Required", "Fill all fields.");
      return;
    }
    setCreating(true);
    try {
      const cert = await apiPost<any>("/certificates", { studentName, courseName, completionDate, isVerified: true });
      refetch();
      setShowCreate(false);
      setStudentName(""); setCourseName(""); setCompletionDate("");
      Alert.alert("Created!", `Certificate ID: ${cert.certificateId}`);
    } catch {
      Alert.alert("Error", "Failed to create certificate.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={styles.adminActionRow}>
        <Text style={styles.adminSectionTitle}>Certificates ({certs?.length || 0})</Text>
        <Pressable
          style={({ pressed }) => [styles.addBtn, { opacity: pressed ? 0.85 : 1 }]}
          onPress={() => setShowCreate(!showCreate)}
        >
          <Feather name={showCreate ? "minus" : "plus"} size={16} color={C.white} />
          <Text style={styles.addBtnText}>{showCreate ? "Cancel" : "Issue"}</Text>
        </Pressable>
      </View>

      {showCreate && (
        <View style={styles.createForm}>
          <TextInput style={styles.adminInput} placeholder="Student name" placeholderTextColor={C.textMuted} value={studentName} onChangeText={setStudentName} />
          <TextInput style={styles.adminInput} placeholder="Course name" placeholderTextColor={C.textMuted} value={courseName} onChangeText={setCourseName} />
          <TextInput style={styles.adminInput} placeholder="Completion date (e.g. 2024-03-15)" placeholderTextColor={C.textMuted} value={completionDate} onChangeText={setCompletionDate} />
          <Pressable
            style={({ pressed }) => [styles.submitBtn, { opacity: pressed || creating ? 0.85 : 1 }]}
            onPress={handleCreate}
            disabled={creating}
          >
            {creating ? <ActivityIndicator color={C.white} /> : <Text style={styles.submitBtnText}>Issue Certificate</Text>}
          </Pressable>
        </View>
      )}

      {isLoading ? (
        <ActivityIndicator color={C.primary} />
      ) : (
        certs?.map((c: any) => (
          <View key={c.id} style={styles.adminCard}>
            <View style={styles.adminCardContent}>
              <View style={styles.adminCardHeader}>
                <Text style={styles.adminCardTitle}>{c.studentName}</Text>
                <View style={[styles.statusBadge, { backgroundColor: c.isVerified ? "#E8F5E9" : "#FFF3E0" }]}>
                  <Text style={[styles.statusBadgeText, { color: c.isVerified ? C.primary : C.warning }]}>
                    {c.isVerified ? "Verified" : "Pending"}
                  </Text>
                </View>
              </View>
              <Text style={styles.adminCardMeta}>{c.courseName}</Text>
              <Text style={styles.adminCardDesc}>ID: {c.certificateId}</Text>
              <Text style={styles.adminCardDesc}>Completed: {c.completionDate}</Text>
            </View>
          </View>
        ))
      )}
    </View>
  );
}

function NewsTab() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["news", "all"],
    queryFn: () => apiGet<{ items: any[]; total: number }>("/news"),
  });

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [type, setType] = useState("press_release");
  const [creating, setCreating] = useState(false);

  const NEWS_TYPES = ["press_release", "newsletter", "video", "report"];

  const handleCreate = async () => {
    if (!title || !summary) {
      Alert.alert("Required", "Fill title and summary.");
      return;
    }
    setCreating(true);
    try {
      await apiPost("/admin/news", { title, summary, type, tags: [type] });
      refetch();
      setShowCreate(false);
      setTitle(""); setSummary("");
      Alert.alert("Created!", "News item published.");
    } catch {
      Alert.alert("Error", "Failed to create news item.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={styles.adminActionRow}>
        <Text style={styles.adminSectionTitle}>News ({data?.total || 0})</Text>
        <Pressable
          style={({ pressed }) => [styles.addBtn, { opacity: pressed ? 0.85 : 1 }]}
          onPress={() => setShowCreate(!showCreate)}
        >
          <Feather name={showCreate ? "minus" : "plus"} size={16} color={C.white} />
          <Text style={styles.addBtnText}>{showCreate ? "Cancel" : "Add"}</Text>
        </Pressable>
      </View>

      {showCreate && (
        <View style={styles.createForm}>
          <TextInput style={styles.adminInput} placeholder="News title" placeholderTextColor={C.textMuted} value={title} onChangeText={setTitle} />
          <TextInput style={[styles.adminInput, styles.adminTextarea]} placeholder="Summary" placeholderTextColor={C.textMuted} multiline numberOfLines={3} value={summary} onChangeText={setSummary} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {NEWS_TYPES.map((t) => (
              <Pressable
                key={t}
                style={[styles.typeChip, type === t && styles.typeChipActive]}
                onPress={() => setType(t)}
              >
                <Text style={[styles.typeChipText, type === t && styles.typeChipTextActive]}>{t.replace("_", " ")}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <Pressable
            style={({ pressed }) => [styles.submitBtn, { opacity: pressed || creating ? 0.85 : 1 }]}
            onPress={handleCreate}
            disabled={creating}
          >
            {creating ? <ActivityIndicator color={C.white} /> : <Text style={styles.submitBtnText}>Publish News</Text>}
          </Pressable>
        </View>
      )}

      {isLoading ? (
        <ActivityIndicator color={C.primary} />
      ) : (
        data?.items.map((item: any) => (
          <View key={item.id} style={styles.adminCard}>
            <View style={styles.adminCardContent}>
              <Text style={styles.adminCardTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.adminCardMeta}>{item.type.replace("_", " ")} · {new Date(item.publishedAt).toLocaleDateString()}</Text>
              <Text style={styles.adminCardDesc} numberOfLines={1}>{item.summary}</Text>
            </View>
          </View>
        ))
      )}
    </View>
  );
}

export default function AdminScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState("Courses");

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View style={[styles.header, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.7 : 1 }]}
          onPress={() => router.back()}
        >
          <Feather name="arrow-left" size={20} color={C.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Admin Panel</Text>
          <Text style={styles.headerSubtitle}>Rupani Foundation CMS</Text>
        </View>
        <View style={styles.adminBadge}>
          <Feather name="shield" size={14} color={C.primary} />
          <Text style={styles.adminBadgeText}>Admin</Text>
        </View>
      </View>

      {/* Tab bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
        {ADMIN_TABS.map((tab) => (
          <Pressable
            key={tab}
            style={[styles.tabChipNav, activeTab === tab && styles.tabChipNavActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabChipNavText, activeTab === tab && styles.tabChipNavTextActive]}>{tab}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === "Courses" && <CoursesTab />}
        {activeTab === "Reviews" && <ReviewsTab />}
        {activeTab === "Certificates" && <CertificatesTab />}
        {activeTab === "News" && <NewsTab />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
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
  headerTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: C.text },
  headerSubtitle: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: C.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  adminBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.primary },
  tabScroll: {
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.cardBorder,
    paddingHorizontal: 8,
  },
  tabChipNav: { paddingHorizontal: 16, paddingVertical: 12, marginRight: 2 },
  tabChipNavActive: { borderBottomWidth: 2, borderBottomColor: C.primary },
  tabChipNavText: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.textSecondary },
  tabChipNavTextActive: { color: C.primary, fontFamily: "Inter_600SemiBold" },
  adminSectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.text, flex: 1 },
  adminActionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: C.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.white },
  createForm: {
    backgroundColor: C.backgroundSecondary,
    borderRadius: 14,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  adminInput: {
    backgroundColor: C.white,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.text,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  adminTextarea: { minHeight: 80, textAlignVertical: "top" },
  adminRow: { flexDirection: "row", gap: 8 },
  submitBtn: {
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  submitBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.white },
  adminCard: {
    backgroundColor: C.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.cardBorder,
    overflow: "hidden",
  },
  adminCardContent: { padding: 14, gap: 6 },
  adminCardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  adminCardTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text, flex: 1 },
  adminCardMeta: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.textSecondary },
  adminCardDesc: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textMuted },
  adminCardStats: { flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" },
  adminCardStat: { fontSize: 11, fontFamily: "Inter_400Regular", color: C.textMuted },
  publishBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  publishBadgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.3 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusBadgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold", textTransform: "uppercase" },
  approveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: C.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  approveBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.white },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textMuted, textAlign: "center", paddingVertical: 16 },
  typeChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, backgroundColor: C.backgroundTertiary, marginRight: 8, borderWidth: 1, borderColor: C.cardBorder },
  typeChipActive: { backgroundColor: C.primarySoft, borderColor: C.primary },
  typeChipText: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.textSecondary },
  typeChipTextActive: { color: C.primary, fontFamily: "Inter_600SemiBold" },
});
