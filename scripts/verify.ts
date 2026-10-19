import { prisma } from "../lib/prisma";
import { hashPassword, comparePassword, createSession, getSession } from "../lib/auth";

async function runTests() {
  console.log("=========================================");
  console.log(" Running SUMMATION Platform Automated Tests");
  console.log("=========================================");

  let passed = 0;
  let total = 0;

  const assert = (condition: boolean, testName: string) => {
    total++;
    if (condition) {
      console.log(`✓ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${testName}`);
      process.exitCode = 1;
    }
  };

  // Test 1: Database connection & Users
  const userCount = await prisma.user.count();
  assert(userCount > 0, `Database has registered users (count: ${userCount})`);

  // Test 2: Admin user exists
  const adminUser = await prisma.user.findFirst({ where: { role: "ADMIN" } });
  assert(!!adminUser, `Admin account configured (${adminUser?.email})`);

  // Test 3: Published articles exist across categories
  const categories = ["Technology", "AI", "Coding", "College Life"];
  for (const cat of categories) {
    const count = await prisma.post.count({ where: { category: cat, published: true } });
    assert(count > 0, `Category "${cat}" has published articles in DB (${count})`);
  }

  // Test 4: Password hashing & verification
  const rawPw = "testSecurePassword2026!";
  const hash = await hashPassword(rawPw);
  const isValid = await comparePassword(rawPw, hash);
  const isInvalid = await comparePassword("wrongPassword", hash);
  assert(isValid && !isInvalid, "Bcrypt password hashing and validation operates accurately");

  // Test 5: Post slugs are unique and valid
  const posts = await prisma.post.findMany({ select: { slug: true } });
  const slugs = posts.map((p) => p.slug);
  const uniqueSlugs = new Set(slugs);
  assert(slugs.length === uniqueSlugs.size, `All ${slugs.length} posts have unique SEO slugs`);

  // Test 6: Reading time calculations
  const sampleArticle = await prisma.post.findFirst();
  assert(
    !!sampleArticle && sampleArticle.readingTime > 0,
    `Sample post "${sampleArticle?.title.slice(0, 30)}..." has readingTime: ${sampleArticle?.readingTime} min`
  );

  // Test 7: Comments and Likes relational integrity
  const commentsCount = await prisma.comment.count();
  const likesCount = await prisma.like.count();
  assert(commentsCount > 0, `Relational comments exist in database (${commentsCount})`);
  assert(likesCount > 0, `Relational likes exist in database (${likesCount})`);

  console.log("=========================================");
  console.log(`Results: ${passed}/${total} tests passed successfully.`);
  console.log("=========================================");

  await prisma.$disconnect();
}

runTests().catch((e) => {
  console.error("Test runner exception:", e);
  process.exit(1);
});
