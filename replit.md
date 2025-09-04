# Overview

SahaayLoan is a voice-first Progressive Web App (PWA) designed for lending services targeting rural Indian users. The application provides multi-language support (Hindi, English, Tamil, Telugu) and emphasizes accessibility through voice interactions. It enables users to apply for loans, upload documents, track application status, and manage repayments through an intuitive mobile-first interface.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React with TypeScript**: Modern component-based architecture using React 18 with TypeScript for type safety
- **Routing**: Client-side routing implemented with wouter for lightweight navigation
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **PWA Features**: Service worker implementation for offline functionality and mobile app-like experience

## Backend Architecture
- **Express.js Server**: RESTful API server with TypeScript support
- **In-Memory Storage**: Initial implementation uses MemStorage class for data persistence (designed to be easily replaceable with database implementation)
- **File Upload**: Multer middleware for handling document uploads with configurable storage
- **API Structure**: RESTful endpoints for users, loan applications, documents, loans, and repayments

## Database Schema Design
- **Users**: Core user information with phone-based identification and language preferences
- **Loan Applications**: Multi-step application process with status tracking and current step management
- **Documents**: File management with OCR extraction data storage and verification status
- **Loans**: Loan details including principal, interest rates, EMI calculations, and outstanding amounts
- **Repayments**: Payment tracking with amount and timestamp recording

## Voice & Accessibility Features
- **Voice Recognition**: Web Speech API integration for voice input and commands
- **Text-to-Speech**: Speech synthesis for audio feedback and responses
- **Multi-language Support**: Internationalization system with context-based translations
- **Voice Assistant**: Contextual voice interactions for loan applications and status inquiries

## Progressive Web App (PWA) Features
- **Offline Capability**: Service worker with caching strategies for static assets and API responses
- **IndexedDB Storage**: Client-side data persistence for offline operations
- **Background Sync**: Queue system for data synchronization when connectivity is restored
- **Mobile Optimization**: Touch-friendly interface with mobile-first responsive design

## Development & Build System
- **Vite**: Modern build tool for fast development and optimized production builds
- **ESBuild**: High-performance bundling for server-side code
- **TypeScript**: Full-stack type safety with shared schema definitions
- **Development Tools**: Hot module replacement and error overlay for efficient development

# External Dependencies

## Database & ORM
- **Drizzle ORM**: Type-safe SQL query builder configured for PostgreSQL
- **Neon Database**: Serverless PostgreSQL database for production deployments
- **Drizzle Kit**: Database migration and schema management tooling

## UI & Styling
- **Radix UI**: Unstyled, accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Consistent icon library for interface elements
- **Class Variance Authority**: Type-safe component variant management

## File Handling & Media
- **Multer**: Multipart form data handling for document uploads
- **Embla Carousel**: Touch-friendly carousel component for image galleries

## Development & Build Tools
- **Replit Integration**: Specialized plugins for Replit development environment
- **PostCSS & Autoprefixer**: CSS processing and browser compatibility
- **React Hook Form**: Performant form handling with validation
- **Zod**: Runtime type validation and schema definition

## Voice & Accessibility
- **Web Speech API**: Browser-native speech recognition and synthesis
- **React Query**: Optimistic updates and offline-first data management

## Utilities & Validation
- **Date-fns**: Date manipulation and formatting utilities
- **CLSX & Tailwind Merge**: Conditional CSS class management
- **Hookform Resolvers**: Integration between React Hook Form and validation libraries