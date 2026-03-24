import { db } from "@workspace/db";
import {
  programsTable,
  statsTable,
  teamMembersTable,
  partnersTable,
  locationsTable,
  newsTable,
  coursesTable,
  modulesTable,
  lessonsTable,
  faqTable,
  reviewsTable,
  certificatesTable,
} from "@workspace/db/schema";

async function seed() {
  console.log("Seeding database...");

  await db.delete(certificatesTable);
  await db.delete(lessonsTable);
  await db.delete(modulesTable);
  await db.delete(faqTable);
  await db.delete(reviewsTable);
  await db.delete(coursesTable);
  await db.delete(newsTable);
  await db.delete(locationsTable);
  await db.delete(partnersTable);
  await db.delete(teamMembersTable);
  await db.delete(statsTable);
  await db.delete(programsTable);

  await db.insert(programsTable).values([
    { title: "Early Childhood Development", description: "Holistic development programs for children from conception to 8 years, including ECD centers, teacher training, and parental support.", icon: "child", color: "#2E7D32", orderIndex: 0 },
    { title: "Education", description: "Quality education initiatives including Girls' Right to Education, Tech Fellow projects integrating STEAM education in government schools.", icon: "book", color: "#1565C0", orderIndex: 1 },
    { title: "Economic Inclusion", description: "Skill development and livelihood programs training youth in employable skills, promoting value addition in local resources.", icon: "trending-up", color: "#E65100", orderIndex: 2 },
    { title: "Brain Well-Being", description: "Mental health programs reducing stigma, increasing access to care, and promoting emotional well-being across communities.", icon: "heart", color: "#6A1B9A", orderIndex: 3 },
    { title: "Natural Resource Management", description: "Sustainable management of natural resources in mountainous and desert regions, supporting community livelihoods.", icon: "leaf", color: "#00695C", orderIndex: 4 },
    { title: "Humanitarian Assistance", description: "Emergency response and humanitarian aid to vulnerable populations affected by disasters and crises across Pakistan.", icon: "hands-helping", color: "#B71C1C", orderIndex: 5 },
  ]);

  await db.insert(statsTable).values([
    { value: "1,12,499", label: "Total Beneficiaries", description: "Direct beneficiaries reached in 2023-24", orderIndex: 0 },
    { value: "347+", label: "ECD Centers", description: "Established across Pakistan", orderIndex: 1 },
    { value: "5,019", label: "Teachers Trained", description: "ECD educators and teachers trained", orderIndex: 2 },
    { value: "18 Years", label: "Of Service", description: "Serving communities since 2007", orderIndex: 3 },
    { value: "48,444", label: "Future Skills", description: "Students trained in future skills", orderIndex: 4 },
    { value: "10 Districts", label: "GB Coverage", description: "Programs across Gilgit-Baltistan districts", orderIndex: 5 },
  ]);

  await db.insert(teamMembersTable).values([
    { name: "Nasruddin Rupani", title: "Founding Chairman", department: "Leadership", bio: "Founder and visionary leader of Rupani Foundation. His commitment extends to all individuals and communities, striving to foster a positive and lasting impact in their lives.", orderIndex: 0 },
    { name: "Jalal-ud-Din", title: "Chief Executive Officer", department: "Leadership", bio: "Leading the foundation with passion and perseverance, driving transformative change across Pakistan.", orderIndex: 1 },
    { name: "Management Team", title: "Program Directors", department: "Programs", bio: "A dedicated team of professionals implementing innovative programs across Pakistan.", orderIndex: 2 },
  ]);

  await db.insert(partnersTable).values([
    { name: "UNICEF", type: "international", orderIndex: 0 },
    { name: "UNESCO", type: "international", orderIndex: 1 },
    { name: "KOICA", type: "international", orderIndex: 2 },
    { name: "Government of Gilgit-Baltistan", type: "government", orderIndex: 3 },
    { name: "School Education Department GB", type: "government", orderIndex: 4 },
    { name: "Charter for Compassion", type: "ngo", orderIndex: 5 },
    { name: "Pakistan Institute of Living and Learning", type: "academic", orderIndex: 6 },
    { name: "Technical University of Berlin", type: "academic", orderIndex: 7 },
  ]);

  await db.insert(locationsTable).values([
    { name: "Core Office - Gilgit", country: "Pakistan", type: "primary", address: "Naveed Shaheed Road, Zulfiqarabad, Gilgit, Gilgit-Baltistan, Pakistan", phone: "+92-5811 459709", email: "info@rupanifoundation.org" },
    { name: "Sindh Office - Karachi", country: "Pakistan", type: "secondary", address: "8th Floor, Right Wing, NICL Building, Main Korangi Rd, Cantonment Karachi, Sindh, Pakistan", phone: "+92-21 36450207-8" },
    { name: "Islamabad Office", country: "Pakistan", type: "secondary", address: "Office 3-6 first floor, Time Square Plaza G8 Markaz, 45000, Islamabad", phone: "+92-51 8730495" },
    { name: "Afghanistan", country: "Afghanistan", type: "international" },
    { name: "Tajikistan", country: "Tajikistan", type: "international" },
    { name: "United States", country: "USA", type: "international" },
  ]);

  const now = new Date();
  await db.insert(newsTable).values([
    { title: "Rupani Foundation Expands ECD Programs to 120 Government Schools", summary: "In partnership with School Education Department GB and UNICEF, we've established ECD classrooms in 120 government schools across ten districts.", type: "press_release", publishedAt: new Date("2024-03-15"), tags: ["ECD", "Education", "UNICEF", "GB"] },
    { title: "Girls' Right to Education Project in Astore", summary: "Funded by KOICA through UNESCO, our project ensures girls have equal access to quality education in remote areas of Astore district.", type: "press_release", publishedAt: new Date("2024-02-20"), tags: ["Girls Education", "Astore", "KOICA"] },
    { title: "Tech Fellow Project Reaches 200 Government Schools", summary: "Integrating computer, STEAM, and entrepreneurship education in 200 government schools across all ten districts of Gilgit-Baltistan.", type: "press_release", publishedAt: new Date("2024-01-10"), tags: ["Technology", "STEAM", "Education", "GB"] },
    { title: "Brain Well-Being Program Launched in GB", summary: "Partnership with Government of GB and Charter for Compassion to promote mental health through Training of Trainers for government school teachers.", type: "newsletter", publishedAt: new Date("2023-12-05"), tags: ["Mental Health", "GB", "Training"] },
    { title: "Rupani Bulletin - Pakistan Volume 4, Issue 1 - 2025", summary: "Our latest bulletin covering maternal mental health initiatives and early childhood development programs across Pakistan.", type: "newsletter", publishedAt: new Date("2025-01-01"), tags: ["Bulletin", "Mental Health", "ECD"] },
    { title: "Annual Report 2023-24", summary: "Comprehensive report covering our programs, impact, and achievements from July 2023 to June 2024. Over 112,499 direct beneficiaries reached.", type: "report", publishedAt: new Date("2024-09-01"), tags: ["Annual Report", "Impact", "2023-24"] },
    { title: "ECD Graduation Ceremony - Documentary", summary: "Watch our heartwarming documentary of ECD graduation ceremonies where children in green gowns celebrate their early childhood milestones.", type: "video", videoUrl: "https://www.youtube.com/watch?v=example", publishedAt: new Date("2024-04-01"), tags: ["ECD", "Graduation", "Documentary"] },
    { title: "Provincial Office Inaugurated in Karachi", summary: "Rupani Foundation establishes a provincial office in Karachi, signaling strategic expansion to serve communities in Sindh province.", type: "press_release", publishedAt: new Date("2024-06-15"), tags: ["Sindh", "Karachi", "Expansion"] },
  ]);

  const [course1] = await db.insert(coursesTable).values({
    title: "Early Childhood Development - Foundation Certificate",
    description: "A comprehensive course on ECD principles, child development stages, and evidence-based practices for educators and parents. Covers prenatal care through age 8.",
    price: "15000",
    currency: "PKR",
    category: "Education",
    level: "Beginner",
    duration: "8 weeks",
    enrolledCount: 245,
    rating: "4.8",
    isPublished: true,
  }).returning();

  const [course2] = await db.insert(coursesTable).values({
    title: "Community Development & Leadership",
    description: "Develop skills for effective community leadership, project management, and sustainable development in underserved areas of Pakistan.",
    price: "12000",
    currency: "PKR",
    category: "Leadership",
    level: "Intermediate",
    duration: "6 weeks",
    enrolledCount: 189,
    rating: "4.7",
    isPublished: true,
  }).returning();

  const [course3] = await db.insert(coursesTable).values({
    title: "Mental Health First Aid",
    description: "Learn to recognize, understand and respond to signs of mental illness and substance use disorders. Reduce stigma and support communities.",
    price: "8000",
    currency: "PKR",
    category: "Health",
    level: "Beginner",
    duration: "5 weeks",
    enrolledCount: 312,
    rating: "4.9",
    isPublished: true,
  }).returning();

  const [course4] = await db.insert(coursesTable).values({
    title: "Sustainable Livelihood & Entrepreneurship",
    description: "Practical skills for economic empowerment including business planning, value chain development, and market linkages for rural communities.",
    price: "10000",
    currency: "PKR",
    category: "Entrepreneurship",
    level: "Intermediate",
    duration: "10 weeks",
    enrolledCount: 156,
    rating: "4.6",
    isPublished: true,
  }).returning();

  if (course1) {
    const [mod1] = await db.insert(modulesTable).values({ courseId: course1.id, title: "Introduction to ECD", orderIndex: 0 }).returning();
    const [mod2] = await db.insert(modulesTable).values({ courseId: course1.id, title: "Child Development Stages", orderIndex: 1 }).returning();
    const [mod3] = await db.insert(modulesTable).values({ courseId: course1.id, title: "ECD Curriculum Design", orderIndex: 2 }).returning();

    if (mod1) {
      await db.insert(lessonsTable).values([
        { moduleId: mod1.id, title: "What is Early Childhood Development?", description: "Overview of ECD principles and global best practices.", duration: "45 min", orderIndex: 0, isLocked: false },
        { moduleId: mod1.id, title: "Importance of the First 1000 Days", description: "Brain development from conception to age 2.", duration: "60 min", orderIndex: 1, isLocked: false },
        { moduleId: mod1.id, title: "Rupani Foundation ECD Model", description: "Our community-driven approach to ECD implementation.", duration: "45 min", orderIndex: 2, isLocked: true },
      ]);
    }
    if (mod2) {
      await db.insert(lessonsTable).values([
        { moduleId: mod2.id, title: "Cognitive Development 0-3 years", duration: "50 min", orderIndex: 0, isLocked: true },
        { moduleId: mod2.id, title: "Social-Emotional Development", duration: "45 min", orderIndex: 1, isLocked: true },
        { moduleId: mod2.id, title: "Language and Communication", duration: "40 min", orderIndex: 2, isLocked: true },
      ]);
    }
    if (mod3) {
      await db.insert(lessonsTable).values([
        { moduleId: mod3.id, title: "Designing Play-Based Learning", duration: "55 min", orderIndex: 0, isLocked: true },
        { moduleId: mod3.id, title: "Assessment and Progress Monitoring", duration: "45 min", orderIndex: 1, isLocked: true },
      ]);
    }

    await db.insert(faqTable).values([
      { courseId: course1.id, question: "Who is this course for?", answer: "This course is designed for ECD educators, teachers, parents, and community workers interested in supporting early childhood development.", orderIndex: 0 },
      { courseId: course1.id, question: "Will I receive a certificate?", answer: "Yes, upon successful completion you will receive a Rupani Foundation certificate that can be verified on our platform.", orderIndex: 1 },
      { courseId: course1.id, question: "Is this course available online?", answer: "Yes, the course is fully online with video lessons, downloadable resources, and live Q&A sessions.", orderIndex: 2 },
      { courseId: course1.id, question: "How long do I have to complete the course?", answer: "You have 3 months from the date of enrollment to complete all modules.", orderIndex: 3 },
    ]);

    await db.insert(reviewsTable).values([
      { courseId: course1.id, studentName: "Fatima Malik", rating: 5, comment: "Excellent course! The content is very practical and directly applicable to my work at an ECD center. Highly recommended.", isApproved: true },
      { courseId: course1.id, studentName: "Ahmed Hassan", rating: 5, comment: "This course changed my understanding of child development completely. The instructors are knowledgeable and supportive.", isApproved: true },
      { courseId: course1.id, studentName: "Sana Bibi", rating: 4, comment: "Very informative and well-structured. I appreciated the focus on local context and Pakistani communities.", isApproved: true },
    ]);
  }

  await db.insert(certificatesTable).values([
    { certificateId: "RF-2024-001-FATIMA", studentName: "Fatima Malik", courseName: "Early Childhood Development - Foundation Certificate", completionDate: "2024-03-15", isVerified: true },
    { certificateId: "RF-2024-002-AHMED", studentName: "Ahmed Hassan", courseName: "Community Development & Leadership", completionDate: "2024-04-20", isVerified: true },
    { certificateId: "RF-2024-003-SANA", studentName: "Sana Bibi", courseName: "Mental Health First Aid", completionDate: "2024-05-10", isVerified: false },
  ]);

  console.log("Database seeded successfully!");
}

seed().catch(console.error);
