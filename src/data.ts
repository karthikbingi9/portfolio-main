export const profile = {
  name: "Bingi Karthik",
  role: "Aspiring DevOps & Cloud Engineer",
  location: "Hyderabad, Telangana, India",
  intro:
    "I build and deploy small applications to learn how Linux, cloud infrastructure and automation work together.",
  user: "karthikbingi9",
  linkedin: "https://www.linkedin.com/in/karthikbingi/",
  degree: "B.Tech in Electrical and Electronics Engineering",
  school: "MLR Institute of Technology & Management",
  period: "2023–2027",
  bio: "I’m an electrical and electronics engineering student in Hyderabad, working towards a role in DevOps or cloud support. I like following a request from the browser through Nginx to the application behind it.",
  approach:
    "When a deployment fails, I check the service logs, isolate the failing step and test it again. My next focus is making those checks repeatable in CI.",
};
export const github = `https://github.com/${profile.user}`;
export const skills = [
  ["Cloud infrastructure", "EC2, S3", "AWS fundamentals, CloudWatch, Amazon ECR, IAM"],
  ["Delivery & automation", "Git, GitHub, Jenkins, Docker, CI/CD", "Shell scripting, GitHub Actions"],
  ["Operating systems", "Ubuntu Linux, Windows", "Linux administration"],
  ["Servers & networking", "Nginx, Apache, SSH, application hosting", "TCP/IP and DNS"],
  ["Code & data", "Node.js, MySQL", "C, Java, Python, PostgreSQL"],
];
export const projects = [
  {
    title: "Node.js delivery pipeline",
    repo: "jenkins-nodejs-cicd",
    group: "DevOps",
    stack: "Jenkins · Node.js · Bash",
    status: "Practice project",
    summary: "Automate the steps between a Git push and a running Node.js service.",
    detail:
      "Jenkins installs locked dependencies, runs tests and archives the build. Shell scripts deploy the service locally and check its health endpoint.",
  },
  {
    title: "Docker & Amazon ECR",
    repo: "docker-ecr",
    group: "Cloud",
    stack: "Docker · AWS ECR · Node.js",
    status: "Container lab",
    summary: "Check which application version is running after a container update.",
    detail:
      "A small Node.js server runs as a non-root user. The lab uses tagged images and a versioned health response to practice deployment and rollback.",
  },
  {
    title: "PrintFlow",
    repo: "print",
    group: "Web",
    stack: "React · Express · PostgreSQL",
    status: "In development",
    summary: "Let customers submit a document by QR code and follow its progress at a print counter.",
    detail:
      "The API stores order data in PostgreSQL and keeps files in private storage. Staff review the queue and control printing. Customers track orders through a private link.",
  },
  {
    title: "75AttendanceCalc",
    repo: "75attendancecalc",
    group: "Web",
    stack: "TypeScript · Vite · Jenkins",
    status: "Student project",
    summary: "Find out how many classes you can miss or need to attend to reach a target.",
    detail:
      "The calculator weights each subject by class count and uses integer arithmetic at percentage boundaries. Students can simulate future classes and keep their data in the browser.",
  },
];
export const experience = [
  [
    "Independent learning",
    "Linux & AWS labs",
    "Configured Nginx and Apache on Ubuntu, worked with EC2 instances and practiced moving MySQL data between servers using mysqldump.",
  ],
  [
    "Personal projects",
    "Continuous delivery",
    "Practiced testing Node.js applications in Jenkins, packaging them with Docker and checking HTTP responses after deployment.",
  ],
  [
    "Industrial training",
    "Electrical substation internship",
    "Completed an on-site internship at an electrical power substation in Suraram, Hyderabad.",
  ],
];
