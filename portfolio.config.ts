import type { Portfolio } from './src/content'

export const portfolio: Portfolio = {
  name: 'Jayaditya Dev',
  role: 'Backend & AI Engineer',
  introduction: 'I build APIs and retrieval systems in Bengaluru. At 7HiddenLayers, I work on legal document search and AI agents that review content.',
  availability: { text: 'Available for full-time roles', open: true },
  email: 'jayadityadev10@gmail.com',
  location: 'Bengaluru, India',
  timeZone: 'Asia/Kolkata',
  links: [
    { label: 'GitHub', url: 'https://github.com/jayadityadev' },
    { label: 'LinkedIn', url: 'https://linkedin.com/in/jayadityadev26' },
  ],

  projects: [
    {
      slug: 'quantniti',
      name: 'QuantNiti',
      year: '2026',
      summary: 'A simulator for Indian equities with an AI assistant that answers questions about a virtual portfolio.',
      tools: ['FastAPI', 'SQLAlchemy', 'scikit-learn', 'Gemini'],
      cover: {
        src: '/images/quantniti.webp',
        small: '/images/quantniti-800.webp',
        alt: 'White and graphite candlesticks on an orange price chart.',
      },
      story: [
        {
          heading: 'Simulating a portfolio',
          text: 'What happens to a portfolio when the market changes direction? QuantNiti lets people explore that question with virtual holdings. It classifies market conditions from price data and groups assets by how closely they move together to model different allocations.',
        },
        {
          heading: 'Giving the assistant context',
          text: 'A question like “Why is my portfolio so concentrated?” needs more than a stock ticker. The backend builds context from structured portfolio data and a limited number of previous messages before calling Gemini. Each conversation belongs to a user and a session.',
        },
        {
          heading: 'When two requests arrive together',
          text: 'If two messages arrive in quick succession, the second answer could miss the first exchange. I serialized turns within a session and saved each question and reply together after generation succeeded. Integration tests cover failed requests and attempts to read another user’s session.',
        },
      ],
      links: [{ label: 'Source code', url: 'https://github.com/jayadityadev/QuantNiti' }],
    },
    {
      slug: 'quizgenai',
      name: 'QuizGenAI',
      year: '2026',
      summary: 'A quiz platform that turns study material into questions, scores answers and tracks a leaderboard.',
      tools: ['FastAPI', 'Pydantic', 'SQLAlchemy'],
      cover: {
        src: '/images/quizgenai.webp',
        small: '/images/quizgenai-800.webp',
        alt: 'Four mechanical answer keys with the orange C key raised.',
      },
      story: [
        {
          heading: 'Dividing the work',
          text: 'Our team took second place at the national Hire-4-Thon hackathon in 2026. I built the backend and database, connecting the quiz interface to a teammate’s language model pipeline.',
        },
        {
          heading: 'From document to quiz',
          text: 'A learner supplies a topic or study material. The generation service returns questions at three difficulty levels. I used Pydantic schemas to define what the FastAPI endpoints accept and return, so the team could work on the interface and generator in parallel.',
        },
        {
          heading: 'Scoring on the server',
          text: 'The backend keeps the answer key for an active quiz in memory. It matches submitted choices against that key and records section scores in the database. The leaderboard can then use saved results without another model call.',
        },
      ],
      links: [{ label: 'Source code', url: 'https://github.com/jayadityadev/QuizGenAI' }],
    },
    {
      slug: 'guardian-ai',
      name: 'Guardian AI',
      year: '2026',
      summary: 'A prototype that flags potential grooming patterns in chats and audio for human review.',
      tools: ['FastAPI', 'PostgreSQL', 'WebSockets', 'PyTorch'],
      cover: {
        src: '/images/guardian-ai.webp',
        small: '/images/guardian-ai-800.webp',
        alt: 'A section of an audio waveform marked in orange for review.',
      },
      story: [
        {
          heading: 'One path for text and audio',
          text: 'Guardian AI accepts conversations as text or audio. Whisper turns a recording into a transcript so the same analysis pipeline can process both formats. The API records a session for each submission.',
        },
        {
          heading: 'Keeping the interface responsive',
          text: 'The FastAPI handler schedules analysis as a background task. Once the result is stored, a WebSocket notification tells the interface that the session is ready to review. The browser can wait for that signal instead of polling for updates.',
        },
        {
          heading: 'Testing the model boundary',
          text: 'An adapter tries a remote inference service and can run a local model if the service is unavailable. A mock fallback lets me exercise the interface without either model. These simulated responses are useful for development and cannot establish detection accuracy.',
        },
      ],
      links: [{ label: 'Source code', url: 'https://github.com/jayadityadev/Guardian-AI' }],
    },
    {
      slug: 'brain-mri',
      name: 'Brain MRI',
      year: '2025',
      summary: 'A brain tumor classification experiment that shows which regions of an MRI influenced a prediction.',
      tools: ['TensorFlow', 'Keras', 'OpenCV', 'Flask'],
      cover: {
        src: '/images/brain-mri.webp',
        small: '/images/brain-mri-800.webp',
        alt: 'Three illustrated brain scans with a highlighted region on the middle slice.',
      },
      story: [
        {
          heading: 'Preparing the images',
          text: 'I combined two MRI datasets and standardized their image formats. I used OpenCV to experiment with reducing noise and improving local contrast before training a classifier.',
        },
        {
          heading: 'Training in two stages',
          text: 'I started with DenseNet121 and trained a new classification layer while keeping the pretrained features fixed. I then fine-tuned the network on the MRI images. The split used to select the model also informed evaluation, so an independent test would be needed to measure generalization.',
        },
        {
          heading: 'Looking inside a prediction',
          text: 'The Flask interface pairs the predicted class with a Grad-CAM heatmap. The overlay highlights areas that influenced the model’s decision. It gives me a way to inspect the classifier’s behavior without treating the highlighted region as a clinical diagnosis.',
        },
      ],
      links: [{ label: 'Source code', url: 'https://github.com/jayadityadev/BrainTumorClassification' }],
    },
  ],

  experience: [
    {
      company: '7HiddenLayers',
      position: 'AI Backend Engineer Intern',
      period: 'June 2026 – Present',
      details: 'When a clause in a legal document changes, our retrieval pipeline only needs to reprocess the edited sections. I built that update logic and a query service that ties answers to cited passages. I also built a workflow where AI agents compare draft posts with an organization’s guidelines and suggest edits before human review.',
    },
  ],

  about: [
    'I’m Jayaditya, a backend engineer in Bengaluru. I like figuring out what happens when requests overlap, a service goes down or a document changes halfway through a job.',
    'Working through web security challenges put me in the top 5% globally on TryHackMe. Away from the keyboard, I play guitar and table tennis. Back at it, you might find me in Valorant.',
  ],
  education: 'B.E. in Computer Science and Engineering at KS Institute of Technology, graduating in 2027. CGPA of 8.88/10 through semester six.',
  skills: [
    { group: 'Languages', items: ['Python', 'SQL', 'Java', 'C', 'Bash'] },
    { group: 'APIs and data', items: ['FastAPI', 'Pydantic', 'WebSockets', 'PostgreSQL', 'SQLAlchemy'] },
    { group: 'AI systems', items: ['Retrieval-augmented generation', 'multi-agent workflows', 'PyTorch', 'TensorFlow'] },
    { group: 'Infrastructure', items: ['Linux', 'Docker', 'AWS Lambda', 'EC2', 'S3'] },
  ],

  contact: {
    heading: 'Get in touch',
    message: 'I’m looking for full-time roles in backend engineering and AI infrastructure.',
  },
  labels: {
    projects: 'Projects', experience: 'Experience', about: 'About', contact: 'Get in touch',
    browse: 'View projects', resume: 'Résumé', workHeading: 'Selected projects', tools: 'Toolkit',
    next: 'Next project', back: 'All projects', home: 'Home', print: 'Print or save PDF',
    copy: 'Copy email', copied: 'Email copied', top: 'Back to top', skip: 'Skip to content',
    list: 'List view', grid: 'Grid view', theme: 'Dark mode', menu: 'Menu',
    viewArtwork: 'View full artwork', closeArtwork: 'Close artwork',
    assemble: 'Assemble server', expand: 'Separate layers', spacing: 'Layer spacing',
    illustration: 'Exploded view of a server, from the silver enclosure to the cooling fins, orange midplate and drive bays.',
  },
}
