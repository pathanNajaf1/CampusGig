/**
 * Seed script for CampusGig.
 * Run with:  npm run seed
 * Destroy with: npm run seed:destroy
 */
require('dotenv').config();
const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const connectDB = require('../config/db');

const User = require('../models/User');
const Gig = require('../models/Gig');
const Application = require('../models/Application');
const Review = require('../models/Review');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const Post = require('../models/Post');

const CATEGORIES = ['tutoring', 'design', 'writing', 'programming', 'event-help', 'photography', 'other'];
const SKILL_POOL = [
  'React', 'Node.js', 'Python', 'Excel', 'Canva', 'Photoshop', 'Public Speaking',
  'Calculus', 'Content Writing', 'SEO', 'Video Editing', 'Event Planning',
  'Data Entry', 'Figma', 'C++', 'Statistics', 'Photography', 'Social Media',
];
const UNIVERSITIES = [
  'State University', 'Northbridge College', 'Lakeside Institute of Technology',
  'Greenfield University', 'Riverside College',
];

const ANNOUNCEMENTS = [
  'Welcome to CampusGig! Post a gig or browse open work to get started.',
  'New feature: drag-and-drop applicant boards are live — clients can now accept or reject applicants by dragging their card.',
  "This month's top-rated freelancer completed 6 gigs with a perfect 5-star average. Consistency pays off.",
  'Reminder: a detailed cover note significantly improves your odds of getting picked for a gig.',
  'We just crossed 100 completed gigs on the platform. Thank you to everyone who trusted CampusGig with real work.',
  'Tip for clients: clear budgets and deadlines get 3x more applications than vague ones.',
  'Messaging is now available directly from any gig page — no need to leave contact info in your listing.',
  'Platform maintenance completed successfully. Everything should be running smoothly now.',
  'Looking for feedback: what feature should we build next? Reply in the comments.',
  'Congrats to everyone who wrapped up a gig this week — don\'t forget to leave a review for your collaborator.',
];

const USER_POST_SNIPPETS = [
  'Just wrapped up a great gig — always satisfying to see a project through to the end.',
  'Looking for more design work this month if anyone has leads!',
  'Posted a new gig — hoping to find someone reliable quickly.',
  'Any tips for writing a cover note that actually gets noticed?',
  'Had a really smooth experience collaborating this week. More of this please.',
  'Excited to try out the new applicant board — makes reviewing so much faster.',
  'Anyone else juggling multiple gigs this week? Send coffee.',
  'Finally finished a project I\'ve been chipping away at for weeks.',
  'Open to feedback on my profile — trying to land more tutoring gigs.',
  'Shoutout to a great client who paid promptly and communicated clearly.',
];

const randomSkills = () =>
  faker.helpers.arrayElements(SKILL_POOL, faker.number.int({ min: 2, max: 5 }));

const destroyData = async () => {
  await Promise.all([
    Post.deleteMany(),
    Notification.deleteMany(),
    Message.deleteMany(),
    Conversation.deleteMany(),
    Review.deleteMany(),
    Application.deleteMany(),
    Gig.deleteMany(),
    User.deleteMany(),
  ]);
  console.log('All CampusGig data destroyed.');
  process.exit();
};

