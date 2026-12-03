 
# CampusHub – Campus Marketplace & Student Community Platform

<p align="center">

**A centralized marketplace and community platform designed exclusively for students.**

Buy, sell, discover, and connect with your campus community through one platform.

</p>

---

## About the Project

CampusHub is a web-based campus marketplace and student community platform that enables students to buy and sell products, communicate with other students, and participate in campus discussions.

Students often rely on multiple WhatsApp groups, social media platforms, and informal networks to purchase or sell second-hand items. This makes it difficult to discover relevant listings, communicate with sellers, and manage transactions efficiently.

CampusHub addresses this problem by bringing these activities together into a single platform.

Users can create product listings, browse available items, search and filter products, interact with sellers through real-time messaging, manage their profiles, and share updates with the campus community.

The platform focuses on creating a convenient, organized, and interactive digital ecosystem for students.

## Key Features

### 1. Student Marketplace
- Browse products listed by other students.
- Create product listings with images and descriptions.
- Search products using titles and descriptions.
- Filter listings by category and availability status.
- View detailed product information, including price, condition, age, and seller details.
- Mark products as sold or available.
- Delete existing listings.
- Pagination for browsing product listings.

### 2. Product Management
- Add products with title, description, price, category, and condition.
- Upload product images in JPG, PNG, and WebP formats.
- Image size validation (maximum 2 MB).
- Preview images before submitting listings.
- Manage personal product listings.
- Update product availability status.

### 3. Real-Time Messaging
- Communicate directly with buyers and sellers.
- Real-time message updates using Socket.IO.
- Typing indicators to improve communication.
- Conversation history.
- Unread message notifications.
- Product-specific conversations.
- Automatic message updates without manually refreshing the page.

### 4. Campus Community
- Create and publish community posts.
- View posts shared by other students.
- Comment on posts.
- Delete your own posts.
- Real-time updates when new posts or comments are created.

### 5. User Profiles
- Individual user profile pages.
- Display user information and biography.
- Edit profile details.
- View products listed by individual users.
- Manage personal listings directly from the profile.

### 6. Authentication and Security
- User registration and login.
- Protected routes for authenticated users.
- Authentication-aware navigation.
- Persistent login support through the application's authentication context.
- Automatic handling of expired authentication tokens.

### 7. Responsive User Interface
- Modern and clean interface.
- Consistent design system and reusable components.
- Responsive layouts for different screen sizes.
- Interactive product cards.
- Loading indicators and error handling.
- Intuitive navigation.

---

## Technology Stack

### Frontend
| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive layouts |
| React Router DOM | Client-side routing |
| Socket.IO Client | Real-time communication |
| Vite | Frontend development and build tooling |

### Backend and Infrastructure

The frontend communicates with a backend API for authentication, product management, profiles, community posts, comments, and messaging.

Socket.IO is used for real-time application events.

*Add your actual backend framework, database, image-storage solution, and hosting provider here once documented.*

---

## Application Modules

| Module | Functionality |
|---|---|
| Authentication | Registration, login, session management |
| Marketplace | Product discovery and filtering |
| Product Management | Create, update, and delete listings |
| Product Details | Detailed product information |
| Messaging | Real-time buyer-seller communication |
| Community | Posts, comments, and discussions |
| User Profiles | Profile management and personal listings |
| Navigation | Application-wide navigation |

---

## Project Structure

```text
CampusHub/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   ├── ProductForm.jsx
│   │   │   ├── ProductImage.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── Spinner.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Marketplace.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── Community.jsx
│   │   │   ├── Chat.jsx
│   │   │   ├── ChatThread.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── UserPage.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── hooks/
│   │   │   └── useSocketEvent.js
│   │   │
│   │   ├── utils/
│   │   │   ├── api.js
│   │   │   ├── format.js
│   │   │   ├── token.js
│   │   │   └── ui.js
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── socket.js
│   │   └── index.css
│   │
│   └── package.json
│
└── README.md
```

*The structure above describes the frontend organization. Adjust folder names to match the actual repository.*

---

## Getting Started

Follow these instructions to run the frontend locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- A running CampusHub backend API

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/CampusHub.git
```

### 2. Navigate to the Frontend Directory

```bash
cd CampusHub
```

If your frontend is inside a separate folder:

```bash
cd frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the frontend root directory.

```env
VITE_API_URL=http://localhost:5000
```

Replace the URL with your actual backend API address.

The frontend uses `VITE_API_URL` for its API and Socket.IO connection configuration.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal to access CampusHub.

*The exact backend port, environment variables, and npm scripts should match your actual configuration.*

---

## Application Workflow

1. A student registers or logs into CampusHub.
2. The student explores available marketplace listings.
3. Products can be searched and filtered by category or availability.
4. A student can create a listing by providing product details and an image.
5. Interested buyers can open the product details page.
6. Buyers can initiate a conversation with the seller.
7. Both users can communicate through real-time messaging.
8. Students can also participate in community discussions through posts and comments.
9. Users can manage their profiles and personal listings.

---

## Real-Time Functionality

CampusHub integrates Socket.IO to support real-time interactions.

The application listens for events such as:

- `message:new` – New message notifications.
- `typing` – Typing indicators.
- `post:created` – New community posts.
- `post:deleted` – Deleted community posts.
- `post:commented` – New comments.
- `product:changed` – Product listing updates.

These events help keep the interface synchronized across connected users.

---

## Future Enhancements

Potential improvements for future versions include:

- College email verification.
- Advanced product recommendation system.
- Product ratings and seller reviews.
- Wishlist and saved products.
- Advanced marketplace sorting.
- Report and moderation functionality.
- Image optimization and cloud storage.
- Push notifications.
- Advanced user analytics.
- Improved mobile experience.

---

## Learning Outcomes

Developing CampusHub provides practical experience in:

- Building component-based applications using React.
- Managing application state and reusable components.
- Implementing client-side routing.
- Integrating frontend applications with REST APIs.
- Implementing real-time communication using Socket.IO.
- Handling authentication and protected routes.
- Implementing CRUD operations.
- Designing responsive interfaces.
- Managing asynchronous requests and application errors.
- Structuring a full-stack web application.

---

## Contributing

Contributions, suggestions, and feature improvements are welcome.

1. Fork the repository.
2. Create a new feature branch.
3. Commit your changes.
4. Push the branch.
5. Open a Pull Request.

---

## Author

**Vinayak Bhat**

B.Tech – Computer Engineering (Data Science)

J.C. Bose University of Science and Technology, YMCA, Faridabad

---

## License

This project is available for educational and portfolio purposes. Add an appropriate open-source license if you intend to permit reuse and redistribution.

---

<p align="center">

**CampusHub – Bringing Your Campus Community Together.**

</p>
