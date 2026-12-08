const questionsBySkill = {
  "HTML": [
    { q: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Tech Modern Language", "Hyperlink Text Markup Language", "Home Tool Markup Language"], correct: 0 },
    { q: "Which tag is used to create a hyperlink?", options: ["<link>", "<a>", "<href>", "<nav>"], correct: 1 },
    { q: "What is the correct HTML element for the largest heading?", options: ["<heading>", "<h1>", "<h6>", "<head>"], correct: 1 },
    { q: "Which attribute specifies an alternate text for an image?", options: ["alt", "title", "src", "description"], correct: 0 },
    { q: "How can you make a numbered list?", options: ["<ul>", "<list>", "<ol>", "<dl>"], correct: 2 }
  ],
  "CSS": [
    { q: "What does CSS stand for?", options: ["Computer Style Sheets", "Cascading Style Sheets", "Creative Style System", "Colorful Style Sheets"], correct: 1 },
    { q: "Which property is used to change the background color?", options: ["color", "bgcolor", "background-color", "bg-color"], correct: 2 },
    { q: "How do you select an element with id 'demo'?", options: [".demo", "#demo", "*demo", "demo"], correct: 1 },
    { q: "Which property is used to change the font of an element?", options: ["font-family", "font-weight", "font-style", "text-font"], correct: 0 },
    { q: "What is the default value of the position property?", options: ["relative", "fixed", "absolute", "static"], correct: 3 }
  ],
  "JavaScript": [
    { q: "Inside which HTML element do we put the JavaScript?", options: ["<js>", "<scripting>", "<script>", "<javascript>"], correct: 2 },
    { q: "How do you write 'Hello World' in an alert box?", options: ["msg('Hello World');", "alertBox('Hello World');", "alert('Hello World');", "msgBox('Hello World');"], correct: 2 },
    { q: "How do you create a function in JavaScript?", options: ["function myFunction()", "function:myFunction()", "function = myFunction()", "create myFunction()"], correct: 0 },
    { q: "How does a FOR loop start?", options: ["for (i = 0; i <= 5; i++)", "for (i <= 5; i++)", "for i = 1 to 5", "for (i = 0; i <= 5)"], correct: 0 },
    { q: "Which operator is used to assign a value to a variable?", options: ["*", "-", "=", "x"], correct: 2 }
  ],
  "React": [
    { q: "What is React mainly used for?", options: ["Building database architecture", "Building user interfaces", "Server-side routing", "Data science"], correct: 1 },
    { q: "Which hook is used to manage state in a functional component?", options: ["useEffect", "useState", "useContext", "useReducer"], correct: 1 },
    { q: "What is JSX?", options: ["A JavaScript XML syntax extension", "A new HTML standard", "A CSS framework", "A database query language"], correct: 0 },
    { q: "How do you pass data from a parent to a child component?", options: ["Using state", "Using context", "Using props", "Using redux"], correct: 2 },
    { q: "Which method is called after a component is rendered for the first time in class components?", options: ["componentDidUpdate", "componentDidMount", "componentWillUnmount", "render"], correct: 1 }
  ],
  "Node.js": [
    { q: "What is Node.js?", options: ["A web browser", "A frontend framework", "A JavaScript runtime environment", "A database"], correct: 2 },
    { q: "Which core module is used to create an HTTP server?", options: ["fs", "http", "path", "url"], correct: 1 },
    { q: "What is npm?", options: ["Node Package Manager", "New Project Module", "Node Process Manager", "Network Protocol Manager"], correct: 0 },
    { q: "How do you import a module in commonJS?", options: ["import module from 'module'", "require('module')", "include('module')", "fetch('module')"], correct: 1 },
    { q: "Which event is emitted when an error occurs in a stream?", options: ["fail", "error", "close", "end"], correct: 1 }
  ],
  "MongoDB": [
    { q: "What type of database is MongoDB?", options: ["Relational", "NoSQL Document", "Key-Value", "Graph"], correct: 1 },
    { q: "In MongoDB, what is a collection equivalent to in SQL?", options: ["Row", "Column", "Table", "Database"], correct: 2 },
    { q: "Which format does MongoDB use to store documents?", options: ["XML", "CSV", "JSON/BSON", "YAML"], correct: 2 },
    { q: "Which command inserts a document into a collection?", options: ["db.collection.add()", "db.collection.insert()", "db.collection.push()", "db.collection.create()"], correct: 1 },
    { q: "What is an ObjectId in MongoDB?", options: ["A foreign key", "A unique 12-byte identifier", "A numeric auto-incrementing ID", "A string URL"], correct: 1 }
  ],
  "Python": [
    { q: "Which keyword is used to define a function in Python?", options: ["func", "def", "function", "lambda"], correct: 1 },
    { q: "What is the correct extension for Python files?", options: [".pt", ".pyth", ".py", ".pyt"], correct: 2 },
    { q: "How do you insert comments in Python code?", options: ["// This is a comment", "/* This is a comment */", "# This is a comment", "<!-- This is a comment -->"], correct: 2 },
    { q: "Which collection is ordered, changeable, and allows duplicate members?", options: ["Set", "Tuple", "Dictionary", "List"], correct: 3 },
    { q: "How do you start a class definition in Python?", options: ["class MyClass:", "define class MyClass:", "class = MyClass()", "MyClass class:"], correct: 0 }
  ],
  "SQL": [
    { q: "What does SQL stand for?", options: ["Structured Query Language", "Strong Question Language", "Structured Question Language", "Standard Query Language"], correct: 0 },
    { q: "Which SQL statement is used to extract data from a database?", options: ["GET", "OPEN", "EXTRACT", "SELECT"], correct: 3 },
    { q: "Which SQL statement is used to update data in a database?", options: ["MODIFY", "UPDATE", "SAVE", "CHANGE"], correct: 1 },
    { q: "Which SQL statement is used to delete data from a database?", options: ["REMOVE", "DELETE", "COLLAPSE", "CLEAR"], correct: 1 },
    { q: "The OR operator displays a record if ANY conditions listed are true. The AND operator displays a record if ALL of the conditions listed are true.", options: ["True", "False"], correct: 0 }
  ],
  "Machine Learning": [
    { q: "What is Supervised Learning?", options: ["Learning with unlabeled data", "Learning with labeled data", "Learning through rewards", "Learning without a model"], correct: 1 },
    { q: "Which library is commonly used for ML in Python?", options: ["React", "Express", "Scikit-Learn", "Mongoose"], correct: 2 },
    { q: "What is Overfitting?", options: ["Model performs well on training data but poorly on unseen data", "Model performs poorly on both", "Model performs perfectly on all data", "Model takes too long to train"], correct: 0 },
    { q: "What is a Neural Network?", options: ["A database structure", "A computer network protocol", "A model inspired by the human brain", "A sorting algorithm"], correct: 2 },
    { q: "What is the role of an activation function?", options: ["To sort data", "To introduce non-linearity into the model", "To compile the code", "To visualize data"], correct: 1 }
  ],
  "Cyber Security": [
    { q: "What is Phishing?", options: ["A network protocol", "A type of social engineering attack", "A firewall configuration", "An encryption algorithm"], correct: 1 },
    { q: "What does SSL stand for?", options: ["Secure Sockets Layer", "System Security Level", "Standard Security Logic", "Simple Socket Link"], correct: 0 },
    { q: "What is a DDoS attack?", options: ["Distributed Denial of Service", "Direct Data Over System", "Distributed Data Output System", "Digital Document Operation System"], correct: 0 },
    { q: "What is the purpose of a Firewall?", options: ["To cool down servers", "To monitor and control incoming and outgoing network traffic", "To store passwords securely", "To encrypt emails"], correct: 1 },
    { q: "Which is considered a strong password?", options: ["password123", "admin", "P@ssw0rd2024!", "12345678"], correct: 2 }
  ],
  "Docker": [
    { q: "What is Docker?", options: ["A cloud provider", "A containerization platform", "A version control system", "A programming language"], correct: 1 },
    { q: "What is a Dockerfile?", options: ["A text document containing commands to build an image", "A log file", "A database backup", "A configuration for Kubernetes"], correct: 0 },
    { q: "Which command is used to list running Docker containers?", options: ["docker images", "docker run", "docker ps", "docker list"], correct: 2 },
    { q: "What is Docker Hub?", options: ["A code editor", "A cloud-based registry for Docker images", "A networking protocol", "A CI/CD tool"], correct: 1 },
    { q: "Which command builds a Docker image?", options: ["docker create", "docker init", "docker build", "docker make"], correct: 2 }
  ],
  "Figma": [
    { q: "What is Figma primarily used for?", options: ["Database management", "UI/UX design and prototyping", "Backend development", "Video editing"], correct: 1 },
    { q: "Is Figma a desktop-only application?", options: ["Yes", "No, it's primarily web-based", "Only for Mac", "Only for Windows"], correct: 1 },
    { q: "What is a Component in Figma?", options: ["A block of code", "A reusable UI element", "A network request", "A color palette"], correct: 1 },
    { q: "Which feature in Figma allows you to link screens together to simulate an app?", options: ["Vector Networks", "Auto Layout", "Prototyping", "Constraints"], correct: 2 },
    { q: "What does Auto Layout do in Figma?", options: ["Automatically writes CSS", "Creates responsive designs that grow to fill or shrink to fit", "Auto-saves the document", "Automatically selects colors"], correct: 1 }
  ]
};

// Generic questions for padding
const genericTechQuestions = [
  { q: "Which tool is commonly used for version control?", options: ["Docker", "Git", "Jenkins", "Kubernetes"], correct: 1 },
  { q: "What is the primary function of a load balancer?", options: ["Encrypting traffic", "Distributing network traffic across multiple servers", "Caching static content", "Preventing DDoS attacks"], correct: 1 },
  { q: "What does API stand for?", options: ["Application Programming Interface", "Advanced Programming Integration", "Automated Process Interface", "Application Process Integration"], correct: 0 },
  { q: "Which of the following is an example of a cloud computing provider?", options: ["Linux", "AWS (Amazon Web Services)", "Docker", "Git"], correct: 1 },
  { q: "What does CI/CD stand for?", options: ["Continuous Integration / Continuous Deployment", "Code Integration / Code Delivery", "Cloud Integration / Cloud Development", "Computer Interface / Computer Design"], correct: 0 },
  { q: "What is the purpose of a DNS (Domain Name System)?", options: ["To host websites", "To translate domain names to IP addresses", "To secure network traffic", "To store databases"], correct: 1 },
  { q: "What is the main advantage of using a CDN (Content Delivery Network)?", options: ["Faster content delivery to users globally", "Better database indexing", "Free SSL certificates", "Automatic code deployment"], correct: 0 },
  { q: "What does UI stand for in software design?", options: ["User Integration", "Universal Interface", "User Interface", "User Interaction"], correct: 2 },
  { q: "What does UX stand for in software design?", options: ["User Experience", "User Execution", "Universal Experience", "User Exchange"], correct: 0 },
  { q: "Which sorting algorithm is generally considered the fastest for large datasets?", options: ["Bubble Sort", "Insertion Sort", "Merge Sort", "Selection Sort"], correct: 2 }
];

module.exports = { questionsBySkill, genericTechQuestions };
