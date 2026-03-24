import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ActivityIndicator,
  Platform,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { apiPost } from "@/constants/api";

const C = Colors.light;

interface Certificate {
  id: number;
  certificateId: string;
  studentName: string;
  courseName: string;
  completionDate: string;
  isVerified: boolean;
  createdAt: string;
}

interface VerificationResult {
  found: boolean;
  certificate: Certificate | null;
}

export default function VerifyScreen() {
  const insets = useSafeAreaInsets();
  const [certId, setCertId] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [searched, setSearched] = useState(false);

  const handleVerify = async () => {
    if (!certId.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await apiPost<VerificationResult>("/certificates/verify", { certificateId: certId.trim() });
      setResult(data);
      setSearched(true);
    } catch {
      setSearched(true);
      setResult({ found: false, certificate: null });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setCertId("");
    setResult(null);
    setSearched(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View style={[styles.header, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 12 }]}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.7 : 1 }]}
          onPress={() => router.back()}
        >
          <Feather name="arrow-left" size={20} color={C.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Certificate Verification</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, gap: 24, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerIcon}>
            <Feather name="award" size={36} color={C.gold} />
          </View>
          <Text style={styles.bannerTitle}>Verify a Certificate</Text>
          <Text style={styles.bannerSubtitle}>
            Enter a Rupani Foundation certificate ID to verify authenticity. This system is available to HR departments and employers.
          </Text>
        </View>

        {/* Input */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Certificate ID</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="e.g. RF-2024-001-FATIMA"
              placeholderTextColor={C.textMuted}
              value={certId}
              onChangeText={setCertId}
              autoCapitalize="characters"
              autoCorrect={false}
            />
            <Pressable
              style={({ pressed }) => [styles.verifyBtn, { opacity: pressed || loading || !certId.trim() ? 0.7 : 1 }]}
              onPress={handleVerify}
              disabled={loading || !certId.trim()}
            >
              {loading ? (
                <ActivityIndicator color={C.white} size="small" />
              ) : (
                <Feather name="search" size={18} color={C.white} />
              )}
            </Pressable>
          </View>
        </View>

        {/* Sample IDs */}
        <View style={styles.sampleSection}>
          <Text style={styles.sampleLabel}>Try a sample:</Text>
          <View style={styles.sampleChips}>
            {["RF-2024-001-FATIMA", "RF-2024-002-AHMED", "RF-2024-003-SANA"].map((sample) => (
              <Pressable
                key={sample}
                style={styles.sampleChip}
                onPress={() => setCertId(sample)}
              >
                <Text style={styles.sampleChipText}>{sample}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Result */}
        {searched && result && (
          <View style={result.found ? styles.resultFound : styles.resultNotFound}>
            {result.found && result.certificate ? (
              <>
                <View style={styles.resultHeader}>
                  {result.certificate.isVerified ? (
                    <View style={styles.verifiedBadge}>
                      <Feather name="shield" size={20} color={C.white} />
                      <Text style={styles.verifiedBadgeText}>VERIFIED</Text>
                    </View>
                  ) : (
                    <View style={styles.pendingBadge}>
                      <Feather name="clock" size={20} color={C.warning} />
                      <Text style={styles.pendingBadgeText}>PENDING VERIFICATION</Text>
                    </View>
                  )}
                </View>

                <View style={styles.certDetails}>
                  <View style={styles.certRow}>
                    <Text style={styles.certKey}>Student Name</Text>
                    <Text style={styles.certValue}>{result.certificate.studentName}</Text>
                  </View>
                  <View style={styles.certDivider} />
                  <View style={styles.certRow}>
                    <Text style={styles.certKey}>Course</Text>
                    <Text style={styles.certValue}>{result.certificate.courseName}</Text>
                  </View>
                  <View style={styles.certDivider} />
                  <View style={styles.certRow}>
                    <Text style={styles.certKey}>Completion Date</Text>
                    <Text style={styles.certValue}>{result.certificate.completionDate}</Text>
                  </View>
                  <View style={styles.certDivider} />
                  <View style={styles.certRow}>
                    <Text style={styles.certKey}>Certificate ID</Text>
                    <Text style={[styles.certValue, styles.certId]}>{result.certificate.certificateId}</Text>
                  </View>
                  <View style={styles.certDivider} />
                  <View style={styles.certRow}>
                    <Text style={styles.certKey}>Status</Text>
                    <Text style={[styles.certValue, { color: result.certificate.isVerified ? C.success : C.warning }]}>
                      {result.certificate.isVerified ? "Verified by Rupani Foundation" : "Pending Admin Verification"}
                    </Text>
                  </View>
                </View>

                <View style={styles.issuedBy}>
                  <Feather name="award" size={14} color={C.primary} />
                  <Text style={styles.issuedByText}>Issued by Rupani Foundation Pakistan</Text>
                </View>
              </>
            ) : (
              <>
                <View style={styles.notFoundIcon}>
                  <Feather name="x-circle" size={48} color="#D32F2F" />
                </View>
                <Text style={styles.notFoundTitle}>Certificate Not Found</Text>
                <Text style={styles.notFoundText}>
                  No certificate with ID "{certId}" was found in our database. Please check the ID and try again.
                </Text>
              </>
            )}

            <Pressable
              style={({ pressed }) => [styles.resetBtn, { opacity: pressed ? 0.8 : 1 }]}
              onPress={handleReset}
            >
              <Text style={styles.resetBtnText}>Search Again</Text>
            </Pressable>
          </View>
        )}

        {/* Info */}
        <View style={styles.infoBox}>
          <Feather name="info" size={16} color={C.info} />
          <Text style={styles.infoText}>
            For HR departments: This page provides real-time verification of certificates issued by Rupani Foundation. Contact info@rupanifoundation.org for official verification letters.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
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
  headerTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: C.text },
  banner: {
    backgroundColor: C.primaryDark,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 12,
  },
  bannerIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  bannerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: C.white },
  bannerSubtitle: { fontSize: 14, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)", textAlign: "center", lineHeight: 21 },
  inputSection: { gap: 8 },
  inputLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
  inputRow: { flexDirection: "row", gap: 10 },
  input: {
    flex: 1,
    backgroundColor: C.backgroundSecondary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: C.text,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  verifyBtn: {
    backgroundColor: C.primary,
    borderRadius: 12,
    width: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  sampleSection: { gap: 8 },
  sampleLabel: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textMuted },
  sampleChips: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  sampleChip: {
    backgroundColor: C.backgroundTertiary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  sampleChipText: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.textSecondary },
  resultFound: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#C8E6C9",
    overflow: "hidden",
  },
  resultNotFound: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#FFCDD2",
    padding: 24,
    alignItems: "center",
    gap: 12,
  },
  resultHeader: {
    backgroundColor: C.primarySoft,
    padding: 16,
    alignItems: "center",
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: C.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  verifiedBadgeText: { fontSize: 14, fontFamily: "Inter_700Bold", color: C.white, letterSpacing: 1 },
  pendingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFF3E0",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  pendingBadgeText: { fontSize: 13, fontFamily: "Inter_700Bold", color: C.warning },
  certDetails: { padding: 16, gap: 0 },
  certRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 12, gap: 16 },
  certKey: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textMuted, flex: 1 },
  certValue: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text, flex: 2, textAlign: "right" },
  certId: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: C.primary },
  certDivider: { height: 1, backgroundColor: C.backgroundTertiary },
  issuedBy: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 14,
    backgroundColor: C.backgroundSecondary,
    borderTopWidth: 1,
    borderTopColor: C.cardBorder,
  },
  issuedByText: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textSecondary },
  notFoundIcon: { marginBottom: 4 },
  notFoundTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#D32F2F" },
  notFoundText: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textSecondary, textAlign: "center", lineHeight: 21 },
  resetBtn: {
    backgroundColor: C.backgroundSecondary,
    margin: 16,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  resetBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text },
  infoBox: {
    backgroundColor: "#E3F2FD",
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
  },
  infoText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", color: "#1565C0", lineHeight: 20 },
});
