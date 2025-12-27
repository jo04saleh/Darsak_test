# Darsak - Smart University Study Platform

## Overview
Darsak (دارسك) is a comprehensive university study app that combines course management, flashcard review, quizzes, and study tracking. Built with React Native/Expo for mobile and Express.js backend.

## Recent Changes
- **December 27, 2025**: MVP Complete
  - University hierarchy browsing (University → Faculty → Major → Course → Chapter)
  - Flashcard review system with flip animations using Reanimated
  - Quiz functionality with MCQ/True-False and scoring
  - Exam and task management with countdowns
  - Study statistics tracking with weekly charts
  - Profile management with edit name and settings
  - Local data persistence with AsyncStorage
  - Custom app icon generated

## Project Architecture

### Frontend (client/)
- **Navigation**: Tab-based with 4 main tabs (Home, Courses, Statistics, Profile)
- **Screens**: 
  - HomeScreen: Dashboard with exams, tasks, and courses
  - Universities/Faculties/Majors/Courses: Hierarchical course browsing
  - CourseDetail: Chapter list with study tools
  - ChapterScreen: Chapter content and study actions
  - FlashcardsScreen: Card flip review interface
  - QuizScreen: Multiple choice and true/false questions
  - StatisticsScreen: Study analytics and charts
  - ProfileScreen: User settings and data management
  - AddExamModal/AddTaskModal: Create exams and tasks

### Data Layer
- **lib/types.ts**: TypeScript interfaces for all data models
- **lib/storage.ts**: AsyncStorage utilities for local persistence
- **lib/mockData.ts**: Sample university/course data

### Backend (server/)
- Express.js server for API endpoints
- Landing page served at port 5000

## Design System
- **Colors**: Blue (#4A90E2), Purple (#8B7FD8), Green (#6FCF97)
- **Typography**: System fonts with RTL support ready
- **Components**: Card, Button, ThemedText, ThemedView

## Development
- Frontend runs on port 8081 (Expo)
- Backend runs on port 5000 (Express)
- Use `npm run dev` to start development

## User Preferences
- Arabic language support planned
- Dark/Light mode automatic detection
