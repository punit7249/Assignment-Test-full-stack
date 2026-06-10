const forms = [
  {
    title: "Job Application Form",
    description: "Collect candidate details for product engineering roles.",
    slug: "job-application-demo",
    fields: [
      { label: "Name", name: "name", type: "text", required: true, placeholder: "Ananya Sharma" },
      { label: "Email", name: "email", type: "text", required: true, placeholder: "you@example.com" },
      { label: "Experience", name: "experience", type: "number", required: true, placeholder: "3" },
      {
        label: "Skills",
        name: "skills",
        type: "select",
        required: true,
        multiple: true,
        options: ["React", "Node", "MongoDB", "TypeScript", "Express"],
      },
      {
        label: "Preferred Role",
        name: "preferredRole",
        type: "select",
        required: true,
        options: ["Frontend Developer", "Backend Developer", "Full Stack Developer"],
      },
    ],
    responses: [
      {
        name: "Ananya Sharma",
        email: "ananya@example.com",
        experience: 4,
        skills: ["React", "TypeScript", "Node"],
        preferredRole: "Full Stack Developer",
      },
      {
        name: "Rohan Mehta",
        email: "rohan@example.com",
        experience: 2,
        skills: ["React", "MongoDB"],
        preferredRole: "Frontend Developer",
      },
    ],
  },
  {
    title: "Event Registration Form",
    description: "Register attendees for a multi-day developer summit.",
    slug: "event-registration-demo",
    fields: [
      { label: "Full Name", name: "fullName", type: "text", required: true },
      { label: "Contact Number", name: "contactNumber", type: "text", required: true },
      {
        label: "Ticket Type",
        name: "ticketType",
        type: "select",
        required: true,
        options: ["Standard", "VIP", "Student"],
      },
      { label: "Number of Tickets", name: "numberOfTickets", type: "number", required: true },
      {
        label: "Attending Days",
        name: "attendingDays",
        type: "select",
        required: true,
        multiple: true,
        options: ["Day 1", "Day 2", "Day 3"],
      },
    ],
    responses: [
      {
        fullName: "Priya Nair",
        contactNumber: "9876543210",
        ticketType: "VIP",
        numberOfTickets: 2,
        attendingDays: ["Day 1", "Day 2"],
      },
      {
        fullName: "Aditya Rao",
        contactNumber: "9123456780",
        ticketType: "Student",
        numberOfTickets: 1,
        attendingDays: ["Day 3"],
      },
    ],
  },
  {
    title: "Customer Feedback Form",
    description: "Measure satisfaction after service interactions.",
    slug: "customer-feedback-demo",
    fields: [
      { label: "Customer Name", name: "customerName", type: "text", required: true },
      { label: "Rating", name: "rating", type: "number", required: true, placeholder: "1-5" },
      {
        label: "Service Used",
        name: "serviceUsed",
        type: "select",
        required: true,
        options: ["Consulting", "Support", "Implementation", "Training"],
      },
      { label: "Feedback", name: "feedback", type: "text", required: true },
      {
        label: "Would Recommend",
        name: "wouldRecommend",
        type: "select",
        required: true,
        options: ["Yes", "No"],
      },
    ],
    responses: [
      {
        customerName: "Meera Iyer",
        rating: 5,
        serviceUsed: "Implementation",
        feedback: "Smooth onboarding and clear communication.",
        wouldRecommend: "Yes",
      },
      {
        customerName: "Kabir Khan",
        rating: 3,
        serviceUsed: "Support",
        feedback: "Helpful team, but response time can improve.",
        wouldRecommend: "Yes",
      },
    ],
  },
];

module.exports = forms;
