# Property Search Application

## Overview

This is a full-stack property search application built with React (client) and Express.js (server). The application allows users to search and filter properties, view detailed property information including nearby amenities, and interact with property listings. It features a modern UI built with shadcn/ui components, comprehensive property filtering, and integration with Google Maps API for location-based services.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development/build tooling
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming support
- **Form Handling**: React Hook Form with Zod for validation

### Backend Architecture
- **Framework**: Express.js with TypeScript for the REST API server
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Data Storage**: Configurable storage layer with both in-memory (development) and database implementations
- **API Design**: RESTful endpoints with proper error handling and request validation
- **Development**: Hot module replacement with Vite integration for seamless development experience

### Database Schema
- **Properties Table**: Stores realistic property listings with location data (coordinates), pricing, features, and high-quality images from Unsplash
- **Nearby Amenities Table**: Caches location-based amenity data from Google Maps API with relationships to properties
- **Data Types**: Uses JSONB for flexible storage of arrays (amenities, images) and location coordinates
- **Sample Data**: Features 8 realistic properties from major developers like Prestige, Brigade, Sobha, Embassy, Godrej, Lodha, and Oberoi

### Authentication & Session Management
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple
- **Security**: Prepared for authentication implementation with session management infrastructure

### Caching Strategy
- **Client-side**: TanStack Query provides automatic caching, background refetching, and optimistic updates
- **Server-side**: Custom amenity cache service for Google Maps API responses with TTL-based expiration
- **Database**: Cached amenity data with timestamp-based invalidation

### API Integration
- **Google Maps**: Places API for nearby amenity discovery and distance matrix calculations
- **Interactive Maps**: Full Google Maps JavaScript API integration with property markers, amenity markers, and info windows
- **Error Handling**: Graceful degradation when external APIs are unavailable with fallback to demo mode
- **Rate Limiting**: Built-in caching to minimize API calls and costs

## External Dependencies

### Core Dependencies
- **Database**: PostgreSQL with Neon serverless driver for cloud deployment
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Google Maps API**: Places API and Distance Matrix API for location services
- **UI Components**: Radix UI primitives for accessible, unstyled components
- **Form Validation**: Zod for runtime type validation and schema definitions

### Development Tools
- **Build System**: Vite for fast development and optimized production builds
- **TypeScript**: Full type safety across client, server, and shared code
- **ESBuild**: Production bundling for server-side code
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer

### Deployment & Environment
- **Replit Integration**: Cartographer plugin and runtime error overlay for Replit development environment
- **Environment Variables**: Google Maps API key and database URL configuration
- **Static Assets**: Vite handles client-side assets with proper bundling and optimization