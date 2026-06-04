# Google Analytics 4 Setup Guide for ikVerse.ai

This guide walks you through setting up Google Analytics 4 (GA4) for your ikVerse.ai application.

## Step 1: Create a Google Analytics 4 Property

1. Go to [Google Analytics](https://analytics.google.com)
2. Sign in with your Google account (or create one)
3. Click **+ Create** in the left sidebar
4. Select **Account**
5. Enter account name: `ikVerse.ai`
6. Click **Next**

## Step 2: Create a Property

1. Enter property name: `ikVerse.ai - Production`
2. Select time zone: `Asia/Kolkata` (or your preferred timezone)
3. Select currency: `Indian Rupee (₹)` (or your currency)
4. Click **Create**

## Step 3: Select Your Business Category

1. Select `Business Services` or appropriate category
2. Enter company size
3. Select your use case (e.g., `Track website traffic and conversions`)
4. Click **Create**

## Step 4: Get Your Measurement ID

After creating the property:

1. In the left sidebar, go to **Admin** (gear icon)
2. Under **Property**, select **Data Streams**
3. Click on your web stream (should show your domain)
4. Copy the **Measurement ID** (format: `G-XXXXXXXXXX`)

## Step 5: Add Measurement ID to Your App

1. Open `frontend/index.html`
2. Find the Google Analytics section (search for `YOUR_GA_ID`)
3. Replace both instances of `YOUR_GA_ID` with your Measurement ID

**Example:**
```html
<!-- Before -->
<script async src="https://www.googletagmanager.com/gtag/js?id=YOUR_GA_ID"></script>
<script>
  gtag('config', 'YOUR_GA_ID');
</script>

<!-- After -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-ABCD1234EF"></script>
<script>
  gtag('config', 'G-ABCD1234EF');
</script>
```

## Step 6: Verify Installation

1. Deploy your updated code
2. Visit your website
3. In Google Analytics, go to **Realtime** → **Overview**
4. Your visits should appear within seconds

## Step 7: Configure Goals/Conversions

### Track Button Clicks

Use the analytics tracking in your components:

```tsx
import { trackEvent } from "@/lib/analytics";

export default function Page() {
  const handleEstimateClick = () => {
    trackEvent({
      category: "engagement",
      action: "estimate_clicked",
      label: "homepage",
      value: 1,
    });
  };

  return <button onClick={handleEstimateClick}>Get Estimate</button>;
}
```

### Create Conversion Goals

1. Go to **Admin** → **Conversions** (under Property)
2. Click **Create conversion event**
3. Name: `estimate_clicked`
4. Click **Create**

**Repeat for:**
- `signup_completed`
- `login_completed`
- `project_created`
- `designer_hired`
- `order_placed`

## Step 8: Set Up Custom Dimensions (Optional)

Track custom user properties:

```tsx
gtag('config', 'G-XXXXXXXXXX', {
  'user_role': 'designer',
  'context': 'freelance',
});
```

## Step 9: Google Search Console Integration

1. Go to [Google Search Console](https://search.google.com/search-console)
2. Click **Property** (select existing)
3. Add your domain: `https://ikverse.app`
4. Click **Admin**
5. Link Analytics property

## Step 10: Monitor Your Data

### Key Metrics to Track

- **Users**: Total visitors
- **Sessions**: Visit count
- **Bounce Rate**: % of single-page sessions
- **Avg Session Duration**: How long users stay
- **Conversion Rate**: Goal completion rate

### Create Custom Reports

1. Go to **Reports** (left sidebar)
2. Click **Create new report**
3. Name: `ikVerse Key Metrics`
4. Add dimensions: `Source/Medium`, `Page Title`
5. Add metrics: `Users`, `Sessions`, `Conversion Rate`

## Tracking Page Views

Page views are tracked automatically by GA4. Each page component uses the `useSEO` hook which updates the page title:

```tsx
useSEO({
  title: "Page Title - ikVerse.ai",
  description: "Page description",
});
// This automatically updates document.title for GA to track
```

## Tracking Custom Events

### Example: Track Designer Profile Views

```tsx
import { trackEvent } from "@/lib/analytics";

export default function DesignerProfile() {
  useEffect(() => {
    trackEvent({
      category: "designer",
      action: "profile_viewed",
      label: "designer_123",
    });
  }, []);

  return <div>Designer profile</div>;
}
```

## Debugging GA4

### Check if GA4 is Working

1. Open your site in Chrome
2. Open DevTools (F12)
3. Go to Console tab
4. Type: `window.dataLayer`
5. You should see events being logged

### Using Google Analytics Debugger Extension

1. Install [Google Analytics Debugger](https://chrome.google.com/webstore) extension
2. Enable it
3. Refresh your site
4. Open DevTools → **Google Analytics Debugger** tab
5. You'll see all GA events in real-time

## Best Practices

### ✅ Do's

- Track meaningful user actions (sign-ups, bookings, purchases)
- Use consistent event naming conventions
- Set meaningful conversion goals
- Monitor Core Web Vitals
- Review reports weekly

### ❌ Don'ts

- Don't track personally identifiable information (PII)
- Don't track sensitive data
- Don't create too many custom dimensions (max 25)
- Don't track every single click (be selective)

## Troubleshooting

### GA4 Not Showing Data

1. **Check Measurement ID** - Ensure correct ID in index.html
2. **Check JavaScript errors** - Open DevTools Console
3. **Wait 24 hours** - GA4 may take time to show historical data
4. **Check Real-time reports** - Go to **Real-time** → **Overview**

### Events Not Tracking

1. Verify event name matches exactly (case-sensitive)
2. Check `trackEvent()` is being called
3. Use GA Debugger extension to see events
4. Allow events to be marked as conversions

## Environment Variables

Add to your `.env` file:

```
VITE_GA_ID=G-XXXXXXXXXX
```

Then use in your code:

```tsx
const gaId = import.meta.env.VITE_GA_ID;
```

## Additional Resources

- [GA4 Documentation](https://support.google.com/analytics/answer/10089681)
- [GA4 Event Builder](https://support.google.com/analytics/answer/9322688)
- [Core Web Vitals Guide](https://web.dev/vitals/)
- [Google Analytics Best Practices](https://support.google.com/analytics/answer/11091082)

## Next Steps

1. ✅ Get your Measurement ID
2. ✅ Update index.html with the ID
3. ✅ Test with GA Debugger
4. ✅ Create conversion goals
5. ✅ Monitor Real-time reports
6. ✅ Review weekly analytics
7. ✅ Optimize based on data

---

**Questions?** Check the [GA4 FAQ](https://support.google.com/analytics/answer/11594849) or review the [Google Analytics Help Center](https://support.google.com/analytics)
