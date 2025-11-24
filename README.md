# Gen-Quotation

A comprehensive quotation generation SaaS application built with React, TypeScript, and Node.js.

## Features

- Create professional quotations with customizable templates
- Manage customer information
- Add product and service details
- Financial investment tracking
- Executive assignment
- PDF generation and template management
- Responsive design for all devices

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- React Router for navigation
- Axios for API requests
- PDF.js for PDF handling
- Fabric.js for canvas editing

### Backend
- Node.js with Express
- MongoDB with Mongoose
- RESTful API architecture
- Multer for file uploads
- Helmet for security
- CORS for cross-origin resource sharing

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB database
- npm or yarn package manager

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/karthikeyan-133/gen-quoatation.git
   ```

2. Install frontend dependencies:
   ```bash
   cd quotation-generator/frontend
   npm install
   ```

3. Install backend dependencies:
   ```bash
   cd ../backend
   npm install
   ```

4. Set up environment variables:
   - Copy `.env.example` to `.env` in both frontend and backend directories
   - Update the variables with your configuration

5. Start the development servers:
   ```bash
   # Start backend (from backend directory)
   npm run dev
   
   # Start frontend (from frontend directory)
   npm run dev
   ```

## Deployment

This application can be deployed to various platforms:

- Frontend: Vercel, Netlify, or any static hosting service
- Backend: Render, Heroku, or any Node.js hosting service

## Environment Variables

### Frontend
- `VITE_API_URL` - Backend API URL
- `VITE_TEMPLATES_PATH` - Path to templates directory

### Backend
- `MONGO_URI` - MongoDB connection string
- `PORT` - Server port
- `JWT_SECRET` - Secret for JWT tokens
- `CLIENT_URL` - Frontend URL for CORS

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.