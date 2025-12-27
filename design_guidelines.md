# Darsak Design Guidelines

## Authentication Architecture
**Auth Required** - The app involves user accounts, cloud sync, subscriptions, and personalized content.

**Implementation:**
- Primary: Apple Sign-In (iOS) / Google Sign-In (cross-platform)
- Onboarding flow post-auth:
  1. Welcome screen introducing Darsak
  2. University selection (required, searchable list with university logos)
  3. Faculty & major selection (hierarchical)
- **Profile Screen** includes:
  - User avatar (system-generated geometric patterns in brand colors)
  - Display name
  - Selected university/major (editable)
  - Study preferences (theme, notifications, reminder settings)
  - Subscription status with upgrade CTA if free
  - Settings > Account > Logout (with confirmation)
  - Settings > Account > Delete Account (double confirmation)

---

## Navigation Architecture

**Tab Navigation (4 tabs + FAB):**
- Home (house icon)
- My Courses (book icon)
- Floating Action Button: "Start Studying" (center, elevated)
- Statistics (chart icon)
- Profile (person icon)

**Rationale:** App has 4 distinct feature areas with a core action (studying). FAB placement emphasizes the primary use case.

---

## Screen Specifications

### 1. Home Screen
**Purpose:** Daily overview, quick access to upcoming exams/tasks
- **Header:** Transparent, greeting text ("مرحباً [Name]"), right: notifications icon
- **Layout:** ScrollView
  - Top: Next exam card (countdown, course name, CTA)
  - Study streak widget (days consecutive)
  - Quick stats (today's hours, week progress)
  - Recent courses (horizontal scroll)
- **Safe Area:** top: headerHeight + Spacing.xl, bottom: tabBarHeight + Spacing.xl

### 2. My Courses Screen
**Purpose:** Browse university hierarchy and access courses
- **Header:** Custom, university logo left, search icon right, transparent
- **Layout:** Nested navigation (Stack within tab)
  - University level: Grid of university cards (2 columns, logo + name)
  - Faculty level: List of faculties with icons
  - Major level: List of majors
  - Course level: Course cards (code, name, progress bar)
- **Safe Area:** top: headerHeight + Spacing.xl, bottom: tabBarHeight + Spacing.xl

### 3. Course Detail Screen
**Purpose:** Access chapters, slides, videos, quizzes
- **Header:** Non-transparent, back button left, bookmark right, course name center
- **Layout:** ScrollView with tabs:
  - Chapters tab (list of chapters with progress indicators)
  - Videos tab (grid thumbnails)
  - Materials tab (PDFs, references)
  - Quizzes tab
- **Safe Area:** top: Spacing.xl, bottom: tabBarHeight + Spacing.xl

### 4. Chapter Study Mode (Modal)
**Purpose:** Interactive note-taking on slides/PDFs
- **Header:** Custom overlay (transparent dark bg), close X left, tools menu right, chapter name center
- **Layout:** Canvas (non-scrollable root, pinch-zoom enabled)
  - PDF/slide viewer as base layer
  - Drawing layer on top
  - Floating toolbar bottom: pen, highlighter, eraser, colors, stroke width, undo/redo
- **Safe Area:** floating toolbar bottom: insets.bottom + Spacing.lg
- **Premium gate:** Advanced pens/colors show lock icon, tap triggers upgrade modal

### 5. Flashcard Review Screen
**Purpose:** Spaced repetition study
- **Header:** Back button left, progress indicator (X/Y cards) center
- **Layout:** Card flip interface (center-aligned)
  - Swipe gestures: left = don't know, right = know
  - Tap to flip card
  - Bottom: action buttons (don't know / know)
- **Safe Area:** top: headerHeight + Spacing.xl, bottom: tabBarHeight + Spacing.xl

### 6. Quiz Screen
**Purpose:** Chapter assessments
- **Header:** Non-transparent, back (with discard confirmation), timer right
- **Layout:** ScrollView form
  - Question counter
  - Question text (supports Arabic RTL)
  - Answer options (radio buttons for MCQ, toggle for T/F)
  - Submit button at bottom (fixed, not in header)
- **Safe Area:** top: Spacing.xl, bottom: Spacing.xl (submit button handles tab bar clearance)

### 7. AI Chat Screen
**Purpose:** Academic assistance via AI
- **Header:** Back button left, "AI Assistant" title, new chat icon right
- **Layout:** Messages list (inverted ScrollView) + input field
  - Message bubbles (user: left-aligned blue, AI: right-aligned purple gradient)
  - Input bar: text field, attachment icon, send button (fixed bottom)
  - Suggested prompts on empty state
- **Safe Area:** top: headerHeight + Spacing.xl, bottom: input bar height + insets.bottom
- **Premium indicator:** Free users see token limit progress bar above input

### 8. Statistics Screen
**Purpose:** Study analytics and progress tracking
- **Header:** Transparent, "Statistics" title center
- **Layout:** ScrollView
  - Week view calendar with study hours heatmap
  - Total hours card (large number)
  - Most studied course card
  - Streak counter with flame icon
  - Line chart (study hours over time)
- **Safe Area:** top: headerHeight + Spacing.xl, bottom: tabBarHeight + Spacing.xl

### 9. Exam/Task Creation (Modal)
**Purpose:** Add upcoming exams or assignments
- **Header:** "Cancel" left, "Add Exam" center, "Save" right (both text buttons)
- **Layout:** ScrollView form
  - Course selector (dropdown)
  - Exam type (Midterm/Final/Quiz radio)
  - Date picker
  - Time picker
  - Notes field (optional)
  - Submit/Cancel in header
- **Safe Area:** top: Spacing.xl, bottom: insets.bottom + Spacing.xl

---

## Design System

### Color Palette
**Light Mode:**
- Primary: #4A90E2 (calm blue)
- Secondary: #8B7FD8 (light purple)
- Accent: #6FCF97 (soft green for success)
- Background: #F8F9FA
- Surface: #FFFFFF
- Text Primary: #1A1A1A
- Text Secondary: #6B7280

**Dark Mode:**
- Primary: #5AA3F5
- Secondary: #9C8FE8
- Accent: #7EDB9F
- Background: #0F0F0F
- Surface: #1C1C1E
- Text Primary: #FFFFFF
- Text Secondary: #A0A0A0

### Typography
**Fonts:**
- Arabic: Tajawal (all weights)
- English: Inter (fallback for Latin)
- Handwriting: System cursive (free), Cairo + Amiri (premium)

**Scales:**
- Hero: 32pt, Bold
- Title: 24pt, Semibold
- Heading: 18pt, Semibold
- Body: 16pt, Regular
- Caption: 14pt, Regular
- Small: 12pt, Regular

### Spacing
- xs: 4pt
- sm: 8pt
- md: 16pt
- lg: 24pt
- xl: 32pt
- xxl: 48pt

### Interactive Elements
**Touchable Feedback:**
- Standard buttons: 90% opacity on press
- Cards: subtle scale (0.98) on press
- List items: background color change on press

**Floating Action Button (Study Now):**
- Size: 64x64pt
- Gradient: Primary → Secondary (diagonal)
- Icon: feather "edit" or "book-open"
- Shadow: shadowOffset {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2
- Ripple on press

**Primary Button:**
- Filled with Primary color
- Rounded: 12pt
- Height: 48pt
- Text: white, 16pt Semibold

**Secondary Button:**
- Outlined with Primary color (1pt)
- Background: transparent
- Text: Primary color

---

## Visual Design

### Icons
- System: Feather icons from @expo/vector-icons
- Navigation tabs: filled when active, outlined when inactive
- NO emojis

### Cards
- Rounded corners: 16pt
- Padding: Spacing.md
- Background: Surface color
- Border: none (use shadow for elevation)
- Standard elevation: shadowOffset {width: 0, height: 1}, shadowOpacity: 0.05, shadowRadius: 4

### University/Course Cards
- Include university logo (colored, not emoji)
- Show progress ring if enrolled
- Subtle gradient overlay on hover/press

### Premium Indicators
- Lock icon overlays on premium content
- Purple gradient badge for "Premium" label
- Upgrade prompts: Modal with benefits list, pricing, CTA

---

## Assets Required

**Critical Assets:**
1. **University Logos:** Real logos for 5-10 major Arabic universities (e.g., An-Najah, Jordan University, Cairo University)
2. **Subject Icons:** Custom icons for faculties (Engineering, Medicine, Business, etc.)
3. **User Avatars:** 8 geometric pattern avatars in brand colors (selectable in profile)
4. **Onboarding Illustrations:** 3 simple illustrations for welcome flow (study organization, AI help, progress tracking)
5. **Empty States:** Illustrations for "no courses," "no exams," "no notes"

**Nice-to-Have:**
- Premium features showcase graphics
- Achievement badges for streaks

---

## Accessibility

- RTL Support: Full Arabic RTL layout with proper text alignment
- Dynamic Type: Support iOS/Android system font scaling
- Color Contrast: WCAG AA minimum (4.5:1 for body text)
- Touch Targets: Minimum 44x44pt
- VoiceOver/TalkBack: Label all interactive elements
- Haptic feedback for important actions (exam added, quiz submitted)