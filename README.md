# SaaS Chatbot - Frontend Admin Dashboard

Modern React-based admin dashboard for managing your multi-tenant AI chatbot platform.

## Features

- **Authentication System**: Login, Register, Forgot Password
- **Role-Based Access Control**:
  - SuperAdmin Dashboard (Platform Management)
  - Company Admin Dashboard (Bot Management)
- **SuperAdmin Features**:
  - Company Management (CRUD)
  - User Management
  - Subscription Plans
  - Billing & Invoices
- **Company Admin Features**:
  - Bot Management (CRUD)
  - Multi-Channel Configuration (Web, WhatsApp, Telegram, API)
  - Real-time Analytics with Charts
  - AI Usage Tracking
  - Support Ticket System
- **Embeddable Chat Widget**: Ready-to-use widget for client websites

## Tech Stack

- **Framework**: React 18.2.0
- **Build Tool**: Vite 5.0.8
- **Routing**: React Router DOM 6.20.0
- **State Management**: Zustand 4.4.7
- **Styling**: TailwindCSS 3.3.6
- **Forms**: React Hook Form 7.48.2
- **Charts**: Recharts 2.10.3
- **HTTP Client**: Axios 1.6.2
- **Notifications**: React Hot Toast 2.4.1

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- Backend API running on `http://localhost:5000` (or configure in `src/services/api.js`)

### Installation

```bash
# Install dependencies
npm install

# Install terser for production builds
npm install -D terser
```

### Development

```bash
# Start development server (http://localhost:3000)
npm run dev
```

### Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
frontend/
├── public/
│   └── widget.js              # Standalone embeddable chat widget
├── src/
│   ├── components/
│   │   ├── ui/                # Reusable UI components
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Table.jsx
│   │   │   └── Badge.jsx
│   │   ├── ChatWidget.jsx     # React chat widget component
│   │   └── ProtectedRoute.jsx # Auth guard component
│   ├── layouts/
│   │   ├── SuperAdminLayout.jsx
│   │   └── CompanyAdminLayout.jsx
│   ├── pages/
│   │   ├── auth/              # Authentication pages
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── ForgotPassword.jsx
│   │   ├── superadmin/        # SuperAdmin pages
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Companies.jsx
│   │   │   ├── Users.jsx
│   │   │   ├── Plans.jsx
│   │   │   └── Billing.jsx
│   │   ├── company/           # Company Admin pages
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Bots.jsx
│   │   │   ├── Channels.jsx
│   │   │   ├── Analytics.jsx
│   │   │   └── Support.jsx
│   │   └── NotFound.jsx
│   ├── routes/
│   │   └── index.jsx          # Route configuration
│   ├── services/              # API service layer
│   │   ├── api.js             # Axios instance with security
│   │   ├── authService.js
│   │   ├── companyService.js
│   │   ├── botService.js
│   │   ├── analyticsService.js
│   │   ├── userService.js
│   │   ├── planService.js
│   │   ├── billingService.js
│   │   └── supportService.js
│   ├── store/                 # Zustand state stores
│   │   ├── authStore.js       # Authentication state
│   │   └── appStore.js        # Global app state
│   ├── App.jsx                # Root component
│   ├── main.jsx               # Entry point
│   └── index.css              # Global styles
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## API Configuration

The frontend expects the backend API to be running. Configure the API base URL in:

**Development**: `vite.config.js` - Proxy settings (default: `http://localhost:5000`)

**Production**: Update `src/services/api.js`:
```javascript
const api = axios.create({
  baseURL: 'https://your-api-domain.com', // Change this
  // ...
});
```

## Authentication

### Login Flow

1. User enters email & password
2. POST `/api/auth/Login`
3. Receive JWT token & refresh token
4. Tokens stored in Zustand (persisted to localStorage)
5. Redirect based on role:
   - SuperAdmin → `/superadmin/dashboard`
   - CompanyAdmin → `/company/dashboard`

### Token Management

- **Access Token**: Sent in `Authorization: Bearer <token>` header
- **Refresh Token**: Automatically refreshed when access token expires
- **Security**: XSS protection via DOMPurify, CSRF headers, rate limiting

