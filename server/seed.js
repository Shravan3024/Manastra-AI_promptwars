/**
 * Seed script — populates MongoDB with career paths, skills, aptitude questions, tutorials, and an admin user.
 * Run: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const CareerPath = require('./models/CareerPath');
const Skill = require('./models/Skill');
const AptitudeQuestion = require('./models/AptitudeQuestion');
const Tutorial = require('./models/Tutorial');
const CoursePack = require('./models/CoursePack');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 30000,
    connectTimeoutMS: 30000
  });
  console.log('Connected to MongoDB');
  // Clear ONLY non-user collections (preserve real user registrations)
  try {
    console.log('Clearing CareerPaths...');
    await CareerPath.deleteMany({});
    console.log('Clearing Skills...');
    await Skill.deleteMany({});
    console.log('Clearing Questions...');
    await AptitudeQuestion.deleteMany({});
    console.log('Clearing Tutorials...');
    await Tutorial.deleteMany({});
    console.log('Clearing CoursePacks...');
    await CoursePack.deleteMany({});
    console.log('Successfully cleared career/skill/question/tutorial collections.');
    console.log('⚠️  Users collection is NOT cleared — existing accounts are preserved.');
  } catch (err) {
    console.error('Error clearing data:', err);
    throw err;
  }

  // ========== Admin User (upsert — safe to re-run) ==========
  try {
    console.log('Ensuring Admin User exists...');
    const existingAdmin = await User.findOne({ email: 'admin@aitalent.com' });
    if (!existingAdmin) {
      const admin = await User.create({
        name: 'Admin',
        email: 'admin@aitalent.com',
        password: 'admin123',
        role: 'admin'
      });
      console.log('✅ Admin user created:', admin.email);
    } else {
      // Ensure role is admin in case it was changed
      if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        await existingAdmin.save();
      }
      console.log('✅ Admin user already exists:', existingAdmin.email);
    }
  } catch (err) {
    console.error('Error creating Admin user:', JSON.stringify(err, null, 2) || err.message);
    throw err;
  }

  // ========== Career Paths ==========
  const paths = [
    { name: 'Web Developer', description: 'Build modern web applications using HTML, CSS, JavaScript and frameworks like React, Angular.' },
    { name: 'Backend Developer', description: 'Server-side programming with Node.js, Python, PHP. Build APIs, databases, and authentication systems.' },
    { name: 'Full Stack Developer', description: 'End-to-end web development covering both frontend and backend technologies.' },
    { name: 'Data Analyst', description: 'Analyze data using Excel, SQL, Python, Power BI and Tableau to extract business insights.' },
    { name: 'AI & ML Engineer', description: 'Build intelligent systems using machine learning, deep learning, TensorFlow and PyTorch.' },
    { name: 'Cyber Security Specialist', description: 'Protect systems from threats using ethical hacking, penetration testing, and security auditing.' },
    { name: 'Software Engineer', description: 'Design and build robust software systems with strong fundamentals in DSA and system design.' },
    { name: 'Mobile App Developer', description: 'Create mobile applications for Android and iOS using React Native, Flutter, or native development.' },
    { name: 'UI/UX Designer', description: 'Design user interfaces and experiences using Figma, wireframing, prototyping and design principles.' },
    { name: 'DevOps Engineer', description: 'Automate deployment pipelines with Docker, Kubernetes, CI/CD, and cloud infrastructure.' }
  ];

  const createdPaths = await CareerPath.insertMany(paths);
  console.log(`✅ ${createdPaths.length} career paths created`);

  // ========== Skills per path ==========
  const skillsData = {
    'Web Developer': [
      { skillName: 'HTML & CSS', category: 'Frontend', weight: 90, learnMoreUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
      { skillName: 'JavaScript', category: 'Frontend', weight: 95, learnMoreUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide' },
      { skillName: 'React.js', category: 'Framework', weight: 85, learnMoreUrl: 'https://react.dev/learn' },
      { skillName: 'Responsive Design', category: 'Frontend', weight: 80, learnMoreUrl: 'https://web.dev/responsive-web-design-basics/' },
      { skillName: 'DOM Manipulation', category: 'Frontend', weight: 70, learnMoreUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model' },
      { skillName: 'REST APIs', category: 'Integration', weight: 75, learnMoreUrl: 'https://restfulapi.net/' },
      { skillName: 'Git & GitHub', category: 'Tools', weight: 70, learnMoreUrl: 'https://docs.github.com/en/get-started' },
      { skillName: 'Debugging', category: 'Skills', weight: 65, learnMoreUrl: 'https://developer.chrome.com/docs/devtools/' }
    ],
    'Backend Developer': [
      { skillName: 'Node.js', category: 'Runtime', weight: 90, learnMoreUrl: 'https://nodejs.org/en/learn' },
      { skillName: 'Express.js', category: 'Framework', weight: 85, learnMoreUrl: 'https://expressjs.com/en/starter/installing.html' },
      { skillName: 'SQL & NoSQL', category: 'Database', weight: 88, learnMoreUrl: 'https://www.mongodb.com/docs/manual/introduction/' },
      { skillName: 'REST API Design', category: 'Architecture', weight: 85, learnMoreUrl: 'https://restfulapi.net/' },
      { skillName: 'Authentication', category: 'Security', weight: 80, learnMoreUrl: 'https://jwt.io/introduction' },
      { skillName: 'Python', category: 'Language', weight: 75, learnMoreUrl: 'https://docs.python.org/3/tutorial/' },
      { skillName: 'Server Management', category: 'DevOps', weight: 65, learnMoreUrl: 'https://www.digitalocean.com/community/tutorials' }
    ],
    'Full Stack Developer': [
      { skillName: 'HTML/CSS/JS', category: 'Frontend', weight: 90, learnMoreUrl: 'https://developer.mozilla.org/en-US/docs/Learn' },
      { skillName: 'React', category: 'Frontend', weight: 85, learnMoreUrl: 'https://react.dev/learn' },
      { skillName: 'Node.js + Express', category: 'Backend', weight: 90, learnMoreUrl: 'https://nodejs.org/en/learn' },
      { skillName: 'MongoDB', category: 'Database', weight: 80, learnMoreUrl: 'https://www.mongodb.com/docs/manual/' },
      { skillName: 'REST APIs', category: 'Architecture', weight: 85, learnMoreUrl: 'https://restfulapi.net/' },
      { skillName: 'Git', category: 'Tools', weight: 75, learnMoreUrl: 'https://git-scm.com/doc' },
      { skillName: 'Deployment', category: 'DevOps', weight: 70, learnMoreUrl: 'https://vercel.com/docs' }
    ],
    'Data Analyst': [
      { skillName: 'Excel', category: 'Tools', weight: 85, learnMoreUrl: 'https://support.microsoft.com/en-us/excel' },
      { skillName: 'SQL', category: 'Database', weight: 90, learnMoreUrl: 'https://www.w3schools.com/sql/' },
      { skillName: 'Python (Pandas)', category: 'Programming', weight: 80, learnMoreUrl: 'https://pandas.pydata.org/docs/getting_started/' },
      { skillName: 'Power BI', category: 'Visualization', weight: 75, learnMoreUrl: 'https://learn.microsoft.com/en-us/power-bi/' },
      { skillName: 'Tableau', category: 'Visualization', weight: 70, learnMoreUrl: 'https://www.tableau.com/learn/training' },
      { skillName: 'Data Cleaning', category: 'Skills', weight: 85, learnMoreUrl: 'https://towardsdatascience.com/data-cleaning-101' },
      { skillName: 'Statistics', category: 'Theory', weight: 75, learnMoreUrl: 'https://www.khanacademy.org/math/statistics-probability' }
    ],
    'AI & ML Engineer': [
      { skillName: 'Python', category: 'Language', weight: 95, learnMoreUrl: 'https://docs.python.org/3/tutorial/' },
      { skillName: 'Machine Learning', category: 'Core', weight: 90, learnMoreUrl: 'https://scikit-learn.org/stable/tutorial/' },
      { skillName: 'Deep Learning', category: 'Core', weight: 85, learnMoreUrl: 'https://www.deeplearning.ai/' },
      { skillName: 'TensorFlow', category: 'Framework', weight: 80, learnMoreUrl: 'https://www.tensorflow.org/tutorials' },
      { skillName: 'PyTorch', category: 'Framework', weight: 78, learnMoreUrl: 'https://pytorch.org/tutorials/' },
      { skillName: 'Data Processing', category: 'Skills', weight: 75, learnMoreUrl: 'https://numpy.org/doc/stable/user/absolute_beginners.html' },
      { skillName: 'Model Evaluation', category: 'Skills', weight: 70, learnMoreUrl: 'https://scikit-learn.org/stable/modules/model_evaluation.html' }
    ],
    'Cyber Security Specialist': [
      { skillName: 'Ethical Hacking', category: 'Core', weight: 90, learnMoreUrl: 'https://www.eccouncil.org/ethical-hacking/' },
      { skillName: 'Penetration Testing', category: 'Core', weight: 88, learnMoreUrl: 'https://owasp.org/www-project-web-security-testing-guide/' },
      { skillName: 'OWASP Top 10', category: 'Knowledge', weight: 85, learnMoreUrl: 'https://owasp.org/www-project-top-ten/' },
      { skillName: 'Network Security', category: 'Networking', weight: 80, learnMoreUrl: 'https://www.cisco.com/c/en/us/products/security/what-is-network-security.html' },
      { skillName: 'Vulnerability Assessment', category: 'Skills', weight: 82, learnMoreUrl: 'https://www.nist.gov/cyberframework' },
      { skillName: 'Cryptography', category: 'Theory', weight: 70, learnMoreUrl: 'https://www.khanacademy.org/computing/computer-science/cryptography' }
    ],
    'Software Engineer': [
      { skillName: 'Data Structures', category: 'Core', weight: 95, learnMoreUrl: 'https://www.geeksforgeeks.org/data-structures/' },
      { skillName: 'Algorithms', category: 'Core', weight: 90, learnMoreUrl: 'https://www.geeksforgeeks.org/fundamentals-of-algorithms/' },
      { skillName: 'OOP', category: 'Paradigm', weight: 85, learnMoreUrl: 'https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/' },
      { skillName: 'System Design', category: 'Architecture', weight: 82, learnMoreUrl: 'https://github.com/donnemartin/system-design-primer' },
      { skillName: 'Problem Solving', category: 'Skills', weight: 90, learnMoreUrl: 'https://leetcode.com/problemset/' },
      { skillName: 'Code Reviews', category: 'Practices', weight: 65, learnMoreUrl: 'https://google.github.io/eng-practices/review/' }
    ],
    'Mobile App Developer': [
      { skillName: 'React Native', category: 'Framework', weight: 85, learnMoreUrl: 'https://reactnative.dev/docs/getting-started' },
      { skillName: 'Flutter', category: 'Framework', weight: 80, learnMoreUrl: 'https://docs.flutter.dev/get-started' },
      { skillName: 'Android (Kotlin)', category: 'Native', weight: 75, learnMoreUrl: 'https://developer.android.com/kotlin' },
      { skillName: 'iOS (Swift)', category: 'Native', weight: 70, learnMoreUrl: 'https://developer.apple.com/swift/' },
      { skillName: 'Mobile UI/UX', category: 'Design', weight: 80, learnMoreUrl: 'https://m3.material.io/' },
      { skillName: 'API Integration', category: 'Skills', weight: 75, learnMoreUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API' }
    ],
    'UI/UX Designer': [
      { skillName: 'Figma', category: 'Tools', weight: 90, learnMoreUrl: 'https://help.figma.com/hc/en-us' },
      { skillName: 'Wireframing', category: 'Process', weight: 85, learnMoreUrl: 'https://www.interaction-design.org/literature/topics/wireframing' },
      { skillName: 'Prototyping', category: 'Process', weight: 80, learnMoreUrl: 'https://www.nngroup.com/articles/prototyping/' },
      { skillName: 'Design Systems', category: 'Theory', weight: 75, learnMoreUrl: 'https://m3.material.io/foundations' },
      { skillName: 'User Research', category: 'Research', weight: 78, learnMoreUrl: 'https://www.nngroup.com/articles/which-ux-research-methods/' },
      { skillName: 'Color Theory', category: 'Theory', weight: 65, learnMoreUrl: 'https://www.interaction-design.org/literature/topics/color-theory' }
    ],
    'DevOps Engineer': [
      { skillName: 'Docker', category: 'Containers', weight: 90, learnMoreUrl: 'https://docs.docker.com/get-started/' },
      { skillName: 'Kubernetes', category: 'Orchestration', weight: 85, learnMoreUrl: 'https://kubernetes.io/docs/tutorials/' },
      { skillName: 'CI/CD Pipelines', category: 'Automation', weight: 88, learnMoreUrl: 'https://docs.github.com/en/actions' },
      { skillName: 'AWS/Azure/GCP', category: 'Cloud', weight: 82, learnMoreUrl: 'https://aws.amazon.com/getting-started/' },
      { skillName: 'Linux', category: 'OS', weight: 80, learnMoreUrl: 'https://linuxjourney.com/' },
      { skillName: 'Monitoring', category: 'Observability', weight: 70, learnMoreUrl: 'https://grafana.com/docs/' }
    ]
  };

  let skillCount = 0;
  for (const cp of createdPaths) {
    const pathSkills = skillsData[cp.name];
    if (pathSkills) {
      const docs = pathSkills.map(s => ({ ...s, careerPath: cp._id }));
      await Skill.insertMany(docs);
      skillCount += docs.length;
    }
  }
  console.log(`✅ ${skillCount} skills created`);

  // ========== Aptitude Questions (sample — 5 per path for first 3 paths) ==========
  const sampleQuestions = {
    'Web Developer': [
      { question: 'What does HTML stand for?', optionA: 'Hyper Text Markup Language', optionB: 'High Tech Modern Language', optionC: 'Hyper Transfer Markup Language', optionD: 'Home Tool Markup Language', correctOption: 'A' },
      { question: 'Which CSS property is used to change text color?', optionA: 'font-color', optionB: 'text-color', optionC: 'color', optionD: 'background-color', correctOption: 'C' },
      { question: 'What is the correct way to declare a JavaScript variable?', optionA: 'variable x;', optionB: 'var x;', optionC: 'v x;', optionD: 'declare x;', correctOption: 'B' },
      { question: 'Which tag is used to create a hyperlink in HTML?', optionA: '<link>', optionB: '<a>', optionC: '<href>', optionD: '<url>', correctOption: 'B' },
      { question: 'What does CSS stand for?', optionA: 'Creative Style Sheets', optionB: 'Computer Style Sheets', optionC: 'Cascading Style Sheets', optionD: 'Colorful Style Sheets', correctOption: 'C' }
    ],
    'Backend Developer': [
      { question: 'What is Node.js?', optionA: 'A frontend framework', optionB: 'A JavaScript runtime', optionC: 'A database', optionD: 'A CSS preprocessor', correctOption: 'B' },
      { question: 'What does REST stand for?', optionA: 'Representational State Transfer', optionB: 'Remote State Transfer', optionC: 'Rapid Execution Server Technology', optionD: 'Resource State Transformation', correctOption: 'A' },
      { question: 'Which HTTP method is used to update data?', optionA: 'GET', optionB: 'POST', optionC: 'PUT', optionD: 'DELETE', correctOption: 'C' },
      { question: 'What is MongoDB?', optionA: 'Relational database', optionB: 'NoSQL database', optionC: 'Graph database only', optionD: 'File system', correctOption: 'B' },
      { question: 'What is middleware in Express.js?', optionA: 'A database layer', optionB: 'Functions that execute during request-response cycle', optionC: 'A frontend component', optionD: 'A CSS framework', correctOption: 'B' }
    ],
    'Software Engineer': [
      { question: 'What is the time complexity of binary search?', optionA: 'O(n)', optionB: 'O(log n)', optionC: 'O(n²)', optionD: 'O(1)', correctOption: 'B' },
      { question: 'What does OOP stand for?', optionA: 'Object Oriented Programming', optionB: 'Open Operation Protocol', optionC: 'Ordered Object Processing', optionD: 'Output Oriented Programming', correctOption: 'A' },
      { question: 'Which data structure uses FIFO?', optionA: 'Stack', optionB: 'Queue', optionC: 'Tree', optionD: 'Graph', correctOption: 'B' },
      { question: 'What is polymorphism?', optionA: 'Single inheritance', optionB: 'Multiple data types', optionC: 'Objects taking many forms', optionD: 'Database normalization', correctOption: 'C' },
      { question: 'What is the worst-case complexity of quicksort?', optionA: 'O(n log n)', optionB: 'O(n)', optionC: 'O(n²)', optionD: 'O(log n)', correctOption: 'C' }
    ]
  };

  let qCount = 0;
  for (const cp of createdPaths) {
    const qs = sampleQuestions[cp.name];
    if (qs) {
      const docs = qs.map(q => ({ ...q, careerPath: cp._id }));
      await AptitudeQuestion.insertMany(docs);
      qCount += docs.length;
    }
  }
  console.log(`✅ ${qCount} aptitude questions created`);

  // ========== Tutorials (sample) ==========
  const webPath = createdPaths.find(p => p.name === 'Web Developer');
  const backendPath = createdPaths.find(p => p.name === 'Backend Developer');
  const fullStackPath = createdPaths.find(p => p.name === 'Full Stack Developer');
  const softwarePath = createdPaths.find(p => p.name === 'Software Engineer');

  const tutorials = [
    { careerPath: webPath._id, title: 'HTML Full Course — Apna College', url: 'https://www.youtube.com/watch?v=HcOc7P5BMi4', summary: 'Complete HTML tutorial for beginners by Apna College.' },
    { careerPath: webPath._id, title: 'CSS Full Course — Apna College', url: 'https://www.youtube.com/watch?v=ESnrn1kAD4E', summary: 'Master CSS from scratch with Apna College.' },
    { careerPath: webPath._id, title: 'JavaScript Full Course — Apna College', url: 'https://www.youtube.com/watch?v=VlPiVmYuoqw', summary: 'Complete JavaScript course by Apna College.' },
    { careerPath: backendPath._id, title: 'Node.js Crash Course — Traversy Media', url: 'https://www.youtube.com/watch?v=fBNz5xF-Kx4', summary: 'Learn Node.js fundamentals in one video.' },
    { careerPath: backendPath._id, title: 'Express.js Crash Course — Traversy Media', url: 'https://www.youtube.com/watch?v=CnH3kAXSrmU', summary: 'Build REST APIs with Express.js.' },
    { careerPath: softwarePath._id, title: 'DSA Full Course — Apna College', url: 'https://www.youtube.com/watch?v=z9bZufPHFLU', summary: 'Data structures and algorithms full course.' }
  ];

  await Tutorial.insertMany(tutorials);
  console.log(`✅ ${tutorials.length} tutorials created`);

  // ========== Course Packs (real YouTube videos) ==========
  const coursePacks = [
    {
      careerPath: webPath._id,
      modules: [
        { title: 'Module 1: HTML Fundamentals', skill: 'HTML & CSS', lessons: [
          { id: 'web-m1l1', title: 'HTML Tutorial for Beginners — Apna College', videoUrl: 'https://www.youtube.com/watch?v=HcOc7P5BMi4', duration: '4 hr 54 min', description: 'Complete HTML course covering tags, forms, tables and semantic HTML.' },
          { id: 'web-m1l2', title: 'HTML Crash Course — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=UB1O30fR-EE', duration: '1 hr 3 min', description: 'Quick HTML crash course for absolute beginners.' },
          { id: 'web-m1l3', title: 'HTML & CSS Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=a_iQb1lnAEQ', duration: '6 hr 31 min', description: 'HTML and CSS full course from freeCodeCamp.' }
        ]},
        { title: 'Module 2: CSS Mastery', skill: 'HTML & CSS', lessons: [
          { id: 'web-m2l1', title: 'CSS Full Course — Apna College', videoUrl: 'https://www.youtube.com/watch?v=ESnrn1kAD4E', duration: '3 hr 16 min', description: 'Complete CSS tutorial including Flexbox, Grid, and responsive design.' },
          { id: 'web-m2l2', title: 'CSS Flexbox in 20 Minutes — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=JJSoEo8JSnc', duration: '17 min', description: 'Quick Flexbox tutorial for layout mastery.' },
          { id: 'web-m2l3', title: 'CSS Grid Crash Course — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=jV8B24rSN5o', duration: '27 min', description: 'Learn CSS Grid layout system quickly.' }
        ]},
        { title: 'Module 3: JavaScript Core', skill: 'JavaScript', lessons: [
          { id: 'web-m3l1', title: 'JavaScript Full Course — Apna College', videoUrl: 'https://www.youtube.com/watch?v=VlPiVmYuoqw', duration: '7 hr 18 min', description: 'Complete JavaScript course from basics to advanced concepts.' },
          { id: 'web-m3l2', title: 'JavaScript Tutorial — Code With Harry (Hindi)', videoUrl: 'https://www.youtube.com/watch?v=ER9SspLe4Hg', duration: '6 hr 23 min', description: 'Full JavaScript tutorial in Hindi by Code With Harry.' },
          { id: 'web-m3l3', title: 'JavaScript Crash Course — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=hdI2bqOjy3c', duration: '1 hr 40 min', description: 'Quick JavaScript fundamentals crash course.' }
        ]},
        { title: 'Module 4: React.js', skill: 'React.js', lessons: [
          { id: 'web-m4l1', title: 'React JS Tutorial — Code With Harry (Hindi)', videoUrl: 'https://www.youtube.com/watch?v=RGKi6LSPDLU', duration: '4 hr 25 min', description: 'React.js complete tutorial in Hindi.' },
          { id: 'web-m4l2', title: 'React Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=bMknfKXIFA8', duration: '11 hr 55 min', description: 'Comprehensive React course covering hooks, routing and state.' },
          { id: 'web-m4l3', title: 'React Crash Course — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=LDB4uaJ87e0', duration: '3 hr 4 min', description: 'Quick React crash course to get started fast.' }
        ]},
        { title: 'Module 5: Git & GitHub', skill: 'Git & GitHub', lessons: [
          { id: 'web-m5l1', title: 'Git & GitHub Tutorial — Apna College', videoUrl: 'https://www.youtube.com/watch?v=Ez8F0nW6S-w', duration: '1 hr 12 min', description: 'Learn Git and GitHub from scratch.' },
          { id: 'web-m5l2', title: 'Git Tutorial — Code With Harry (Hindi)', videoUrl: 'https://www.youtube.com/watch?v=gwWKnnCMQ5c', duration: '1 hr 9 min', description: 'Git version control tutorial in Hindi.' }
        ]}
      ]
    },
    {
      careerPath: backendPath._id,
      modules: [
        { title: 'Module 1: Node.js Fundamentals', skill: 'Node.js', lessons: [
          { id: 'be-m1l1', title: 'Node.js Crash Course — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=fBNz5xF-Kx4', duration: '1 hr 14 min', description: 'Node.js crash course covering modules, file system, and HTTP.' },
          { id: 'be-m1l2', title: 'Node.js Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=Oe421EPjeBE', duration: '8 hr 16 min', description: 'Complete Node.js tutorial from freeCodeCamp.' },
          { id: 'be-m1l3', title: 'Node.js Tutorial — Code With Harry (Hindi)', videoUrl: 'https://www.youtube.com/watch?v=BLl32FvcdVM', duration: '2 hr 41 min', description: 'Node.js tutorial in Hindi for beginners.' }
        ]},
        { title: 'Module 2: Express.js', skill: 'Express.js', lessons: [
          { id: 'be-m2l1', title: 'Express Crash Course — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=CnH3kAXSrmU', duration: '1 hr 3 min', description: 'Learn Express.js routing, middleware, and REST APIs.' },
          { id: 'be-m2l2', title: 'REST API with Node & Express — Programming with Mosh', videoUrl: 'https://www.youtube.com/watch?v=pKd0Rpw7O48', duration: '58 min', description: 'Build a REST API with Express.js from scratch.' }
        ]},
        { title: 'Module 3: Databases (SQL & NoSQL)', skill: 'SQL & NoSQL', lessons: [
          { id: 'be-m3l1', title: 'MongoDB Crash Course — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=-56x56UppqQ', duration: '36 min', description: 'MongoDB crash course covering CRUD operations.' },
          { id: 'be-m3l2', title: 'SQL Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=HXV3zeQKqGY', duration: '4 hr 20 min', description: 'Complete SQL tutorial from freeCodeCamp.' },
          { id: 'be-m3l3', title: 'MongoDB Full Course — Code With Harry (Hindi)', videoUrl: 'https://www.youtube.com/watch?v=oSIv-E60NiU', duration: '1 hr 47 min', description: 'MongoDB tutorial in Hindi.' }
        ]},
        { title: 'Module 4: Authentication & Security', skill: 'Authentication', lessons: [
          { id: 'be-m4l1', title: 'JWT Authentication — Web Dev Simplified', videoUrl: 'https://www.youtube.com/watch?v=mbsmsi7l3r4', duration: '15 min', description: 'Learn JWT authentication in Node.js.' },
          { id: 'be-m4l2', title: 'Node.js Auth Tutorial — Net Ninja', videoUrl: 'https://www.youtube.com/watch?v=SnoAwLP1a-0&list=PL4cUxeGkcC9iqqESP8335DA5cRFp8loyp', duration: '38 min', description: 'Authentication series with Node.js and JWT.' }
        ]},
        { title: 'Module 5: Python Basics', skill: 'Python', lessons: [
          { id: 'be-m5l1', title: 'Python Full Course — Code With Harry (Hindi)', videoUrl: 'https://www.youtube.com/watch?v=UrsmFxEIp5k', duration: '13 hr 42 min', description: 'Complete Python tutorial in Hindi.' },
          { id: 'be-m5l2', title: 'Python for Beginners — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=rfscVS0vtbw', duration: '4 hr 27 min', description: 'Python beginner course from freeCodeCamp.' }
        ]}
      ]
    },
    {
      careerPath: fullStackPath._id,
      modules: [
        { title: 'Module 1: HTML/CSS/JS Foundations', skill: 'HTML/CSS/JS', lessons: [
          { id: 'fs-m1l1', title: 'HTML Full Course — Apna College', videoUrl: 'https://www.youtube.com/watch?v=HcOc7P5BMi4', duration: '4 hr 54 min', description: 'Complete HTML course for web development.' },
          { id: 'fs-m1l2', title: 'CSS Full Course — Apna College', videoUrl: 'https://www.youtube.com/watch?v=ESnrn1kAD4E', duration: '3 hr 16 min', description: 'CSS from basics to advanced layouts.' },
          { id: 'fs-m1l3', title: 'JavaScript Full Course — Apna College', videoUrl: 'https://www.youtube.com/watch?v=VlPiVmYuoqw', duration: '7 hr 18 min', description: 'Complete JavaScript course.' }
        ]},
        { title: 'Module 2: React Frontend', skill: 'React', lessons: [
          { id: 'fs-m2l1', title: 'React Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=bMknfKXIFA8', duration: '11 hr 55 min', description: 'Comprehensive React.js course with hooks and routing.' },
          { id: 'fs-m2l2', title: 'React Crash Course — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=LDB4uaJ87e0', duration: '3 hr 4 min', description: 'Quick React crash course.' }
        ]},
        { title: 'Module 3: Node.js + Express Backend', skill: 'Node.js + Express', lessons: [
          { id: 'fs-m3l1', title: 'Node.js Crash Course — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=fBNz5xF-Kx4', duration: '1 hr 14 min', description: 'Node.js fundamentals crash course.' },
          { id: 'fs-m3l2', title: 'Express Crash Course — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=CnH3kAXSrmU', duration: '1 hr 3 min', description: 'Express.js REST API crash course.' }
        ]},
        { title: 'Module 4: MongoDB', skill: 'MongoDB', lessons: [
          { id: 'fs-m4l1', title: 'MongoDB Crash Course — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=-56x56UppqQ', duration: '36 min', description: 'MongoDB basics and CRUD operations.' },
          { id: 'fs-m4l2', title: 'MongoDB Tutorial — Code With Harry (Hindi)', videoUrl: 'https://www.youtube.com/watch?v=oSIv-E60NiU', duration: '1 hr 47 min', description: 'MongoDB complete tutorial in Hindi.' }
        ]},
        { title: 'Module 5: Full Stack Projects & Deployment', skill: 'Deployment', lessons: [
          { id: 'fs-m5l1', title: 'MERN Stack Tutorial — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=-0exw-9YJBo', duration: '1 hr 27 min', description: 'Build a complete MERN stack app from scratch.' },
          { id: 'fs-m5l2', title: 'Git & GitHub Tutorial — Apna College', videoUrl: 'https://www.youtube.com/watch?v=Ez8F0nW6S-w', duration: '1 hr 12 min', description: 'Git version control for deployment workflows.' }
        ]}
      ]
    },
    // ===== Data Analyst =====
    {
      careerPath: createdPaths.find(p => p.name === 'Data Analyst')._id,
      modules: [
        { title: 'Module 1: Excel for Data Analysis', skill: 'Excel', lessons: [
          { id: 'da-m1l1', title: 'Excel Tutorial for Beginners — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=Vl0H-qTclOg', description: 'Complete Excel tutorial covering formulas, pivot tables, and charts.' },
          { id: 'da-m1l2', title: 'Excel Full Course — Simplilearn', videoUrl: 'https://www.youtube.com/watch?v=r-uuMBjhNSQ', description: 'Advanced Excel for data professionals.' }
        ]},
        { title: 'Module 2: SQL for Data Analysis', skill: 'SQL', lessons: [
          { id: 'da-m2l1', title: 'SQL Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=HXV3zeQKqGY', description: 'Complete SQL tutorial for beginners.' },
          { id: 'da-m2l2', title: 'SQL Tutorial — Code With Harry (Hindi)', videoUrl: 'https://www.youtube.com/watch?v=hlGoQC332VM', description: 'SQL tutorial in Hindi for database queries.' }
        ]},
        { title: 'Module 3: Python for Data Science', skill: 'Python (Pandas)', lessons: [
          { id: 'da-m3l1', title: 'Python for Data Science — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=LHBE6Q9XlzI', description: 'Python data science with NumPy, Pandas, and Matplotlib.' },
          { id: 'da-m3l2', title: 'Pandas Tutorial — Corey Schafer', videoUrl: 'https://www.youtube.com/watch?v=ZyhVh-qRZPA&list=PL-osiE80TeTsWmV9i9c58mdDCSskIFdDS', description: 'Python Pandas tutorial series for data manipulation.' }
        ]},
        { title: 'Module 4: Data Visualization', skill: 'Power BI', lessons: [
          { id: 'da-m4l1', title: 'Power BI Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=3j2kUPaOkkw', description: 'Complete Power BI tutorial for data visualization.' },
          { id: 'da-m4l2', title: 'Tableau Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=aHaOIvR00So', description: 'Tableau for data visualization and dashboards.' }
        ]},
        { title: 'Module 5: Statistics & Data Cleaning', skill: 'Statistics', lessons: [
          { id: 'da-m5l1', title: 'Statistics for Data Science — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=xxpc-HPKN28', description: 'Statistics fundamentals for data science.' },
          { id: 'da-m5l2', title: 'Data Analyst Bootcamp — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=UblBXo1V2bU', description: 'Complete data analyst bootcamp with SQL, Tableau, Python.' }
        ]}
      ]
    },
    // ===== AI & ML Engineer =====
    {
      careerPath: createdPaths.find(p => p.name === 'AI & ML Engineer')._id,
      modules: [
        { title: 'Module 1: Python for AI/ML', skill: 'Python', lessons: [
          { id: 'ai-m1l1', title: 'Python Full Course — Code With Harry (Hindi)', videoUrl: 'https://www.youtube.com/watch?v=UrsmFxEIp5k', description: 'Complete Python tutorial as foundation for ML.' },
          { id: 'ai-m1l2', title: 'Python for Beginners — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=rfscVS0vtbw', description: 'Python beginner course from freeCodeCamp.' }
        ]},
        { title: 'Module 2: Machine Learning', skill: 'Machine Learning', lessons: [
          { id: 'ai-m2l1', title: 'Machine Learning for Everybody — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=i_LwzRVP7bg', description: 'Machine learning concepts explained for beginners.' },
          { id: 'ai-m2l2', title: 'Scikit-Learn Crash Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=0B5eIE_1vpU', description: 'Practical ML with Scikit-Learn library.' }
        ]},
        { title: 'Module 3: Deep Learning', skill: 'Deep Learning', lessons: [
          { id: 'ai-m3l1', title: 'Deep Learning Crash Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=VyWAvY2CF9c', description: 'Deep learning fundamentals and neural networks.' },
          { id: 'ai-m3l2', title: 'Neural Networks Explained — 3Blue1Brown', videoUrl: 'https://www.youtube.com/watch?v=aircAruvnKk', description: 'Visual explanation of how neural networks work.' }
        ]},
        { title: 'Module 4: TensorFlow', skill: 'TensorFlow', lessons: [
          { id: 'ai-m4l1', title: 'TensorFlow 2.0 Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=tPYj3fFJGjk', description: 'Complete TensorFlow course with Python neural networks.' },
          { id: 'ai-m4l2', title: 'Keras with TensorFlow — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=qFJeN9V1ZsI', description: 'Deep learning with Keras and TensorFlow.' }
        ]},
        { title: 'Module 5: PyTorch', skill: 'PyTorch', lessons: [
          { id: 'ai-m5l1', title: 'PyTorch for Deep Learning — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=V_xro1bcAuA', description: 'Comprehensive PyTorch deep learning course.' },
          { id: 'ai-m5l2', title: 'PyTorch Crash Course — Assemblyai', videoUrl: 'https://www.youtube.com/watch?v=OIenNRt2bjg', description: 'Quick PyTorch crash course to get started.' }
        ]}
      ]
    },
    // ===== Cyber Security Specialist =====
    {
      careerPath: createdPaths.find(p => p.name === 'Cyber Security Specialist')._id,
      modules: [
        { title: 'Module 1: Ethical Hacking Fundamentals', skill: 'Ethical Hacking', lessons: [
          { id: 'cs-m1l1', title: 'Ethical Hacking Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=3Kq1MIfTWCE', description: 'Complete ethical hacking course for beginners.' },
          { id: 'cs-m1l2', title: 'Ethical Hacking in 15 Hours — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=3FNYvj2U0HM', description: 'Comprehensive ethical hacking from scratch.' }
        ]},
        { title: 'Module 2: Penetration Testing', skill: 'Penetration Testing', lessons: [
          { id: 'cs-m2l1', title: 'Penetration Testing Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=fNzpcB7ODxQ', description: 'Learn penetration testing methodologies.' },
          { id: 'cs-m2l2', title: 'Kali Linux for Beginners — NetworkChuck', videoUrl: 'https://www.youtube.com/watch?v=lZAoFs75_cs', description: 'Getting started with Kali Linux for security testing.' }
        ]},
        { title: 'Module 3: Network Security', skill: 'Network Security', lessons: [
          { id: 'cs-m3l1', title: 'Network Security Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=qiQR5rTSshw', description: 'Complete networking and security fundamentals.' },
          { id: 'cs-m3l2', title: 'Computer Networking Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=IPvYjXCsTg8', description: 'Computer networking concepts for security professionals.' }
        ]},
        { title: 'Module 4: Cryptography', skill: 'Cryptography', lessons: [
          { id: 'cs-m4l1', title: 'Cryptography Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=JoeiLuFNBc4', description: 'Cryptography and encryption fundamentals.' },
          { id: 'cs-m4l2', title: 'Cybersecurity for Beginners — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=U_P23SqJaDc', description: 'Introduction to cybersecurity concepts.' }
        ]}
      ]
    },
    // ===== Software Engineer =====
    {
      careerPath: createdPaths.find(p => p.name === 'Software Engineer')._id,
      modules: [
        { title: 'Module 1: Data Structures', skill: 'Data Structures', lessons: [
          { id: 'se-m1l1', title: 'DSA Full Course — Apna College', videoUrl: 'https://www.youtube.com/watch?v=z9bZufPHFLU', description: 'Complete data structures and algorithms in Java.' },
          { id: 'se-m1l2', title: 'Data Structures in C++ — Apna College', videoUrl: 'https://www.youtube.com/watch?v=z9bZufPHFLU&list=PLfqMhTWNBTe0b2nM6JHVCnAkhQRGiZMSJ', description: 'DSA with C++ by Apna College.' },
          { id: 'se-m1l3', title: 'Data Structures Easy to Advanced — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=RBSGKlAvoiM', description: 'Complete data structures course from freeCodeCamp.' }
        ]},
        { title: 'Module 2: Algorithms', skill: 'Algorithms', lessons: [
          { id: 'se-m2l1', title: 'Algorithms & Data Structures — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=8hly31xKli0', description: 'Full course on algorithms with Python.' },
          { id: 'se-m2l2', title: 'Dynamic Programming — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=oBt53YbR9Kk', description: 'Master dynamic programming patterns.' }
        ]},
        { title: 'Module 3: OOP Concepts', skill: 'OOP', lessons: [
          { id: 'se-m3l1', title: 'OOP in Java — Apna College', videoUrl: 'https://www.youtube.com/watch?v=BSVKUk58K6U', description: 'Object-oriented programming in Java.' },
          { id: 'se-m3l2', title: 'OOP in Python — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=Ej_02ICOIgs', description: 'OOP concepts with Python.' }
        ]},
        { title: 'Module 4: System Design', skill: 'System Design', lessons: [
          { id: 'se-m4l1', title: 'System Design for Beginners — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=m8Icp_Cid5o', description: 'System design concepts and interview preparation.' },
          { id: 'se-m4l2', title: 'System Design Interview — Gaurav Sen', videoUrl: 'https://www.youtube.com/watch?v=xpDnVSmNFX0&list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX', description: 'System design interview series.' }
        ]},
        { title: 'Module 5: Problem Solving & LeetCode', skill: 'Problem Solving', lessons: [
          { id: 'se-m5l1', title: 'LeetCode Solutions — NeetCode', videoUrl: 'https://www.youtube.com/watch?v=KLlXCFG5TnA&list=PLot-Xpze53ldVwtstag2TL4HQhAnC8ATf', description: 'Blind 75 LeetCode problem walkthrough.' },
          { id: 'se-m5l2', title: 'Competitive Programming — Apna College', videoUrl: 'https://www.youtube.com/watch?v=OMcxQ3IY-qc', description: 'Competitive programming basics by Apna College.' }
        ]}
      ]
    },
    // ===== Mobile App Developer =====
    {
      careerPath: createdPaths.find(p => p.name === 'Mobile App Developer')._id,
      modules: [
        { title: 'Module 1: React Native', skill: 'React Native', lessons: [
          { id: 'ma-m1l1', title: 'React Native Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=Fq2JTHimxxI', description: 'Complete React Native course for mobile app development.' },
          { id: 'ma-m1l2', title: 'React Native Crash Course — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=w0aG8tMsvGc', description: 'Quick React Native crash course for beginners.' }
        ]},
        { title: 'Module 2: Flutter', skill: 'Flutter', lessons: [
          { id: 'ma-m2l1', title: 'Flutter Course for Beginners — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=VPvVD8t02U8', description: 'Complete Flutter course covering Dart and app development.' },
          { id: 'ma-m2l2', title: 'Flutter Crash Course — Traversy Media', videoUrl: 'https://www.youtube.com/watch?v=1gDhl4leEzA', description: 'Flutter crash course for quick start.' }
        ]},
        { title: 'Module 3: Android Development (Kotlin)', skill: 'Android (Kotlin)', lessons: [
          { id: 'ma-m3l1', title: 'Android Development for Beginners — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=FjrKMcnKahY', description: 'Android app development with Kotlin.' },
          { id: 'ma-m3l2', title: 'Kotlin Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=EExSSotojVI', description: 'Kotlin programming language full course.' }
        ]},
        { title: 'Module 4: iOS Development (Swift)', skill: 'iOS (Swift)', lessons: [
          { id: 'ma-m4l1', title: 'Swift Programming Tutorial — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=8Xg7E9shq0U', description: 'Swift programming for iOS development.' },
          { id: 'ma-m4l2', title: 'SwiftUI Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=F2ojC6TNwws', description: 'SwiftUI for building modern iOS apps.' }
        ]},
        { title: 'Module 5: Mobile UI/UX', skill: 'Mobile UI/UX', lessons: [
          { id: 'ma-m5l1', title: 'Material Design Guidelines — Google', videoUrl: 'https://www.youtube.com/watch?v=rrT6v5sOwJg', description: 'Material Design principles for mobile apps.' },
          { id: 'ma-m5l2', title: 'App Design Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=c9Wg6AdD4c0', description: 'UI/UX design principles for mobile applications.' }
        ]}
      ]
    },
    // ===== UI/UX Designer =====
    {
      careerPath: createdPaths.find(p => p.name === 'UI/UX Designer')._id,
      modules: [
        { title: 'Module 1: Figma Mastery', skill: 'Figma', lessons: [
          { id: 'ux-m1l1', title: 'Figma Tutorial for UI Design — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=jwCmIBJ8Jtc', description: 'Complete Figma tutorial for UI design.' },
          { id: 'ux-m1l2', title: 'Figma Full Course — Flux Academy', videoUrl: 'https://www.youtube.com/watch?v=II-6dDzc-80', description: 'Figma full course for web designers.' }
        ]},
        { title: 'Module 2: Wireframing & Prototyping', skill: 'Wireframing', lessons: [
          { id: 'ux-m2l1', title: 'UI/UX Design Tutorial — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=c9Wg6AdD4c0', description: 'Complete UI/UX design tutorial with Figma.' },
          { id: 'ux-m2l2', title: 'Wireframing for Beginners — CharliMarie', videoUrl: 'https://www.youtube.com/watch?v=qpH7-KFWZRI', description: 'Learn wireframing basics for UX design.' }
        ]},
        { title: 'Module 3: Design Systems', skill: 'Design Systems', lessons: [
          { id: 'ux-m3l1', title: 'Design Systems — Figma', videoUrl: 'https://www.youtube.com/watch?v=EK-pHkc5EL4', description: 'Building design systems in Figma.' },
          { id: 'ux-m3l2', title: 'Material Design Course — Google', videoUrl: 'https://www.youtube.com/watch?v=rrT6v5sOwJg', description: 'Material Design principles and components.' }
        ]},
        { title: 'Module 4: User Research', skill: 'User Research', lessons: [
          { id: 'ux-m4l1', title: 'UX Research Course — Google UX Design', videoUrl: 'https://www.youtube.com/watch?v=z3j1MWroPAY', description: 'UX research methods and user testing.' },
          { id: 'ux-m4l2', title: 'UX Design Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=uL2ZB7XXIgg', description: 'Complete UX design process walkthrough.' }
        ]},
        { title: 'Module 5: Color Theory & Typography', skill: 'Color Theory', lessons: [
          { id: 'ux-m5l1', title: 'Color Theory for Designers — Flux', videoUrl: 'https://www.youtube.com/watch?v=KMS3VwGh3HY', description: 'Color theory fundamentals for UI design.' },
          { id: 'ux-m5l2', title: 'Typography for Beginners — The Futur', videoUrl: 'https://www.youtube.com/watch?v=QrNi9FmdlxY', description: 'Typography essentials for designers.' }
        ]}
      ]
    },
    // ===== DevOps Engineer =====
    {
      careerPath: createdPaths.find(p => p.name === 'DevOps Engineer')._id,
      modules: [
        { title: 'Module 1: Docker', skill: 'Docker', lessons: [
          { id: 'do-m1l1', title: 'Docker Tutorial — TechWorld with Nana', videoUrl: 'https://www.youtube.com/watch?v=3c-iBn73dDE', description: 'Complete Docker tutorial covering containers and images.' },
          { id: 'do-m1l2', title: 'Docker Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=fqMOX6JJhGo', description: 'Docker for beginners from freeCodeCamp.' }
        ]},
        { title: 'Module 2: Kubernetes', skill: 'Kubernetes', lessons: [
          { id: 'do-m2l1', title: 'Kubernetes Tutorial — TechWorld with Nana', videoUrl: 'https://www.youtube.com/watch?v=X48VuDVv0do', description: 'Complete Kubernetes course with hands-on demos.' },
          { id: 'do-m2l2', title: 'Kubernetes Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=d6WC5n9G_sM', description: 'Kubernetes for absolute beginners.' }
        ]},
        { title: 'Module 3: CI/CD Pipelines', skill: 'CI/CD Pipelines', lessons: [
          { id: 'do-m3l1', title: 'GitHub Actions Tutorial — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=R8_veQiYBjI', description: 'Complete GitHub Actions CI/CD tutorial.' },
          { id: 'do-m3l2', title: 'Jenkins Full Course — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=FX322RVNGj4', description: 'Jenkins CI/CD pipeline full course.' }
        ]},
        { title: 'Module 4: Cloud (AWS)', skill: 'AWS/Azure/GCP', lessons: [
          { id: 'do-m4l1', title: 'AWS Cloud Practitioner — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=SOTamWNgDKc', description: 'AWS Cloud Practitioner certification prep.' },
          { id: 'do-m4l2', title: 'AWS for Beginners — TechWorld with Nana', videoUrl: 'https://www.youtube.com/watch?v=ZB5ONbD_SMY', description: 'AWS fundamentals for DevOps engineers.' }
        ]},
        { title: 'Module 5: Linux & Monitoring', skill: 'Linux', lessons: [
          { id: 'do-m5l1', title: 'Linux for Beginners — freeCodeCamp', videoUrl: 'https://www.youtube.com/watch?v=ZtqBQ68cfJc', description: 'Linux command line and system administration.' },
          { id: 'do-m5l2', title: 'Linux Full Course — Code With Harry (Hindi)', videoUrl: 'https://www.youtube.com/watch?v=iuSSRvAt99E', description: 'Complete Linux tutorial in Hindi.' }
        ]}
      ]
    }
  ];

  await CoursePack.insertMany(coursePacks);
  console.log(`✅ ${coursePacks.length} course packs created`);

  // ========== Sync User Accounts ==========
  console.log('Syncing existing users to new CareerPath IDs...');
  // All old CareerPath IDs are now invalid. Clear enrolledPaths and selectedPath
  // for ALL users so they can re-enroll with the new IDs.
  await User.updateMany(
    {},
    {
      $set: {
        selectedPath: null,
        enrolledPaths: [],
        'lastLesson.pathId': null,
        'lastLesson.lessonId': '',
        'lastLesson.lessonTitle': '',
        'lastLesson.moduleTitle': '',
        'lastLesson.accessedAt': null
      }
    }
  );
  console.log(`✅ Cleared stale path references from all users.`);

  console.log('\n🎉 Seed complete!');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
