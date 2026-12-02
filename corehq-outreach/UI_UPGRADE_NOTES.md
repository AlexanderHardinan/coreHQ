# CoreHQ Outreach — Interface Upgrade

## What changed

- Shared navy/slate design system, consistent vector icons, animated toast notifications and responsive navigation.
- Expanded or compact sidebar, collapsible navigation groups, flyover group menus, saved navigation preferences, mobile slide-out menu, brand selector and account menu.
- Dashboard metric icons and collapsible operational sections.
- Collapsible contact directory, campaign targeting/recipients/content/CTA/compliance, preview/source panels, analytics, segment builder, saved templates, activity logs and brand settings.
- Contact list: search by name/email/company/country; country filter, sorting, page navigation, 25/50/100 rows per page, refresh and audience summary. Responsive contact cards keep the actions visible on small screens.
- Contact profile: view contact details and existing brand associations including opt-in status and tags.
- Add: preserves the original duplicate-email / fill-missing-fields / link-brand workflow and the CSV import engine.
- Edit: updates the existing contact ID, validates the email and presents duplicate/RLS errors; existing brand associations are preserved.
- Delete: offers explicit confirmation, uses the existing Supabase delete operation, checks that a row was actually deleted, and surfaces foreign-key/permission errors without bypassing database policies.
- Login page refreshed; credentials and authentication flow unchanged.

## Database and deployment

No new package dependencies, SQL migrations, tables, or RLS changes are required by this UI code. Existing Supabase permissions and foreign-key relationships remain authoritative. If the live contact table does not allow UPDATE or DELETE for the authenticated admin, those operations will show an error instead of bypassing protections. A delete applies to the shared contact across all brands and may be blocked or cascade depending on the current database relationships.

The automations and deliverability pages retain their existing planned-feature descriptions; no new sending automation or monitoring engine was added.

## Installation

1. Make a backup of your working project and its local configuration.
2. Merge the source from this archive into your existing CoreHQ Outreach project, keeping your own .env.local (not included), Git history and deployment settings.
3. In the project directory, run:

```cmd
npm ci
npm run build
npm run dev
```

Use the same existing Supabase and Resend configuration. Deploy through your existing workflow after checking the live contact actions on a test record.

## Validation

- TypeScript type check: passed.
- Next.js production build: verified using dummy environment values, no connection to your production database.
- Chromium interaction tests: passed using the real React components against a simulated 526-contact directory, including paging, search, collapse, flyover, profile, editing, duplicate rejection, add, delete cancellation, confirmed delete, foreign-key rejection, CSV import and mobile navigation.
- Reviewed desktop, contact drawer and mobile layouts.

The real database, mail provider, deployment, authentication session and automatic sending were not exercised. The existing framework version and dependencies were preserved.

The supplied source ZIP excludes node_modules, .next, temporary testing dependencies and environment files. Existing generated PWA source assets from the uploaded baseline are preserved (the next production build regenerates them).
