# PRODUCT ASSUMPTIONS — Campusmate (Tech Sprint 2.0)

## Team Details

- **Prashant** (`@prashant56sp20301493-hub`) — Repository Owner
- **Nagaraj M Pai** (`@NagarajPai21`) — Collaborator
- **Kavan** (`@Kavan111`) — Collaborator
- **Institution:** Sahyadri College of Engineering and Management
- **Project:** Campusmate

---

## 1. Product Idea

Campusmate is an intelligent campus assistance platform designed to simplify the everyday college experience. It combines academic resources, campus navigation, faculty availability, announcements, student assistance and AI-powered support into a single responsive web application.

## 2. Problem Statement

- Academic resources and announcements are scattered across multiple platforms.
- Students and visitors face difficulties locating classrooms, laboratories and departments.
- Students may visit faculty cabins without knowing their availability.
- Hostel students and day scholars lack an organized peer assistance platform.
- Lost belongings are difficult to report and recover through informal communication channels.

## 3. Target Users

- **Hostel Students:** Academic resources, announcements and peer assistance.
- **Day Scholars:** Academic updates, reminders, weather and campus information.
- **New Students and Visitors:** Campus maps, classroom and laboratory locations.
- **Faculty and Staff:** Availability management and campus information.
- **Administrators:** User management, announcements and authorized administrative operations.

## 4. Main Use Case

1. The student registers or logs in using Firebase Authentication.
2. The application displays a role-based dashboard.
3. The student accesses academic resources, announcements and reminders.
4. The student searches for classrooms, laboratories or faculty members.
5. Campusmate provides navigation guidance and available faculty information.
6. The student uses the AI assistant for additional campus-related enquiries.
7. Supported user activities are stored and synchronized through Firebase Realtime Database.

## 5. Core Features

- **Authentication:** Email/password login, Google Sign-In and password recovery.
- **Role-Based Access:** Student, Faculty and Administrator roles.
- **Academic Resources:** Search, bookmarks and supported document previews.
- **Announcements and Reminders:** Centralized academic updates and personal reminders.
- **Lost and Found:** Reporting and discovering lost belongings.
- **Campus Navigation:** Six mapped floors, 98 rooms, 40 laboratories and 33 approved campus images.
- **Faculty Directory:** 156 faculty records with supported availability updates.
- **Student Assistance:** Voluntary coordination between hostel students and day scholars.
- **My Academics:** Redirect to the official InPulse portal.
- **Live Weather:** Open-Meteo REST API integration.
- **AI Campus Assistant:** Google Gemini and LangChain integration.
- **Notifications and Settings:** Supported user preferences and notifications.
- **Responsive Design:** Mobile, tablet and desktop compatibility.

## 6. Assumptions About Users

- Users have access to internet-enabled devices and valid email accounts.
- Users provide accurate information and use the platform responsibly.
- Faculty members update their availability when necessary.
- Students are willing to participate in voluntary peer assistance.
- Campus navigation depends on available and verified campus information.
- AI-generated responses may require confirmation through official sources.
- External services remain available within their respective usage limits.

## 7. MVP Scope

- Firebase Authentication and Realtime Database.
- CRUD operations and real-time synchronization.
- Role-based access control and database security rules.
- Indoor and outdoor campus navigation.
- Academic resources and student assistance modules.
- Faculty directory and availability management.
- Open-Meteo REST API integration.
- Gemini and LangChain integration.
- React Context for shared application state.
- Responsive user interface, design system and wireframes.
- GitHub collaboration, automated testing and continuous integration.

## 8. Features Outside the MVP

- Direct access to official InPulse academic records.
- Storage of InPulse credentials.
- Real payments and commercial delivery services.
- Live indoor GPS tracking.
- Automatic faculty location tracking.
- Unverified physical distances and accessibility routes.
- Paid cloud infrastructure.
- Unauthorized publication of institutional assets.
- Native Android and iOS applications.
- Complete offline functionality.

## 9. Future Scope

- Official integration with institutional academic systems.
- Improved campus navigation and accessible routes.
- Faculty appointment scheduling.
- Faculty-verified academic resources.
- Progressive Web Application support.
- Advanced push notifications.
- Multilingual AI assistance.
- Improved AI knowledge grounding.
- Enhanced accessibility and security.
- Institutional deployment and scalability improvements.

## 10. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack web development |
| JavaScript and JSX | Application implementation |
| React Context | Shared state management |
| Firebase Authentication | User authentication |
| Firebase Realtime Database | Real-time data storage and CRUD |
| Firebase Security Rules | Database access control |
| Google Gemini | AI assistance |
| LangChain | Contextual AI integration |
| Open-Meteo | REST API and weather information |
| Git and GitHub | Version control and collaboration |
| GitHub Actions | Continuous integration |
| Excalidraw | Wireframe design |

## 11. Known Limitations

- Physical campus routes require continued real-world verification.
- Faculty availability depends on manual updates.
- AI responses may occasionally be inaccurate.
- External integrations require internet connectivity.
- Some manual authentication and live database tests require further confirmation.

## 12. Documentation Note

This document consolidates the team's product assumptions and design decisions retrospectively. It was not committed before initial development began. No development commits have been backdated or fabricated.

## Conclusion

Campusmate aims to provide a centralized, accessible and intelligent campus experience by combining essential academic services, campus information, student collaboration and modern web technologies.
