
<div align="center">

# WildGuard

### Wildlife Conservation & Awareness Platform

**Discover. Learn. Participate. Protect.**

An interactive wildlife conservation platform combining environmental awareness, personalized learning, data visualization and digital conservation participation.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_WildGuard-2E7D32?style=for-the-badge&logo=githubpages&logoColor=white)](https://tirthp-dev.github.io/WildGuard/)


[Features](#key-features) |
[Technical Highlights](#technical-highlights) |
[Screenshots](#application-showcase) |
[Architecture](#system-architecture) |
[Getting Started](#getting-started)

</div>

---


<div align="center">
  <img src="docs/screenshots/homepage.png" alt="WildGuard Homepage" width="100%">
  <p><em>WildGuard — Wildlife Conservation & Awareness Platform</em></p>
</div>

---


## About WildGuard

WildGuard is an interactive educational platform designed to promote wildlife conservation, endangered species awareness, environmental sustainability and responsible wildlife protection.

The platform combines educational content with interactive learning, personalized dashboards, conservation event management, contribution analytics and volunteer participation.

Developed using HTML5, CSS3 and Vanilla JavaScript, WildGuard demonstrates modular software architecture, dynamic interface rendering, client-side data management and responsive web development without relying on frontend frameworks.

## Project at a Glance

| Feature | Details |
|---|---|
| Web Pages | 12 |
| Wildlife Quiz Bank | 50 Questions |
| Interactive Wildlife Gallery | 11 Images |
| Species Explorer | 9 Species Profiles |
| Learning Achievements | 8 Badges |
| Conservation Donation Categories | 6 |
| Payment Method Demonstrations | 7 |
| Document Generation | PDF |
| Calendar Integration | iCalendar (.ics) |
| Architecture | Modular JavaScript |
| Data Persistence | Local Storage |

## Technical Highlights

### Dynamic PDF Receipt Generation

A client-side document generation system that creates personalized donation receipts using jsPDF.

- Generates PDF documents dynamically from transaction data.
- Includes unique transaction identifiers and contribution details.
- Supports downloading and printing receipts.
- Integrates directly with donation history.
- Generates documents entirely within the browser.

**Technical implementation:** jsPDF, dynamic data binding and client-side document generation.


<div align="center">
  <img src="docs/screenshots/pdf-receipt.png" alt="Dynamically Generated WildGuard PDF Donation Receipt" width="55%">
  <p><em>Dynamic PDF receipt generated directly within the browser.</em></p>
</div>


### Add to Calendar Integration

An event management feature that generates calendar-compatible files directly from registered conservation events.

- Dynamically generates `.ics` calendar files.
- Includes event titles, schedules, locations and descriptions.
- Implements standardized iCalendar formatting.
- Supports importing events into compatible calendar applications.
- Integrates with personalized event registrations.
- Operates without an external calendar API.

**Technical implementation:** iCalendar format, Blob API, URL API and JavaScript date-time processing.


<div align="center">
  <img src="docs/screenshots/calendar-integration.png" alt="WildGuard Event Registration and Add to Calendar Integration" width="45%">
  <p><em>Calendar-compatible event integration through dynamically generated .ics files.</em></p>
</div>


### Personalized Analytics Dashboard

A centralized dashboard that combines learning progress, conservation contributions, event participation and species exploration.

- Interactive performance visualizations.
- Personalized statistics and activity history.
- Achievement and milestone tracking.
- Category-wise and monthly contribution analysis.
- Account-specific data organization.

**Technical implementation:** Dynamic DOM rendering, data aggregation, JavaScript modules and browser storage.

## Key Features

### Interactive Homepage

- Wildlife background video.
- Interactive 11-image wildlife gallery.
- Full-screen image lightbox.
- Dynamic news carousel.
- Animated conservation statistics.
- Scroll progress indicator.
- Responsive navigation.
- Quick access to volunteering opportunities.

### Advanced Wildlife Quiz

- 50-question wildlife knowledge bank.
- Easy, Medium, Hard and Mixed difficulty levels.
- Randomized question selection.
- Difficulty-based question timers.
- Individual question navigation.
- Automatic submission when all questions are locked.
- Detailed answer review.
- Score and accuracy calculation.
- Persistent quiz history.

### Learning Analytics and Achievements

- Quiz performance visualization.
- Best and average score tracking.
- Accuracy and difficulty analysis.
- Eight achievement badges.
- Personalized learning statistics.
- Learning progress tracking.

### Endangered Species Explorer

- Interactive species profiles.
- Dynamic search functionality.
- Category and conservation status filters.
- Habitat and geographical region filters.
- Multiple sorting options.
- Detailed species information.
- Related species recommendations.
- Personal favourites collection.
- Recently viewed species.
- Exploration statistics.

### Member Account and Dashboard

- Member registration and login demonstrations.
- Form validation and password strength indicators.
- Client-side session management.
- Personalized member profiles.
- Account-specific activity storage.
- Integrated learning and conservation statistics.
- Dashboard navigation and quick-access controls.

### Donation Management

- Six wildlife conservation donation categories.
- Seven demonstration payment methods.
- Donation form validation.
- Transaction identifier generation.
- Searchable donation history.
- Transaction filtering and sorting.
- Dynamic PDF receipt generation.
- Downloadable and printable receipts.

### Contribution Analytics

- Total contribution statistics.
- Highest and average donation tracking.
- Contribution growth visualization.
- Category-wise contribution breakdown.
- Monthly contribution analysis.
- Conservation milestones.
- Personalized contribution history.

### Conservation Event Management

- Interactive conservation event listings.
- Event search, filtering and sorting.
- Event status indicators.
- Event countdown timers.
- Event registration and cancellation.
- Local seat availability tracking.
- Personalized registration history.
- Add to Calendar integration.

### Volunteer Management

- Volunteer application interface.
- Conservation role selection.
- Application validation.
- Unique application identifiers.
- Application review workflow.
- Application status tracking.
- Duplicate active application prevention.
- Application withdrawal.
- Member dashboard integration.

### Wildlife Conservation and Safety

- Wildlife conservation awareness.
- Animal rescue and rehabilitation information.
- Endangered species education.
- Environmental threat awareness.
- Wildlife safety guidelines.
- Responsible wildlife interaction guidance.
- Educational conservation resources.


## Application Showcase

Explore the major interfaces and interactive features of WildGuard.

### Interactive Wildlife Experience

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/wildlife-gallery.png" alt="Interactive Wildlife Gallery" width="100%">
      <br>
      <strong>Interactive Wildlife Gallery</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/species-explorer.png" alt="Endangered Species Explorer" width="100%">
      <br>
      <strong>Endangered Species Explorer</strong>
    </td>
  </tr>
</table>

### Wildlife Learning and Assessment

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/quiz-interface.png" alt="Advanced Wildlife Quiz Interface" width="100%">
      <br>
      <strong>Advanced Wildlife Quiz</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/quiz-results.png" alt="Quiz Results and Answer Review" width="100%">
      <br>
      <strong>Quiz Results and Answer Review</strong>
    </td>
  </tr>
</table>

### Personalized Member Experience

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/member-dashboard.png" alt="Personalized Member Dashboard" width="100%">
      <br>
      <strong>Personalized Member Dashboard</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/achievements.png" alt="Learning Achievements and Badges" width="100%">
      <br>
      <strong>Learning Achievements and Badges</strong>
    </td>
  </tr>
</table>

### Conservation Participation and Analytics

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/donation-analytics.png" alt="Conservation Contribution Analytics" width="100%">
      <br>
      <strong>Conservation Contribution Analytics</strong>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/volunteer-tracking.png" alt="Volunteer Application Tracking" width="100%">
      <br>
      <strong>Volunteer Application Tracking</strong>
    </td>
  </tr>
</table>

### Detailed Species Exploration

<div align="center">
  <img src="docs/screenshots/species-profile.png" alt="Detailed Wildlife Species Profile" width="85%">
  <p><em>Detailed species profiles featuring habitat, diet, threats and conservation information.</em></p>
</div>

---


## Technology Stack

| Technology | Application |
|---|---|
| HTML5 | Semantic webpage structure |
| CSS3 | Responsive layouts, styling and animations |
| Vanilla JavaScript | Application logic and interactivity |
| ES6 Modules | Modular software architecture |
| DOM API | Dynamic interface rendering |
| Local Storage API | Client-side data persistence |
| Intersection Observer API | Scroll-based interactions |
| Blob API | Dynamic file generation |
| URL API | Downloadable file URLs |
| jsPDF | Dynamic PDF receipt generation |
| iCalendar Format | Calendar-compatible event files |
| Git | Version control |
| GitHub | Source code management |
| Visual Studio Code | Development environment |
| Live Server | Local development server |

## System Architecture

WildGuard follows a modular client-side architecture that separates presentation, application logic, data management and persistent storage.

```mermaid
flowchart TD
    A[User Interface] --> B[HTML and CSS]
    B --> C[JavaScript Entry Points]
    C --> D[Feature Modules]
    D --> E[Data Modules]
    D --> F[Validation and Session Management]
    D --> G[Storage Modules]
    G --> H[Browser Local Storage]
    D --> I[Analytics Dashboard]
    D --> J[PDF Generation]
    D --> K[Calendar Integration]
```

### Architectural Principles

- Separation of concerns.
- Reusable JavaScript modules.
- Centralized feature-specific data.
- Independent validation and storage modules.
- Dynamic interface rendering.
- Account-specific data organization.
- Progressive interface enhancements.
- Maintainable project structure.

## Project Structure

```text
WildGuard/
|
|-- assets/
|   |-- css/
|   |-- js/
|   |   |-- data/
|   |   |-- modules/
|   |   |-- main.js
|   |   |-- dashboard.js
|   |   |-- auth-forms.js
|   |   |-- donation.js
|   |   `-- microproject_quiz.js
|   |
|   |-- images/
|   |   `-- gallery/
|   |
|   `-- videos/
|
|-- docs/
|   |-- screenshots/
|   |   `-- 12 application screenshots
|   `-- MEDIA_NOTES.md
|
|-- index.html
|-- microproject_conservation.html
|-- microproject_dashboard.html
|-- microproject_ebook.html
|-- microproject_event.html
|-- microproject_guidelines.html
|-- microproject_login.html
|-- microproject_quiz.html
|-- microproject_register.html
|-- microproject_signup.html
|-- microproject_urgent.html
|-- mocroproject_donation.html
|-- favicon.svg
|-- .gitignore
`-- README.md
```

## Getting Started

### Prerequisites

- Modern web browser
- Git
- Visual Studio Code
- Live Server extension

### Installation

Clone the repository:

```bash
git clone https://github.com/tirthp-dev/WildGuard.git
```

Navigate to the project directory:

```bash
cd WildGuard
```

Open the project in Visual Studio Code:

```bash
code .
```

### Running the Application

1. Install the Live Server extension in Visual Studio Code.
2. Open `index.html`.
3. Right-click inside the file.
4. Select **Open with Live Server**.
5. Explore WildGuard in your browser.

No npm installation, frontend framework or backend server is required.

A local HTTP server is recommended for JavaScript ES6 module support. Internet access may be required for externally hosted resources.

## Performance and Accessibility

WildGuard incorporates modern frontend development practices, including:

- Lazy loading of applicable images.
- Asynchronous image decoding.
- Video metadata preloading.
- Responsive layouts.
- Locally hosted homepage media.
- Keyboard-accessible navigation.
- Accessible lightbox interactions.
- Reduced-motion support.
- Semantic HTML elements.
- Dynamic status announcements.
- Search engine metadata.

## Testing and Quality Assurance

WildGuard was developed through incremental implementation, browser-based testing and feature integration checks.

### Selected Feature-Level Test Results

| Feature Audit | Passed | Total |
|---|---:|---:|
| Dashboard Navigation | 30 | 30 |
| Event Registration | 50 | 50 |
| Volunteer and Dashboard Integration | 66 | 66 |
| Advanced Species Explorer | 65 | 65 |
| Species Personalization | 78 | 78 |
| Safety Guidelines and Media Audit | 90 | 90 |

These are selected successful development-stage browser console audits, rather than a comprehensive test-suite result.

### Testing Coverage

- Feature functionality and integration.
- Form validation and user interactions.
- Browser storage and data persistence.
- Quiz scoring and timer functionality.
- PDF document generation.
- Calendar file generation.
- Dashboard statistics and personalization.
- Event and volunteer management workflows.
- Responsive interface behavior.

## Project Scope

WildGuard is an educational frontend application demonstrating interactive software features through browser-based data management.

Account authentication, payments, event registrations and volunteer review workflows are demonstrations rather than live production services. No backend database, secure credential verification or real payment processing is implemented.

Generated receipts are demonstration documents. Users should use sample information rather than real credentials, financial details or sensitive personal data.

## Future Enhancements

- REST API and backend integration.
- Secure authentication and authorization.
- Database integration.
- Cloud-based data synchronization.
- Administrative management dashboard.
- Automated testing and CI/CD pipelines.
- AI-powered wildlife species identification.
- Integration with verified conservation datasets.

## Media Credits

WildGuard draws inspiration from wildlife conservation initiatives, including Vantara.

Third-party media sources include Vantara, the U.S. Fish and Wildlife Service, Wikimedia Commons and other referenced resources.

Third-party photographs, videos and other media remain the property of their respective owners. Applicable licensing and redistribution permissions must be verified.

For additional information, see [Media Documentation](docs/MEDIA_NOTES.md).

## Disclaimer

WildGuard is an independent educational project and is not officially affiliated with Vantara, government agencies or wildlife conservation organizations.

## Developer

**Tirth Prajapati**

B.Tech Information Technology Undergraduate  
Shah and Anchor Kutchhi Engineering College, Mumbai

[GitHub Profile](https://github.com/tirthp-dev)

---

<div align="center">

### Discover. Learn. Conserve.

**WildGuard - Technology for Wildlife Awareness**

</div>
