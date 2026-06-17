import { runAgent } from "./agent.js";

const objective = `
Resume and fix the existing project only.

Project name must be exactly:
ai-tools-affiliate-landing-page

Project path must be exactly:
workspace/ai-tools-affiliate-landing-page

Do not create a new project.
Do not create workspace/affiliate-landing-page.
Do not create workspace/workspace paths.
Do not create backend files.
Do not create database files.
Do not add authentication.
Do not build the full version yet.

Build only the first MVP version with these sections:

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

Current problem:
The current page looks like a generic affiliate shopping landing page.
It must be redesigned into a premium AI tools affiliate landing page.

Required UI concept:

* One-page AI Tools Affiliate Landing Page
* Brand name: ToolRadar AI
* Dark mode first
* Premium SaaS-style design
* Bento/card layout
* Glassmorphism cards
* Gradient glow background
* Large bold typography
* Smooth hover effects
* Mobile responsive
* Clean and portfolio-ready

Required sections:

1. Sticky navigation

* Brand: ToolRadar AI
* Links: Home, Trending
* CTA button: Explore Tools
* Dark transparent glass style
* Sticky at top

2. Hero section

* Headline: Discover Trending AI Tools Before Everyone Else
* Subheadline: Curated AI tools for creators, freelancers, students, and small business owners who want to work faster.
* Primary CTA: View Trending Tools
* Secondary CTA: Compare Later
* Trust badges:

  * Curated Picks
  * No Sign Up Needed
  * Updated Weekly

3. Trending AI Tools section

* This must be the main highlight of the page.
* Place it prominently near the top/center.
* Section title: Trending AI Tools
* Section subtitle: Hand-picked tools that help you write, design, automate, and launch faster.
* Include 6 AI tool cards:

  * PromptForge AI
  * VideoSpark AI
  * DesignFlow AI
  * ContentPilot AI
  * AutoTask AI
  * SiteBuilder AI
* Each card must include:

  * Image thumbnail
  * Tool name
  * Category
  * Description
  * Rating
  * Price label
  * Trend badge
  * CTA button with href="#"
* Highlight PromptForge AI as Top Pick.

4. Footer

* Brand: ToolRadar AI
* Text: Discover useful AI tools faster.
* Disclaimer: Some links may be affiliate links.

Remove all generic content:

* Discover Amazing Products
* Why Choose Us
* Exclusive Deals
* Quality Products
* Easy Shopping
* Customer testimonials
* Generic shopping CTA
* Any section that does not clearly match AI tools

Images:
Use remote image URLs in img tags.
Do not download images locally.
Every image must have alt text.
Use object-fit: cover and rounded corners.

Update tasks.md to match this MVP scope only.

Before calling done, verify:

* Source contains ToolRadar AI.
* Source contains Trending AI Tools.
* Source contains all 6 AI tool names.
* Page is dark mode first.
* Navigation exists.
* Trending AI Tools section is visually prominent.
* No generic shopping content remains.
* Frontend opens or starts successfully.
  `;

async function startProject() {
console.log("\n🚀 [Starting Project]: AI Tools Affiliate Landing Page MVP");
await runAgent(objective);
}

startProject().catch((error) => {
console.error("❌ Project failed:", error);
});
