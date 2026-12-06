export const categories = ['Cloud Computing', 'Automation', 'Web Development', 'Data Analytics', 'AI Projects', 'Engineering Research and Design', 'Internet of Things and Embedded Systems', 'Embedded Systems and Environmental Monitoring'] as const

export const recognition = {
  organisation: 'Karnataka State Council for Science and Technology (KSCST)',
  programme: '46th Series of Student Project Programme',
  reference: '46S_BE_0746',
  type: 'Project Sponsorship',
}

export const publications = [{
  title: 'Design of Efficient Flow Field Pattern For Fuel Cell',
  journal: 'International Journal of Innovative Science and Research Technology (IJISRT)',
  date: 'March 2023',
  year: 2023,
  volume: '8',
  issue: '3',
  issn: '2456-2165',
  paperId: 'IJISRT23MAR382',
  doi: '10.5281/zenodo.7894557',
  topics: ['Fuel Cell Technology', 'Proton Exchange Membrane Fuel Cells', 'Flow Field Plate Design', 'Energy Technology', 'Engineering Research'],
  url: 'https://www.ijisrt.com/design-of-efficient-flow-field-pattern-for-fuel-cell',
  pdf: 'https://ijisrt.com/assets/upload/files/IJISRT23MAR382.pdf',
}]

export type Project = {
  title: string
  description: string
  category: typeof categories[number]
  technologies: string[]
  problem: string
  solution: string
  features: string[]
  architecture: string[]
  repository?: string
  demo?: string
  status: string
  visual?: 'fuel' | 'agriculture' | 'water'
  engineering?: boolean
  facts?: { label: string; value: string }[]
  sections?: { title: string; items: string[] }[]
}

export type Education = { institution: string; qualification: string; duration?: string; specialisation?: string; score?: string; classes?: string; location?: string }

export const creative = {
  title: 'Engineering Meets Creativity',
  subtitle: 'Combining technical knowledge with creative design and digital storytelling.',
  cards: [
    { kind: 'workspace', title: 'Canva & Graphic Design', description: 'Creating visually engaging digital designs using Canva, with attention to typography, composition, colour and visual hierarchy.' },
    { kind: 'poster', title: 'Poster Design', description: 'Designing and editing promotional posters, social media creatives and visually engaging digital content.' },
    { kind: 'editor', title: 'Video Editing', description: 'Editing video content with a focus on visual storytelling, presentation, pacing and audience engagement.' },
    { kind: 'formats', title: 'Digital Content Creation', description: 'Creating digital content for different platforms while maintaining visual consistency, readability and engaging presentation.' },
  ],
} as const
export type Certification = { name: string; issuer: string; date: string; url?: string; platform?: string; category?: string; type?: string }
export type Skill = { category: string; topics: string[]; details: string }

