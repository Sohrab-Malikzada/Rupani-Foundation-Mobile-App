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
  Linking,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { apiGet, apiPost } from "@/constants/api";

const C = Colors.light;

const SECTIONS = [
  { key: "about", label: "About Us" },
  { key: "contact", label: "Contact" },
  { key: "donate", label: "Donate" },
  { key: "careers", label: "Careers" },
];

function AboutSection() {
  const { data: team, isLoading: teamLoading } = useQuery({
    queryKey: ["team"],
    queryFn: () => apiGet<any[]>("/content/team"),
  });
  const { data: partners, isLoading: partnersLoading } = useQuery({
    queryKey: ["partners"],
    queryFn: () => apiGet<any[]>("/content/partners"),
  });

  return (
    <View style={{ gap: 24 }}>
      <View style={styles.aboutBanner}>
        <Text style={styles.aboutBannerTitle}>Rupani Foundation</Text>
        <Text style={styles.aboutBannerSub}>Founded in 2007 · Registered Section 42</Text>
      </View>

      <View>
        <Text style={styles.subHeading}>Our Vision</Text>
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            To create a world where every individual has access to quality education, good health, and economic opportunities, regardless of their background.
          </Text>
        </View>
      </View>

      <View>
        <Text style={styles.subHeading}>Our Mission</Text>
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            To create long lasting solutions to poverty by enhancing skills through value addition in local resources and promote holistic development of children by providing educational and ECD services.
          </Text>
        </View>
      </View>

      <View>
        <Text style={styles.subHeading}>Our Values</Text>
        {["Integrity & Transparency", "Community Inclusion", "Innovation & Excellence", "Gender Equity", "Sustainability"].map((v) => (
          <View key={v} style={styles.valueRow}>
            <Feather name="check-circle" size={16} color={C.primary} />
            <Text style={styles.valueText}>{v}</Text>
          </View>
        ))}
      </View>

      <View>
        <Text style={styles.subHeading}>Leadership</Text>
        {teamLoading ? (
          <ActivityIndicator color={C.primary} />
        ) : (
          team?.map((m: any) => (
            <View key={m.id} style={styles.teamCard}>
              <View style={styles.teamAvatar}>
                <Text style={styles.teamAvatarText}>{m.name.charAt(0)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.teamName}>{m.name}</Text>
                <Text style={styles.teamTitle}>{m.title}</Text>
                {m.bio && <Text style={styles.teamBio} numberOfLines={2}>{m.bio}</Text>}
              </View>
            </View>
          ))
        )}
      </View>

      <View>
        <Text style={styles.subHeading}>Our Partners</Text>
        {partnersLoading ? (
          <ActivityIndicator color={C.primary} />
        ) : (
          <View style={styles.partnerGrid}>
            {partners?.map((p: any) => (
              <View key={p.id} style={styles.partnerChip}>
                <Text style={styles.partnerText}>{p.name}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <Pressable
        style={({ pressed }) => [styles.adminBtn, { opacity: pressed ? 0.85 : 1 }]}
        onPress={() => router.push("/admin")}
      >
        <Feather name="settings" size={16} color={C.white} />
        <Text style={styles.adminBtnText}>Admin Panel</Text>
      </Pressable>
    </View>
  );
}

function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const { data: locations, isLoading } = useQuery({
    queryKey: ["locations"],
    queryFn: () => apiGet<any[]>("/content/locations"),
  });

  const handleSubmit = async () => {
    if (!name || !email || !subject || !message) {
      Alert.alert("Required", "Please fill all fields.");
      return;
    }
    setLoading(true);
    try {
      await apiPost("/contact", { name, email, subject, message });
      Alert.alert("Sent!", "Your message has been received. We will get back to you soon.");
      setName(""); setEmail(""); setSubject(""); setMessage("");
    } catch {
      Alert.alert("Error", "Failed to send. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const offices = locations?.filter((l: any) => l.country === "Pakistan");

  return (
    <View style={{ gap: 20 }}>
      <View style={styles.contactQuickLinks}>
        <Pressable style={styles.quickLink} onPress={() => Linking.openURL("tel:+92581145709")}>
          <Feather name="phone" size={20} color={C.primary} />
          <Text style={styles.quickLinkText}>+92-5811-459709</Text>
        </Pressable>
        <Pressable style={styles.quickLink} onPress={() => Linking.openURL("mailto:info@rupanifoundation.org")}>
          <Feather name="mail" size={20} color={C.primary} />
          <Text style={styles.quickLinkText}>info@rupanifoundation.org</Text>
        </Pressable>
      </View>

      <View>
        <Text style={styles.subHeading}>Our Offices</Text>
        {isLoading ? <ActivityIndicator color={C.primary} /> : (
          offices?.map((loc: any) => (
            <View key={loc.id} style={styles.officeCard}>
              <Feather name="map-pin" size={16} color={C.primary} style={{ marginTop: 2 }} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.officeName}>{loc.name}</Text>
                {loc.address && <Text style={styles.officeAddress}>{loc.address}</Text>}
                {loc.phone && <Text style={styles.officePhone}>{loc.phone}</Text>}
              </View>
            </View>
          ))
        )}
      </View>

      <View>
        <Text style={styles.subHeading}>Send a Message</Text>
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Your Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Full name"
              placeholderTextColor={C.textMuted}
              value={name}
              onChangeText={setName}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="your@email.com"
              placeholderTextColor={C.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Subject</Text>
            <TextInput
              style={styles.input}
              placeholder="How can we help?"
              placeholderTextColor={C.textMuted}
              value={subject}
              onChangeText={setSubject}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Message</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              placeholder="Your message..."
              placeholderTextColor={C.textMuted}
              multiline
              numberOfLines={4}
              value={message}
              onChangeText={setMessage}
            />
          </View>
          <Pressable
            style={({ pressed }) => [styles.submitBtn, { opacity: pressed || loading ? 0.85 : 1 }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={C.white} />
            ) : (
              <>
                <Feather name="send" size={16} color={C.white} />
                <Text style={styles.submitBtnText}>Send Message</Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function DonateSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState("5000");
  const [program, setProgram] = useState("General");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const QUICK_AMOUNTS = ["1000", "5000", "10000", "25000", "50000"];
  const PROGRAMS = ["General", "Early Childhood Development", "Education", "Mental Health", "Humanitarian Assistance"];

  const handleDonate = async () => {
    if (!name || !email || !amount) {
      Alert.alert("Required", "Please fill your name, email, and donation amount.");
      return;
    }
    setLoading(true);
    try {
      await apiPost("/donations", { name, email, amount: parseFloat(amount), currency: "PKR", program, message });
      Alert.alert("Thank You!", `Your donation of PKR ${parseFloat(amount).toLocaleString()} has been recorded. Rupani Foundation thanks you for your generosity.`);
      setName(""); setEmail(""); setAmount("5000"); setMessage("");
    } catch {
      Alert.alert("Error", "Failed to process donation. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ gap: 20 }}>
      <View style={styles.donateBanner}>
        <Feather name="heart" size={32} color={C.white} />
        <Text style={styles.donateBannerTitle}>Make a Difference</Text>
        <Text style={styles.donateBannerSub}>
          Your contribution helps us reach more children, families, and communities across Pakistan.
        </Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Your Name</Text>
          <TextInput style={styles.input} placeholder="Full name" placeholderTextColor={C.textMuted} value={name} onChangeText={setName} />
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Email Address</Text>
          <TextInput style={styles.input} placeholder="your@email.com" placeholderTextColor={C.textMuted} keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Donation Amount (PKR)</Text>
          <View style={styles.amountRow}>
            {QUICK_AMOUNTS.map((a) => (
              <Pressable
                key={a}
                style={[styles.amountChip, amount === a && styles.amountChipActive]}
                onPress={() => setAmount(a)}
              >
                <Text style={[styles.amountChipText, amount === a && styles.amountChipTextActive]}>
                  {parseInt(a).toLocaleString()}
                </Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            style={[styles.input, { marginTop: 8 }]}
            placeholder="Custom amount"
            placeholderTextColor={C.textMuted}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Program Area</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {PROGRAMS.map((p) => (
              <Pressable
                key={p}
                style={[styles.progChip, program === p && styles.progChipActive]}
                onPress={() => setProgram(p)}
              >
                <Text style={[styles.progChipText, program === p && styles.progChipTextActive]} numberOfLines={1}>{p}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Message (Optional)</Text>
          <TextInput style={[styles.input, styles.textarea]} placeholder="Your message..." placeholderTextColor={C.textMuted} multiline numberOfLines={3} value={message} onChangeText={setMessage} />
        </View>

        <Pressable
          style={({ pressed }) => [styles.donateSubmitBtn, { opacity: pressed || loading ? 0.85 : 1 }]}
          onPress={handleDonate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={C.white} />
          ) : (
            <>
              <Feather name="heart" size={16} color={C.white} />
              <Text style={styles.submitBtnText}>Donate PKR {parseFloat(amount || "0").toLocaleString()}</Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

function CareersSection() {
  return (
    <View style={{ gap: 16 }}>
      <View style={styles.infoCard}>
        <Text style={styles.infoText}>
          Join Rupani Foundation and be part of a team dedicated to creating lasting change in communities across Pakistan and beyond.
        </Text>
      </View>
      <View style={styles.careerItem}>
        <View style={[styles.careerIconBox, { backgroundColor: C.primarySoft }]}>
          <Feather name="users" size={20} color={C.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.careerTitle}>Program Officers</Text>
          <Text style={styles.careerLocation}>Gilgit-Baltistan, Sindh</Text>
          <Text style={styles.careerType}>Full-time</Text>
        </View>
        <Pressable style={styles.applyBtn} onPress={() => Linking.openURL("mailto:info@rupanifoundation.org?subject=Job Application")}>
          <Text style={styles.applyBtnText}>Apply</Text>
        </Pressable>
      </View>
      <View style={styles.careerItem}>
        <View style={[styles.careerIconBox, { backgroundColor: "#E3F2FD" }]}>
          <Feather name="book" size={20} color="#1565C0" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.careerTitle}>ECD Educators</Text>
          <Text style={styles.careerLocation}>Multiple Locations</Text>
          <Text style={styles.careerType}>Contract</Text>
        </View>
        <Pressable style={styles.applyBtn} onPress={() => Linking.openURL("mailto:info@rupanifoundation.org?subject=ECD Educator Application")}>
          <Text style={styles.applyBtnText}>Apply</Text>
        </Pressable>
      </View>
      <View style={styles.careerItem}>
        <View style={[styles.careerIconBox, { backgroundColor: "#FFF3E0" }]}>
          <Feather name="monitor" size={20} color="#E65100" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.careerTitle}>Tech Fellow</Text>
          <Text style={styles.careerLocation}>Gilgit-Baltistan</Text>
          <Text style={styles.careerType}>Fellowship</Text>
        </View>
        <Pressable style={styles.applyBtn} onPress={() => Linking.openURL("mailto:info@rupanifoundation.org?subject=Tech Fellow Application")}>
          <Text style={styles.applyBtnText}>Apply</Text>
        </Pressable>
      </View>
      <Text style={styles.careerNote}>
        To apply, email your CV to info@rupanifoundation.org with the position title in the subject line.
      </Text>
    </View>
  );
}

export default function MoreScreen() {
  const insets = useSafeAreaInsets();
  const [activeSection, setActiveSection] = useState("about");

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <View style={[styles.header, { paddingTop: Platform.OS === "web" ? insets.top + 67 : insets.top + 16 }]}>
        <Text style={styles.headerTitle}>
          {activeSection === "about" ? "About Us" : activeSection === "contact" ? "Contact" : activeSection === "donate" ? "Donate" : "Careers"}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.navScroll}>
          {SECTIONS.map((s) => (
            <Pressable
              key={s.key}
              style={[styles.navChip, activeSection === s.key && styles.navChipActive]}
              onPress={() => setActiveSection(s.key)}
            >
              <Text style={[styles.navChipText, activeSection === s.key && styles.navChipTextActive]}>{s.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: Platform.OS === "web" ? 120 : 100 }}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {activeSection === "about" && <AboutSection />}
        {activeSection === "contact" && <ContactSection />}
        {activeSection === "donate" && <DonateSection />}
        {activeSection === "careers" && <CareersSection />}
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
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: C.text,
  },
  navScroll: { marginHorizontal: -4 },
  navChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.backgroundTertiary,
    marginHorizontal: 4,
  },
  navChipActive: { backgroundColor: C.primary },
  navChipText: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textSecondary },
  navChipTextActive: { color: C.white, fontFamily: "Inter_600SemiBold" },
  aboutBanner: {
    backgroundColor: C.primaryDark,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  aboutBannerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: C.white, marginBottom: 4 },
  aboutBannerSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.7)" },
  subHeading: { fontSize: 17, fontFamily: "Inter_700Bold", color: C.text, marginBottom: 10 },
  infoCard: {
    backgroundColor: C.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  infoText: { fontSize: 14, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 22 },
  valueRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
  valueText: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.text },
  teamCard: {
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
    backgroundColor: C.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.cardBorder,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  teamAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  teamAvatarText: { fontSize: 18, fontFamily: "Inter_700Bold", color: C.white },
  teamName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text },
  teamTitle: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.primary, marginBottom: 4 },
  teamBio: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 18 },
  partnerGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  partnerChip: {
    backgroundColor: C.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  partnerText: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.primaryDark },
  adminBtn: {
    backgroundColor: C.primaryDark,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
  },
  adminBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.white },
  contactQuickLinks: {
    backgroundColor: C.primarySoft,
    borderRadius: 14,
    padding: 16,
    gap: 12,
  },
  quickLink: { flexDirection: "row", alignItems: "center", gap: 12 },
  quickLinkText: { fontSize: 14, fontFamily: "Inter_500Medium", color: C.primaryDark },
  officeCard: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    backgroundColor: C.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: C.cardBorder,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 1,
  },
  officeName: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: C.text },
  officeAddress: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textSecondary, lineHeight: 18 },
  officePhone: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.primary },
  form: { gap: 16 },
  inputGroup: { gap: 6 },
  inputLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.text },
  input: {
    backgroundColor: C.backgroundSecondary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: C.text,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  textarea: { minHeight: 100, textAlignVertical: "top" },
  submitBtn: {
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: C.white },
  donateBanner: {
    backgroundColor: C.primary,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    gap: 12,
  },
  donateBannerTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: C.white },
  donateBannerSub: { fontSize: 14, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.85)", textAlign: "center", lineHeight: 21 },
  amountRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  amountChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: C.backgroundTertiary,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  amountChipActive: { backgroundColor: C.primarySoft, borderColor: C.primary },
  amountChipText: { fontSize: 13, fontFamily: "Inter_500Medium", color: C.textSecondary },
  amountChipTextActive: { color: C.primary, fontFamily: "Inter_600SemiBold" },
  progChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: C.backgroundTertiary,
    marginRight: 8,
    borderWidth: 1,
    borderColor: C.cardBorder,
    maxWidth: 160,
  },
  progChipActive: { backgroundColor: C.primarySoft, borderColor: C.primary },
  progChipText: { fontSize: 12, fontFamily: "Inter_500Medium", color: C.textSecondary },
  progChipTextActive: { color: C.primary, fontFamily: "Inter_600SemiBold" },
  donateSubmitBtn: {
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  careerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: C.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.cardBorder,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  careerIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  careerTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: C.text },
  careerLocation: { fontSize: 12, fontFamily: "Inter_400Regular", color: C.textSecondary },
  careerType: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: C.primary, textTransform: "uppercase", letterSpacing: 0.5, marginTop: 2 },
  applyBtn: {
    backgroundColor: C.primarySoft,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  applyBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: C.primary },
  careerNote: { fontSize: 13, fontFamily: "Inter_400Regular", color: C.textMuted, textAlign: "center", lineHeight: 20 },
});
