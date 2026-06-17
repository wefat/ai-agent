# AI Tools Affiliate Landing Page - MVP Tasks

## Requirements

* Build a frontend-only one-page affiliate landing page.
* Build only the first MVP version.
* Promote curated AI tools for creators, freelancers, students, and small business owners.
* The page must have a modern premium SaaS-style design.
* The page must include a prominent Trending AI Tools section.
* Use fake affiliate links with href="#".
* No backend.
* No database.
* No authentication.
* No multi-page routing.

## MVP Scope

Build only these sections:

* Sticky navigation
* Hero section
* Trending AI Tools section
* Footer

Skip these sections for now:

* FAQ
* Comparison
* Benefits
* How it works
* Categories
* Testimonials
* Generic shopping sections

## User Roles

* Visitor: browses trending AI tools and clicks CTA buttons.
* Site Owner: presents curated affiliate AI tool recommendations.

## Business Rules

* Affiliate links must be demo links only.
* The site must include an affiliate disclaimer.
* No payment system.
* No login system.
* No real user data.
* Trending products are static demo data.
* The page must not look like a generic shopping landing page.

## Functional Requirements

* Create sticky navigation menu.
* Create hero section with headline, CTA buttons, and trust badges.
* Create prominent Trending AI Tools section with 6 product cards.
* Highlight one product as Top Pick.
* Create footer with affiliate disclaimer.
* Remove generic shopping content.
* Make the page dark mode first.
* Make the page responsive.

## User Flow

1. Visitor opens the landing page.
2. Visitor sees the premium AI tools hero section.
3. Visitor clicks View Trending Tools or scrolls down.
4. Visitor reviews the Trending AI Tools cards.
5. Visitor clicks a fake affiliate CTA button.
6. Visitor sees the affiliate disclaimer in the footer.

## Screen Inventory

* One-page landing page only

## Navigation Menu

* Home
* Trending
* Explore Tools button

## Design Requirements

* Dark mode first
* Premium SaaS-style landing page
* Glassmorphism cards
* Bento/card layout
* Gradient glow background
* Large bold typography
* Smooth hover effects
* Mobile responsive
* Clean and portfolio-ready

## Required Content

### Brand

* ToolRadar AI

### Hero Section

* Headline: Discover Trending AI Tools Before Everyone Else
* Subheadline: Curated AI tools for creators, freelancers, students, and small business owners who want to work faster.
* Primary CTA: View Trending Tools
* Secondary CTA: Compare Later
* Trust badges:

  * Curated Picks
  * No Sign Up Needed
  * Updated Weekly

### Trending AI Tools

The Trending AI Tools section must be the main highlight of the page.

Each product card must include:

* Tool name
* Category
* Short description
* Rating
* Price label
* Trend badge
* CTA link
* Image thumbnail

Products:

1. PromptForge AI

   * Category: Prompt Engineering
   * Description: Build better prompts for writing, coding, and marketing workflows.
   * Rating: 4.9
   * Price: Free trial
   * Badge: Top Pick

2. VideoSpark AI

   * Category: Video Creation
   * Description: Turn scripts and ideas into short-form videos faster.
   * Rating: 4.8
   * Price: Freemium
   * Badge: Trending

3. DesignFlow AI

   * Category: Design
   * Description: Generate layouts, visuals, and creative directions for campaigns.
   * Rating: 4.7
   * Price: Free plan
   * Badge: Popular

4. ContentPilot AI

   * Category: Writing
   * Description: Plan and draft blog posts, captions, emails, and landing page copy.
   * Rating: 4.8
   * Price: Free trial
   * Badge: Best Value

5. AutoTask AI

   * Category: Automation
   * Description: Automate repetitive business tasks and daily workflows.
   * Rating: 4.6
   * Price: Paid
   * Badge: New

6. SiteBuilder AI

   * Category: Website Builder
   * Description: Launch simple websites and landing pages with AI-assisted layouts.
   * Rating: 4.7
   * Price: Freemium
   * Badge: Creator Pick

## Data Requirements

Static product data should include:

* name
* category
* description
* rating
* price
* badge
* image
* affiliateLink

## Tech Stack

* Frontend only
* HTML, CSS, JavaScript if using the current simple project
* Or Vite, React, TypeScript if the project was initialized with Vite

## Architecture

* Frontend-only single-page application.
* Static product data.
* No backend folder.
* No database folder.
* No API integration.
* Use existing files if possible.

## Current Fix Requirements

* Replace generic affiliate shopping content.
* Remove:

  * Discover Amazing Products
  * Why Choose Us
  * Exclusive Deals
  * Quality Products
  * Easy Shopping
  * Customer testimonials
  * Generic shopping CTA
* Redesign the page into a premium AI tools affiliate landing page.

## Task List

* [Pending] Update task scope to MVP only.
* [Pending] Remove generic shopping landing page content.
* [Pending] Build sticky navigation with ToolRadar AI branding.
* [Pending] Build dark premium hero section.
* [Pending] Build prominent Trending AI Tools section.
* [Pending] Add 6 AI tool cards with images, badges, ratings, prices, and CTA buttons.
* [Pending] Highlight PromptForge AI as Top Pick.
* [Pending] Build footer with affiliate disclaimer.
* [Pending] Add responsive dark mode styling.
* [Pending] Add hover effects and polished UI details.
* [Pending] Verify source contains ToolRadar AI and all 6 AI tool names.
* [Pending] Verify no generic shopping content remains.
* [Pending] Verify the frontend opens or starts successfully.