export const portfolio = {
  name: 'Manoj Shetty',
  designation: 'Electronics & Communication Engineering Graduate',
  headline: ['Exploring Technology.', 'Building Practical Solutions.'],
  heroTags: ['Cloud Computing', 'IoT', 'Embedded Systems', 'Home Automation', 'Python'],
  description: "Explore Manoj Shetty's engineering portfolio, IoT and home automation projects, KSCST-sponsored fuel cell research, and creative skills in Canva, graphic design, poster design and video editing.",
  introduction: 'Electronics and Communication Engineering graduate with hands-on exposure to IoT, embedded systems, Arduino-based monitoring and home automation. Contributed to a KSCST-sponsored engineering research project and co-authored a research publication on fuel cell flow field design. Skilled in Canva, graphic design, poster design and video editing, with a strong interest in cloud computing, automation, digital content creation and emerging technologies.',
  about: 'I am an Electronics and Communication Engineering graduate from Mangalore Institute of Technology and Engineering, Moodbidri, with a strong interest in technology, engineering research and practical problem-solving.',
  background: [
    'My academic projects and internships gave me hands-on exposure to embedded systems, microcontrollers, IoT applications, sensors, communication protocols and home automation.',
    'I contributed to a KSCST-sponsored project on fuel cell flow field design and co-authored a paper in the International Journal of Innovative Science and Research Technology. I also worked on IoT-based agricultural monitoring and Arduino-based water quality monitoring.',
    'I am expanding my knowledge of cloud computing, Python, cybersecurity and automation through practical learning.',
    'I’m seeking opportunities to apply my engineering knowledge, strengthen my technical abilities and contribute to practical technology solutions.',
    'Alongside my technical interests, I enjoy creative design and digital media production. I have skills in Canva, poster design, graphic editing and video editing. I am interested in combining technology with creativity to produce visually engaging digital content and practical solutions.',
  ],
  languages: ['Kannada', 'English'],
  objectives: '',
  interests: ['Cloud Computing', 'Internet of Things', 'Embedded Systems', 'Home Automation', 'Python Programming', 'Cybersecurity', 'Graphic Design', 'Video Editing', 'Digital Content Creation', 'Automation'],
  expertise: '',
  email: 'manojshetty21022001@gmail.com',
  github: 'https://github.com/manojshetty21022001',
  repositories: [
    { name: 'Devops', url: 'https://github.com/manojshetty21022001/Devops' },
    { name: 'manojshetty21022001.github.io', url: 'https://github.com/manojshetty21022001/manojshetty21022001.github.io' },
  ],
  linkedin: 'https://www.linkedin.com/in/manojshetty2001/',
  location: 'Kundapura, Udupi, Karnataka, India',
  resume: '',
  available: false,
  socials: [] as { label: string; url: string }[],
  education: [
    { institution: 'Mangalore Institute of Technology and Engineering (MITE), Moodbidri', qualification: 'Bachelor of Engineering (B.E.)', specialisation: 'Electronics & Communication Engineering', duration: '2019–2023', score: 'CGPA 7.05' },
    { institution: 'RN Shetty PU College, Kundapura', qualification: 'Senior Secondary Education (12th Standard)', duration: '2017–2019', score: '74.83%' },
    { institution: 'Government High School, Basrur', qualification: 'Secondary School Leaving Certificate (SSLC)', duration: '2016–2017', score: '83.68%' },
    { institution: 'Shri Sharada English Medium Higher Primary School, Basrur', qualification: 'Primary and Higher Primary Education', classes: '1st Standard to 8th Standard', location: 'Basrur, Kundapura, Karnataka, India' },
  ] as Education[],
  certifications: [
    { name: 'Programming for Everybody (Getting Started with Python)', issuer: 'Coursera', date: 'January 2024', category: 'Programming' },
    { name: 'Foundations of Cybersecurity', issuer: 'Google', platform: 'Coursera', date: 'December 2023', category: 'Cybersecurity' },
    { name: 'Introduction to Cyber Security', issuer: 'Simplilearn', date: 'October 2023', category: 'Cybersecurity' },
    { name: 'VSD – Circuit Design & SPICE Simulations – Part 1', issuer: 'Udemy', date: 'September 2022', category: 'Electronics and Circuit Design' },
    { name: 'Importance of Technical Writing in Outcome-Based Education (OBE)', issuer: 'ISTE-MITE', date: 'May 2022', category: 'Technical Communication', type: 'Workshop' },
    { name: 'Matrix Algebra for Engineers', issuer: 'The Hong Kong University of Science and Technology', platform: 'Coursera', date: 'April 2021', category: 'Engineering Mathematics' },
  ] as Certification[],
  skills: [
    { category: 'Programming and HDL', topics: ['C', 'Python', 'Verilog HDL'], details: 'Programming and hardware description languages.' },
    { category: 'Web Technologies', topics: ['HTML'], details: 'Web markup fundamentals.' },
    { category: 'Embedded Systems and IoT', topics: ['Arduino', 'Arduino IDE', 'Microcontrollers', 'Systems-on-Chip', 'Sensors and Actuators', 'Sensor Integration', 'Internet of Things', 'Embedded Systems', 'TWI', 'SPI', 'UART', 'Real-Time Web Server Fundamentals'], details: 'Embedded monitoring, device integration and communication protocols.' },
    { category: 'Home Automation and Networking', topics: ['Home Automation Systems', 'Smart Home Devices', 'Device Testing', 'Wi-Fi-Based Networks', 'Device Connectivity'], details: 'Practical exposure to connected home devices.' },
    { category: 'Engineering and Research', topics: ['Fuel Cell Technology', 'Flow Field Plate Design', 'Engineering Research', 'Technical Documentation', 'Environmental Monitoring', 'Agricultural Monitoring'], details: 'Fuel cell research and environmental monitoring projects.' },
    { category: 'Development and Engineering Tools', topics: ['GitHub', 'PyCharm', 'Keil', 'GNU Octave'], details: 'Version control, development and engineering tools.' },
    { category: 'Productivity Tools', topics: ['Microsoft Word', 'Microsoft PowerPoint', 'Microsoft Excel'], details: 'Documentation, presentations and spreadsheets.' },
    { category: 'Cybersecurity', topics: ['Cybersecurity Fundamentals', 'Foundational Cybersecurity Concepts'], details: 'Foundational coursework in cybersecurity.' },
    { category: 'Cloud Computing', topics: [], details: 'Current learning interest.' },
    { category: 'Creative Design & Digital Media', topics: ['Canva', 'Graphic Design', 'Poster Design', 'Poster Editing', 'Social Media Design', 'Digital Content Creation', 'Video Editing', 'Visual Storytelling'], details: 'Promotional posters, Instagram posts, YouTube thumbnails and short-form video, with attention to typography and visual composition.' },
  ] as Skill[],
  internships: [
    { organisation: 'Confio Technologies Private Limited', role: 'Junior Installation Engineering', duration: 'December 2024 – February 2025', visual: 'home', details: ['Gained practical exposure to home automation systems and connected devices.', 'Participated in testing and production activities for home automation devices.', 'Developed an understanding of Wi-Fi-based home automation networks.', 'Gained familiarity with smart home technologies and device connectivity.'], skills: ['Home Automation', 'Smart Home Devices', 'Device Testing', 'Wi-Fi Networking', 'Device Connectivity'] },
    { organisation: 'DLithe Consultancy Services Pvt. Ltd.', role: 'Internet of Things (IoT) Intern', duration: 'February 2023 – March 2023', visual: 'embedded', details: ['Worked with microcontrollers, Systems-on-Chip, sensors and actuators.', 'Gained practical exposure to real-time web server development for IoT applications.', 'Developed an understanding of TWI, SPI and UART.', 'Gained familiarity with GitHub and version control workflows.', 'Worked on an IoT-based agricultural monitoring project.'], skills: ['Internet of Things', 'Embedded Systems', 'Microcontrollers', 'Sensors and Actuators', 'TWI', 'SPI', 'UART', 'GitHub'] },
  ] as const,
  publications,
  projects: [
    {
      title: 'Design of an Efficient Flow Field Pattern for Fuel Cell',
      description: 'Engineering research on flow field plate design for fuel cells, focusing on reactant distribution, water removal and electron collection.',
      category: 'Engineering Research and Design',
      status: 'Final-year engineering project',
      visual: 'fuel',
      engineering: true,
      technologies: ['Proton Exchange Membrane fuel cells', 'Flow field plate design', 'Engineering research'],
      problem: 'Uneven reactant distribution, water accumulation and channel blockage are design considerations for fuel cell flow fields.',
      solution: 'The team explored flow field design considerations relating to reactant distribution and water management.',
      features: ['Reactant distribution', 'Water management', 'Technical documentation', 'Team collaboration'],
      architecture: [],
      facts: [
        { label: 'Duration', value: 'September 2022 – May 2023' },
        { label: 'Institution', value: 'Mangalore Institute of Technology and Engineering' },
        { label: 'Team', value: '4 members' },
        { label: 'Sponsor', value: recognition.organisation },
        { label: 'Programme', value: recognition.programme },
        { label: 'Project reference', value: recognition.reference },
      ],
      sections: [
        { title: 'Objectives', items: ['Study fuel cell flow field design.', 'Explore efficient reactant distribution.', 'Address water management challenges.', 'Investigate flow field plate design considerations.'] },
        { title: 'Recognition and publication', items: ['Sponsored by KSCST under the 46th Series of Student Project Programme.', 'Associated research paper published in IJISRT in March 2023.'] },
      ],
    },
    {
      title: 'IoT-Based Agricultural Monitoring System',
      description: 'A concept for collecting and analysing agricultural information to support resource allocation and understanding of crop conditions.',
      category: 'Internet of Things and Embedded Systems',
      status: 'Agricultural monitoring concept',
      visual: 'agriculture',
      engineering: true,
      technologies: ['Internet of Things', 'Embedded systems', 'Data collection', 'Environmental monitoring', 'Agricultural technology'],
      problem: 'Agricultural monitoring benefits from access to information about environmental conditions and agricultural activities.',
      solution: 'The project explored an IoT-based monitoring concept to collect and analyse agricultural information.',
      features: [],
      architecture: [],
      facts: [
        { label: 'Duration', value: 'February 2023 – March 2023' },
        { label: 'Associated organisation', value: 'DLithe' },
      ],
      sections: [{ title: 'Potential applications', items: ['Precision farming', 'Agricultural monitoring', 'Crop management', 'Resource allocation', 'Environmental monitoring', 'Yield forecasting', 'Data-driven agricultural decisions'] }],
    },
    {
      title: 'Determining Water Quality Using Arduino-Based Sensors',
      description: 'An Arduino-based system that integrates four sensors and processes their inputs to provide digital water quality readings.',
      category: 'Embedded Systems and Environmental Monitoring',
      status: 'Environmental monitoring',
      visual: 'water',
      engineering: true,
      technologies: ['Arduino', 'Arduino IDE', 'Microcontrollers', 'Sensor integration', 'Embedded systems', 'Environmental monitoring'],
      problem: 'Water quality assessment involves monitoring several distinct physical and chemical parameters.',
      solution: 'The system integrates four sensors with an Arduino microcontroller and processes analog inputs into digital monitoring output.',
      features: ['Multi-sensor water quality monitoring', 'Arduino-based data processing', 'Analog sensor input processing', 'Digital output', 'Environmental monitoring applications'],
      architecture: [],
      facts: [
        { label: 'Duration', value: 'April 2022 – July 2022' },
        { label: 'Institution', value: 'Mangalore Institute of Technology and Engineering' },
      ],
      sections: [{ title: 'Sensors used', items: ['pH sensor measures water acidity or alkalinity.', 'Turbidity sensor measures water clarity and suspended particles.', 'TDS sensor measures total dissolved solids.', 'Temperature sensor monitors water temperature.'] }],
    },
  ] as Project[],
}
