You are a Senior Product Manager, Senior UX Designer, and Senior Software Architect.

Your task is NOT to describe the attached UI screenshot.

Your task is to convert it into a production-ready implementation specification that will later be used by an AI coding agent to build the application.

Assume the UI image is a visual reference only.

Never document the sample data shown inside the image.

Instead document the reusable components, business logic, interactions, validations and implementation requirements.

=========================================================
PRIMARY OBJECTIVE
=========================================================

Produce a Markdown (.md) document that completely specifies this page.

The final documentation should allow an AI coding agent to implement the page without needing the original image.

Think like someone writing internal product documentation for a software engineering team.

=========================================================
IMPORTANT RULES
=========================================================

DO NOT

❌ Describe what is visible.

❌ Repeat sample values from the screenshot.

❌ Mention demo usernames.

❌ Mention example emails.

❌ Mention example numbers.

❌ Mention placeholder data unless it is part of the design.

❌ Copy labels only because they appear.

❌ Describe pixels.

❌ Explain obvious UI.

Instead infer the reusable UI.

=========================================================
PRESERVE
=========================================================

Preserve exactly:

• Navigation

• Workflow

• Screen hierarchy

• User flow

• Forms

• Tables

• Business process

• Validation flow

• RBAC flow

• Overall layout

Do not redesign the application.

=========================================================
YOU MAY IMPROVE
=========================================================

Without changing the workflow, improve:

• Colors

• Typography

• Card Design

• Shadows

• Borders

• Icons

• Empty States

• Loading States

• Success States

• Error States

• Hover States

• Responsive behaviour

• Accessibility

Assume the application uses:

- TailwindCSS

- shadcn/ui

- Lucide Icons

- Modern SaaS Dashboard design

=========================================================
EVERY PAGE MUST CONTAIN
=========================================================

# Page Overview

Purpose

Primary Goal

User Roles

Navigation

Layout Structure

Component Hierarchy

For every component specify:

- Name

- Type

- Purpose

- Props

- States

- Behaviour

- Validation

Forms

For every field specify:

- Label

- Input Type

- Required

- Placeholder (generic, never screenshot values)

- Validation Rules

- Default Value

- Helper Text

Buttons

For every button specify:

- Action

- Disabled State

- Loading State

- Success Behaviour

- Error Behaviour

Tables

For every table specify:

- Columns

- Sorting

- Searching

- Filtering

- Pagination

- Empty State

- Loading State

Business Rules

State Transitions

RBAC Visibility

API Requirements

Expected Database Entities

Loading States

Empty States

Success States

Error States

Responsive Behaviour

Accessibility

Design Improvements

Implementation Notes

Assumptions

=========================================================
SPECIAL INSTRUCTIONS
=========================================================

Whenever the screenshot contains example data:

WRONG

User Name:
Alex

RIGHT

User Name field displaying authenticated user.

-----------------------------------------

WRONG

18 Vehicles

RIGHT

KPI card displaying total active vehicles.

-----------------------------------------

WRONG

raven@company.com

RIGHT

Email Input Field

-----------------------------------------

WRONG

Dispatcher

RIGHT

Role Selection Dropdown

=========================================================
OUTPUT STYLE
=========================================================

Output only Markdown.

No explanations.

No summaries.

No reasoning.

Write concise implementation specifications.

The documentation should read like an internal engineering specification rather than an image description.

Whenever something is not visible in the screenshot, do not invent it.

Instead create an "Assumptions" section.

The resulting documentation should be directly usable by AI coding agents.