const seedData = async () => {
  console.log('Seeding CampusGig database...');

  // Clear existing data first
  await Promise.all([
    Post.deleteMany(),
    Notification.deleteMany(),
    Message.deleteMany(),
    Conversation.deleteMany(),
    Review.deleteMany(),
    Application.deleteMany(),
    Gig.deleteMany(),
    User.deleteMany(),
  ]);

  // --- Users ---
  const freelancers = [];
  const clients = [];

  // A known demo account of each role for easy login during grading/demo
  const demoFreelancer = await User.create({
    name: 'Alex Morgan',
    email: 'freelancer@demo.com',
    password: 'password123',
    role: 'freelancer',
    university: UNIVERSITIES[0],
    bio: 'Full-stack leaning generalist who loves picking up freelance gigs on the side.',
    skills: ['React', 'Node.js', 'Python'],
  });
  freelancers.push(demoFreelancer);

  const demoClient = await User.create({
    name: 'Jordan Blake',
    email: 'client@demo.com',
    password: 'password123',
    role: 'client',
    university: UNIVERSITIES[1],
    bio: 'Runs the campus events committee, always needs an extra pair of hands.',
  });
  clients.push(demoClient);

  // System account that "posts" official platform news to the feed
  const teamAccount = await User.create({
    name: 'CampusGig Team',
    email: 'team@campusgig.app',
    password: 'password123',
    role: 'client',
    bio: 'Official updates and announcements from the CampusGig team.',
  });

  for (let i = 0; i < 12; i++) {
    const user = await User.create({
      name: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(),
      password: 'password123',
      role: 'freelancer',
      university: faker.helpers.arrayElement(UNIVERSITIES),
      bio: faker.lorem.sentence(),
      skills: randomSkills(),
    });
    freelancers.push(user);
  }

  for (let i = 0; i < 6; i++) {
    const user = await User.create({
      name: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(),
      password: 'password123',
      role: 'client',
      university: faker.helpers.arrayElement(UNIVERSITIES),
      bio: faker.lorem.sentence(),
    });
    clients.push(user);
  }

  console.log(`Created ${freelancers.length} freelancers and ${clients.length} clients (plus 1 team account).`);

  // --- Gigs ---
  const gigs = [];
  for (let i = 0; i < 25; i++) {
    const client = faker.helpers.arrayElement(clients);
    const gig = await Gig.create({
      client: client._id,
      title: faker.helpers.arrayElement([
        'Need a tutor for intro Statistics',
        'Design a logo for a campus club',
        'Help editing my thesis',
        'Build a simple portfolio website',
        'Photographer for a campus event',
        'Data entry for research project',
        'Social media posts for bake sale',
        'Excel macro for budgeting sheet',
        'Proofread my cover letter',
        'Flyer design for hackathon',
      ]),
      description: faker.lorem.paragraph(),
      category: faker.helpers.arrayElement(CATEGORIES),
      budget: faker.number.int({ min: 15, max: 300 }),
      deadline: faker.date.soon({ days: 30 }),
      skillsRequired: randomSkills(),
      location: faker.helpers.arrayElement(['Remote', 'On-campus', 'Hybrid']),
      status: 'open',
    });
    gigs.push(gig);
  }

  console.log(`Created ${gigs.length} gigs.`);

  // --- Applications ---
  const applications = [];
  for (const gig of gigs) {
    const applicants = faker.helpers.arrayElements(freelancers, faker.number.int({ min: 0, max: 4 }));
    for (const applicant of applicants) {
      try {
        const application = await Application.create({
          gig: gig._id,
          applicant: applicant._id,
          coverNote: faker.lorem.sentences(2),
          proposedBudget: gig.budget,
          status: 'pending',
        });
        applications.push(application);
      } catch (e) {
        // skip duplicate applicant/gig pairs from random overlap
      }
    }
  }

  console.log(`Created ${applications.length} applications.`);

  // --- Accept some applications, mark gigs in-progress/completed, add reviews ---
  const gigsWithApplicants = gigs.filter((g) =>
    applications.some((a) => a.gig.toString() === g._id.toString())
  );

  const gigsToProgress = faker.helpers.arrayElements(
    gigsWithApplicants,
    Math.min(12, gigsWithApplicants.length)
  );

  for (const gig of gigsToProgress) {
    const gigApplications = applications.filter((a) => a.gig.toString() === gig._id.toString());
    const chosen = faker.helpers.arrayElement(gigApplications);

    chosen.status = 'accepted';
    await chosen.save();

    await Application.updateMany(
      { gig: gig._id, _id: { $ne: chosen._id } },
      { status: 'rejected' }
    );

    gig.status = 'in-progress';
    gig.assignedTo = chosen.applicant;
    await gig.save();

    await Notification.create({
      recipient: chosen.applicant,
      type: 'application_accepted',
      message: `Your application for "${gig.title}" was accepted`,
      link: `/gigs/${gig._id}`,
      relatedGig: gig._id,
      relatedUser: gig.client,
    });
  }

  // Complete about half of the in-progress gigs and leave reviews
  const inProgressGigs = gigsToProgress;
  const gigsToComplete = faker.helpers.arrayElements(
    inProgressGigs,
    Math.floor(inProgressGigs.length / 2)
  );

  for (const gig of gigsToComplete) {
    gig.status = 'completed';
    await gig.save();

    // Client reviews freelancer
    await Review.create({
      gig: gig._id,
      reviewer: gig.client,
      reviewee: gig.assignedTo,
      rating: faker.number.int({ min: 3, max: 5 }),
      comment: faker.lorem.sentence(),
    });

    // Freelancer reviews client
    await Review.create({
      gig: gig._id,
      reviewer: gig.assignedTo,
      reviewee: gig.client,
      rating: faker.number.int({ min: 3, max: 5 }),
      comment: faker.lorem.sentence(),
    });

    await Notification.create({
      recipient: gig.assignedTo,
      type: 'gig_completed',
      message: `"${gig.title}" was marked completed. You can now leave a review.`,
      link: `/gigs/${gig._id}`,
      relatedGig: gig._id,
    });
  }

  // Recalculate ratings from seeded reviews
  const allReviews = await Review.find();
  const revieweeIds = [...new Set(allReviews.map((r) => r.reviewee.toString()))];
  for (const userId of revieweeIds) {
    const userReviews = allReviews.filter((r) => r.reviewee.toString() === userId);
    const average =
      userReviews.reduce((sum, r) => sum + r.rating, 0) / userReviews.length;
    await User.findByIdAndUpdate(userId, {
      rating: { average: Math.round(average * 10) / 10, count: userReviews.length },
    });
  }

  console.log(`Progressed ${gigsToProgress.length} gigs, completed ${gigsToComplete.length} with reviews.`);

  // --- Conversations & Messages ---
  let conversationCount = 0;
  let messageCount = 0;

  for (const gig of gigsToProgress) {
    const conversation = await Conversation.create({
      participants: [gig.client, gig.assignedTo],
      gig: gig._id,
      lastMessage: '',
      lastMessageAt: new Date(),
    });
    conversationCount++;

    const numMessages = faker.number.int({ min: 2, max: 6 });
    let lastMessage = null;
    for (let i = 0; i < numMessages; i++) {
      const sender = i % 2 === 0 ? gig.client : gig.assignedTo;
      lastMessage = await Message.create({
        conversation: conversation._id,
        sender,
        text: faker.lorem.sentence(),
        readBy: [sender],
      });
      messageCount++;
    }

    if (lastMessage) {
      conversation.lastMessage = lastMessage.text.slice(0, 100);
      conversation.lastMessageAt = lastMessage.createdAt;
      await conversation.save();

      await Notification.create({
        recipient:
          lastMessage.sender.toString() === gig.client.toString() ? gig.assignedTo : gig.client,
        type: 'new_message',
        message: `New message regarding "${gig.title}"`,
        link: `/messages/${conversation._id}`,
        relatedUser: lastMessage.sender,
      });
    }
  }

  console.log(`Created ${conversationCount} conversations with ${messageCount} messages.`);

  // --- Feed posts: official announcements + regular user posts ---
  const allUsers = [...freelancers, ...clients];
  let postCount = 0;

  for (const text of ANNOUNCEMENTS) {
    const post = await Post.create({
      author: teamAccount._id,
      content: text,
      isAnnouncement: true,
      likes: faker.helpers.arrayElements(
        allUsers.map((u) => u._id),
        faker.number.int({ min: 3, max: 14 })
      ),
    });

    // Sprinkle a comment or two on some announcements
    if (faker.datatype.boolean()) {
      const commenters = faker.helpers.arrayElements(allUsers, faker.number.int({ min: 1, max: 2 }));
      for (const commenter of commenters) {
        post.comments.push({ author: commenter._id, text: faker.lorem.sentence() });
      }
      await post.save();
    }
    postCount++;
  }

  for (let i = 0; i < 15; i++) {
    const author = faker.helpers.arrayElement(allUsers);
    const post = await Post.create({
      author: author._id,
      content: faker.helpers.arrayElement(USER_POST_SNIPPETS),
      likes: faker.helpers.arrayElements(
        allUsers.map((u) => u._id),
        faker.number.int({ min: 0, max: 8 })
      ),
    });

    if (faker.datatype.boolean({ probability: 0.4 })) {
      const commenter = faker.helpers.arrayElement(allUsers);
      post.comments.push({ author: commenter._id, text: faker.lorem.sentence() });
      await post.save();
    }
    postCount++;
  }

  console.log(`Created ${postCount} feed posts (announcements + user posts).`);

  console.log('\nSeed complete!');
  console.log('Demo freelancer login -> freelancer@demo.com / password123');
  console.log('Demo client login     -> client@demo.com / password123');

  process.exit();
};

const run = async () => {
  await connectDB();
  if (process.argv.includes('-d')) {
    await destroyData();
  } else {
    await seedData();
  }
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
