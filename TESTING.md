# Testing Documentation

## Testing Strategy

This document outlines the testing approach for the AirBrB application, including component testing and UI testing strategies.

## Component Testing

### Components Tested

We have implemented comprehensive tests for the following components:

1. **RatingStars** - Displays star ratings using SVG icons
   - Tests: Default rendering, integer/decimal ratings, edge cases (0, 5, negative, above max), accessibility
   - Coverage: All rating values, rounding behavior, empty/full states

2. **SelectableRatingStars** - Interactive star rating selector for reviews
   - Tests: Initial state, value selection, hover preview, disabled state, accessibility
   - Coverage: Click interactions, hover effects, disabled behavior, all star values

3. **Modal** - Reusable modal dialog component
   - Tests: Open/close behavior, backdrop clicks, keyboard events (Escape), focus management, accessibility
   - Coverage: All interaction methods, edge cases (no title, no onClose), focus handling

4. **ListingCard** - Card component displaying listing information
   - Tests: Basic rendering, thumbnail display, link navigation, rating calculation, edge cases
   - Coverage: With/without reviews, different price values, missing data handling

5. **RatingBreakdown** - Breakdown of ratings with filtering capability
   - Tests: Tooltip display, modal opening, filtering by rating, empty reviews, percentage calculation
   - Coverage: All rating filters, score vs rating fields, empty states

6. **SearchFilters** - Search and filter interface for listings
   - Tests: Chip display, clear functionality, search triggering
   - Coverage: Filter state management, user interactions

### Testing Approach

- **Shallow Rendering**: We use React Testing Library which encourages shallow rendering by default, focusing on component behavior rather than implementation details.
- **Coverage**: Each component test covers:
  - Default/initial state rendering
  - User interactions (clicks, hovers, form submissions)
  - Edge cases (empty data, invalid inputs, disabled states)
  - Accessibility features (ARIA labels, keyboard navigation)
- **Clarity**: Tests are well-commented with descriptive test names and clear assertions.
- **Design**: Tests are logically ordered from simple to complex, avoiding redundant tests.

### Component Similarity

The selected components have distinct functionalities:
- **RatingStars** vs **SelectableRatingStars**: One is display-only, the other is interactive with hover/click handlers
- **Modal**: Unique dialog functionality with focus management
- **ListingCard**: Data display component with routing
- **RatingBreakdown**: Complex component with filtering and modal interactions
- **SearchFilters**: Form component with state management

Each component serves a different purpose and has less than 50% similarity.

## UI Testing

### Admin Happy Path Test

The admin happy path test verifies the complete workflow of a host user:

1. **Register Successfully**: User creates a new account
2. **Create New Listing**: Host creates a property listing
3. **Update Listing**: Host updates thumbnail and title of the listing
4. **Publish Listing**: Host publishes the listing with availability dates
5. **Unpublish Listing**: Host unpublishes the listing
6. **Make Booking**: User makes a booking on the listing
7. **Logout**: User logs out successfully
8. **Login Again**: User logs back into the application

This test ensures the core functionality of the application works end-to-end from a host's perspective.

### Testing Rationale

- **Component Testing**: Focuses on individual component behavior, ensuring each component works correctly in isolation. This helps catch bugs early and makes refactoring safer.
- **UI Testing**: Validates the complete user journey, ensuring all features work together correctly. This is crucial for catching integration issues that component tests might miss.

### Test Tools

- **Vitest**: Used for component testing with React Testing Library
- **React Testing Library**: Provides utilities for testing React components in a user-centric way
- **Mocking**: API calls are mocked to ensure tests run independently and quickly