## Embeddable Chat Widget

### React Component

Import and use in your React app:

```jsx
import ChatWidget from './components/ChatWidget';

function App() {
  return (
    <>
      <YourApp />
      <ChatWidget botToken="your-bot-token" apiUrl="http://localhost:5000" />
    </>
  );
}
```

### Standalone Widget (Any Website)

Add this script to any HTML page:

```html
<!-- Add before closing </body> tag -->
<script
  src="http://localhost:3000/widget.js"
  data-bot-token="your-bot-token"
  data-api-url="http://localhost:5000"
></script>
```

Replace `your-bot-token` with actual bot token from the dashboard.

## Environment Variables

Create `.env` file in the frontend root:

```env
VITE_API_URL=http://localhost:5000
```

Access in code: `import.meta.env.VITE_API_URL`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Routing

### Public Routes
- `/login` - Login page
- `/register` - Registration page
- `/forgot-password` - Password reset

### SuperAdmin Routes (Protected)
- `/superadmin/dashboard` - Overview stats
- `/superadmin/companies` - Manage companies
- `/superadmin/users` - Manage all users
- `/superadmin/plans` - Subscription plans
- `/superadmin/billing` - Invoices & payments

### Company Admin Routes (Protected)
- `/company/dashboard` - Company overview
- `/company/bots` - Manage bots
- `/company/channels` - Configure channels
- `/company/analytics` - View analytics
- `/company/support` - Support tickets

## Styling

TailwindCSS is pre-configured with:
- **Primary Color**: Purple (`#9333ea`)
- **Font**: Inter, system fonts
- **Responsive**: Mobile-first breakpoints
- **Custom Components**: Pre-built UI library in `src/components/ui/`

## State Management

### Auth Store (`useAuthStore`)

```javascript
import useAuthStore from './store/authStore';

const { user, token, isAuthenticated, setAuth, logout } = useAuthStore();
```

### App Store (`useAppStore`)

```javascript
import useAppStore from './store/appStore';

const { sidebarOpen, toggleSidebar, currentCompany } = useAppStore();
```

## Security Features

- **XSS Protection**: All API responses sanitized with DOMPurify
- **CSRF Protection**: Custom headers for state-changing requests
- **Rate Limiting**: Client-side request throttling
- **JWT Validation**: Automatic token refresh
- **Protected Routes**: Role-based access control

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- **Code Splitting**: Implemented via React Router
- **Lazy Loading**: Dynamic imports for routes
- **Production Build**: Minified with Terser
- **Bundle Size**: ~685 KB (gzipped: ~199 KB)

## Troubleshooting

### Build Errors

If you encounter terser errors:
```bash
npm install -D terser
```

### API Connection Issues

1. Ensure backend is running on port 5000
2. Check CORS settings in backend
3. Verify API URL in `vite.config.js` proxy

### Authentication Issues

1. Clear localStorage: `localStorage.clear()`
2. Check JWT token format in backend
3. Verify `/api/auth/Login` endpoint response format

## Next Steps

1. ✅ Backend API is ready
2. ✅ Frontend is complete
3. Run `npm run dev` to start development
4. Test with backend running
5. Deploy to production

## Backend Integration

The frontend expects these API endpoints:

**Auth**: `/api/auth/Login`, `/api/auth/Register`, `/api/auth/RefreshToken`

**SuperAdmin**: `/api/superadmin/companies`, `/api/superadmin/users`, `/api/superadmin/plans`, `/api/superadmin/billing`

**Company**: `/api/company/bots`, `/api/company/analytics`, `/api/company/support`

**Public**: `/api/public/bot/chat` (for widget)

All endpoints are documented in the backend Swagger UI at `/swagger`.

## Production Deployment

1. Update API URLs in production config
2. Build: `npm run build`
3. Deploy `dist/` folder to CDN/hosting
4. Serve with HTTPS
5. Configure environment variables

## License

MIT

## Support

For issues or questions, contact your development team or create a support ticket in the dashboard.
