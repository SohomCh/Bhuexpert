# BhuExpert - Property Search Application

A modern, full-stack property search application built with React, Express.js, and PostgreSQL. Features comprehensive property filtering, interactive maps, and nearby amenities discovery.

## 🏠 Features

- **Advanced Property Search**: Filter properties by price, location, amenities, and more
- **Interactive Maps**: Google Maps integration with property markers and amenity discovery
- **Nearby Amenities**: Real-time discovery of nearby schools, hospitals, restaurants, and more
- **Modern UI**: Built with shadcn/ui components and Tailwind CSS
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Real-time Updates**: Live property data with caching and background updates

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **shadcn/ui** component library
- **Tailwind CSS** for styling
- **TanStack Query** for state management
- **Wouter** for routing

### Backend
- **Express.js** with TypeScript
- **PostgreSQL** with Neon serverless
- **Drizzle ORM** for database operations
- **Google Maps API** integration

### Development Tools
- **TypeScript** for type safety
- **ESBuild** for production bundling
- **Drizzle Kit** for database migrations

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL database (or Neon serverless)
- Google Maps API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/BhuExpert.git
   cd BhuExpert
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL=your_postgresql_connection_string
   GOOGLE_MAPS_API_KEY=your_google_maps_api_key
   PORT=5000
   ```

4. **Set up the database**
   ```bash
   npm run db:push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:5000`

## 📁 Project Structure

```
BhuExpert/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── pages/         # Page components
│   │   └── types/         # TypeScript types
├── server/                 # Express.js backend
│   ├── routes/            # API routes
│   └── services/          # Business logic
├── shared/                # Shared types and schemas
└── attached_assets/       # Static assets
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run check` - Type check
- `npm run db:push` - Push database schema

## 🌟 Key Features

### Property Search & Filtering
- Advanced search with multiple criteria
- Real-time filtering and sorting
- Pagination for large datasets
- Property comparison tools

### Interactive Maps
- Google Maps integration
- Property location markers
- Nearby amenities discovery
- Distance calculations
- Interactive property details

### Modern UI/UX
- Clean, modern design
- Responsive layout
- Smooth animations
- Accessible components
- Dark/light theme support

## 🗄️ Database Schema

The application uses PostgreSQL with the following main tables:

- **Properties**: Property listings with location, pricing, and features
- **Nearby Amenities**: Cached amenity data from Google Maps API
- **Sessions**: User session management

## 🔌 API Endpoints

- `GET /api/properties` - Get property listings
- `GET /api/properties/:id` - Get property details
- `GET /api/amenities/nearby` - Get nearby amenities
- `POST /api/properties/search` - Search properties

## 🚀 Deployment

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `GOOGLE_MAPS_API_KEY`: Google Maps API key
- `PORT`: Server port (default: 5000)

### Production Build
```bash
npm run build
npm run start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for the component library
- [Google Maps API](https://developers.google.com/maps) for location services
- [Neon](https://neon.tech/) for serverless PostgreSQL
- [Drizzle ORM](https://orm.drizzle.team/) for database operations 